import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

async function seedDatabase() {
  const drivers = await storage.getDrivers();
  if (drivers.length === 0) {
    // Seed Vehicles
    const v1 = await storage.createVehicle({ licensePlate: "51C-123.45", type: "Xe tải 5 tấn", capacity: 5000, status: "Sẵn sàng" });
    const v2 = await storage.createVehicle({ licensePlate: "51D-678.90", type: "Container 20ft", capacity: 20000, status: "Sẵn sàng" });

    // Seed Drivers
    const d1 = await storage.createDriver({ name: "Nguyễn Văn A", phone: "0901234567", licenseNumber: "B2-123456", status: "Sẵn sàng" });
    const d2 = await storage.createDriver({ name: "Trần Thị B", phone: "0912345678", licenseNumber: "C-654321", status: "Sẵn sàng" });

    // Seed Orders
    const o1 = await storage.createOrder({
      orderCode: "DH-20231020-001",
      goodsDescription: "Vật liệu xây dựng, gạch men",
      customerName: "Công ty ABC",
      customerPhone: "0281234567",
      origin: "Kho Quận 9, TP.HCM",
      destination: "Công trình Bình Dương",
      status: "Chờ xử lý",
      price: 1500000,
      note: "Giao trước 10h sáng"
    });
    
    const o2 = await storage.createOrder({
      orderCode: "DH-20231020-002",
      goodsDescription: "Thực phẩm đóng hộp",
      customerName: "Siêu thị XYZ",
      customerPhone: "0289876543",
      origin: "Cảng Cát Lái",
      destination: "Kho Biên Hòa",
      status: "Chờ xử lý",
      price: 2000000,
      note: "Hàng dễ vỡ, cẩn thận"
    });

    // Seed Assignments
    await storage.createAssignment({
      orderId: o1.id,
      vehicleId: v1.id,
      driverId: d1.id,
    });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Vehicles
  app.get(api.vehicles.list.path, async (_req, res) => {
    const data = await storage.getVehicles();
    res.json(data);
  });

  app.post(api.vehicles.create.path, async (req, res) => {
    try {
      const bodySchema = api.vehicles.create.input.extend({
        capacity: z.coerce.number().optional()
      });
      const input = bodySchema.parse(req.body);
      const data = await storage.createVehicle(input);
      res.status(201).json(data);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.put(api.vehicles.update.path, async (req, res) => {
    try {
      const bodySchema = api.vehicles.update.input.extend({
        capacity: z.coerce.number().optional()
      });
      const input = bodySchema.parse(req.body);
      const data = await storage.updateVehicle(Number(req.params.id), input);
      res.json(data);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.delete(api.vehicles.delete.path, async (req, res) => {
    await storage.deleteVehicle(Number(req.params.id));
    res.status(204).end();
  });

  // Drivers
  app.get(api.drivers.list.path, async (_req, res) => {
    const data = await storage.getDrivers();
    res.json(data);
  });

  app.get(api.drivers.get.path, async (req, res) => {
    const data = await storage.getDriver(Number(req.params.id));
    if (!data) return res.status(404).json({ message: "Driver not found" });
    res.json(data);
  });

  app.get(api.drivers.dailyStats.path, async (req, res) => {
    const stats = await storage.getDriverDailyStats(Number(req.params.id));
    res.json(stats);
  });

  app.post(api.drivers.create.path, async (req, res) => {
    try {
      const input = api.drivers.create.input.parse(req.body);
      const data = await storage.createDriver(input);
      res.status(201).json(data);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.put(api.drivers.update.path, async (req, res) => {
    try {
      const input = api.drivers.update.input.parse(req.body);
      const data = await storage.updateDriver(Number(req.params.id), input);
      res.json(data);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.delete(api.drivers.delete.path, async (req, res) => {
    await storage.deleteDriver(Number(req.params.id));
    res.status(204).end();
  });

  // Orders
  app.get(api.orders.list.path, async (_req, res) => {
    const data = await storage.getOrders();
    res.json(data);
  });

  app.post(api.orders.create.path, async (req, res) => {
    try {
      const bodySchema = api.orders.create.input.extend({
        price: z.coerce.number().optional()
      });
      const input = bodySchema.parse(req.body);
      const data = await storage.createOrder(input);
      res.status(201).json(data);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
    }
  });

  app.put(api.orders.update.path, async (req, res) => {
    try {
      const bodySchema = api.orders.update.input.extend({
        price: z.coerce.number().optional()
      });
      const input = bodySchema.parse(req.body);
      const data = await storage.updateOrder(Number(req.params.id), input);
      res.json(data);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.delete(api.orders.delete.path, async (req, res) => {
    await storage.deleteOrder(Number(req.params.id));
    res.status(204).end();
  });

  // Assignments
  app.get(api.assignments.list.path, async (_req, res) => {
    const data = await storage.getAssignments();
    res.json(data);
  });

  app.post(api.assignments.create.path, async (req, res) => {
    try {
      const bodySchema = api.assignments.create.input.extend({
        orderId: z.coerce.number(),
        vehicleId: z.coerce.number(),
        driverId: z.coerce.number()
      });
      const input = bodySchema.parse(req.body);
      const data = await storage.createAssignment(input);
      res.status(201).json(data);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
    }
  });

  app.put(api.assignments.update.path, async (req, res) => {
    try {
      const bodySchema = api.assignments.update.input.extend({
        orderId: z.coerce.number().optional(),
        vehicleId: z.coerce.number().optional(),
        driverId: z.coerce.number().optional()
      });
      const input = bodySchema.parse(req.body);
      const data = await storage.updateAssignment(Number(req.params.id), input);
      res.json(data);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.delete(api.assignments.delete.path, async (req, res) => {
    await storage.deleteAssignment(Number(req.params.id));
    res.status(204).end();
  });

  // Seed db after routes are registered
  seedDatabase().catch(console.error);

  return httpServer;
}
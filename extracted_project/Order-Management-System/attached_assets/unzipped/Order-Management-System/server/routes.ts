import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

async function seedDatabase() {
  const vehicles = await storage.getVehicles();
  if (vehicles.length === 0) {
    await storage.createVehicle({ licensePlate: "51C-12345", type: "Container 20ft", capacity: 20000, status: "available" });
    await storage.createVehicle({ licensePlate: "29C-98765", type: "Container 40ft", capacity: 40000, status: "available" });
    
    await storage.createDriver({ name: "Nguyen Van A", phone: "0901234567", licenseNumber: "FC123456", status: "available" });
    await storage.createDriver({ name: "Tran Thi B", phone: "0987654321", licenseNumber: "FC654321", status: "available" });
    
    await storage.createOrder({ customerName: "Vinamilk", origin: "Cat Lai Port", destination: "Binh Duong Factory", status: "pending", price: 5000000 });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Set up auth first
  await setupAuth(app);
  registerAuthRoutes(app);

  // Require auth for all API routes (except auth routes handled above)
  app.use('/api', (req, res, next) => {
    if (req.path.startsWith('/auth') || req.path === '/login' || req.path === '/callback' || req.path === '/logout') {
      return next();
    }
    return isAuthenticated(req, res, next);
  });

  // Seed db after startup
  seedDatabase().catch(console.error);

  // Vehicles
  app.get(api.vehicles.list.path, async (req, res) => {
    const items = await storage.getVehicles();
    res.json(items);
  });
  app.get(api.vehicles.get.path, async (req, res) => {
    const item = await storage.getVehicle(Number(req.params.id));
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json(item);
  });
  app.post(api.vehicles.create.path, async (req, res) => {
    try {
      const input = api.vehicles.create.input.extend({ capacity: z.coerce.number().optional() }).parse(req.body);
      const created = await storage.createVehicle(input);
      res.status(201).json(created);
    } catch (e) {
      if (e instanceof z.ZodError) {
        res.status(400).json({ message: e.errors[0].message });
      }
    }
  });
  app.put(api.vehicles.update.path, async (req, res) => {
    try {
      const input = api.vehicles.update.input.extend({ capacity: z.coerce.number().optional() }).parse(req.body);
      const updated = await storage.updateVehicle(Number(req.params.id), input);
      res.json(updated);
    } catch (e) {
      if (e instanceof z.ZodError) res.status(400).json({ message: e.errors[0].message });
    }
  });
  app.delete(api.vehicles.delete.path, async (req, res) => {
    await storage.deleteVehicle(Number(req.params.id));
    res.status(204).end();
  });

  // Drivers
  app.get(api.drivers.list.path, async (req, res) => {
    const items = await storage.getDrivers();
    res.json(items);
  });
  app.get(api.drivers.get.path, async (req, res) => {
    const item = await storage.getDriver(Number(req.params.id));
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json(item);
  });
  app.post(api.drivers.create.path, async (req, res) => {
    try {
      const input = api.drivers.create.input.parse(req.body);
      const created = await storage.createDriver(input);
      res.status(201).json(created);
    } catch (e) {
      if (e instanceof z.ZodError) res.status(400).json({ message: e.errors[0].message });
    }
  });
  app.put(api.drivers.update.path, async (req, res) => {
    try {
      const input = api.drivers.update.input.parse(req.body);
      const updated = await storage.updateDriver(Number(req.params.id), input);
      res.json(updated);
    } catch (e) {
      if (e instanceof z.ZodError) res.status(400).json({ message: e.errors[0].message });
    }
  });
  app.delete(api.drivers.delete.path, async (req, res) => {
    await storage.deleteDriver(Number(req.params.id));
    res.status(204).end();
  });

  // Orders
  app.get(api.orders.list.path, async (req, res) => {
    const items = await storage.getOrders();
    res.json(items);
  });
  app.get(api.orders.get.path, async (req, res) => {
    const item = await storage.getOrder(Number(req.params.id));
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json(item);
  });
  app.post(api.orders.create.path, async (req, res) => {
    try {
      const input = api.orders.create.input.extend({
        price: z.coerce.number().optional()
      }).parse(req.body);
      const created = await storage.createOrder(input);
      res.status(201).json(created);
    } catch (e) {
      if (e instanceof z.ZodError) res.status(400).json({ message: e.errors[0].message });
    }
  });
  app.put(api.orders.update.path, async (req, res) => {
    try {
      const input = api.orders.update.input.extend({
        price: z.coerce.number().optional()
      }).parse(req.body);
      const updated = await storage.updateOrder(Number(req.params.id), input);
      res.json(updated);
    } catch (e) {
      if (e instanceof z.ZodError) res.status(400).json({ message: e.errors[0].message });
    }
  });
  app.delete(api.orders.delete.path, async (req, res) => {
    await storage.deleteOrder(Number(req.params.id));
    res.status(204).end();
  });

  // Assignments
  app.get(api.assignments.list.path, async (req, res) => {
    const items = await storage.getAssignments();
    res.json(items);
  });
  app.post(api.assignments.create.path, async (req, res) => {
    try {
      const input = api.assignments.create.input.parse(req.body);
      const created = await storage.createAssignment(input);
      res.status(201).json(created);
    } catch (e) {
      if (e instanceof z.ZodError) res.status(400).json({ message: e.errors[0].message });
    }
  });
  app.delete(api.assignments.delete.path, async (req, res) => {
    await storage.deleteAssignment(Number(req.params.id));
    res.status(204).end();
  });

  return httpServer;
}

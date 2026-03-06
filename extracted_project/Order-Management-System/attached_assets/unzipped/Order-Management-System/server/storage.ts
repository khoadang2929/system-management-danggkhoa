import { db } from "./db";
import { eq } from "drizzle-orm";
import {
  vehicles, drivers, orders, assignments,
  type Vehicle, type InsertVehicle, type UpdateVehicleRequest,
  type Driver, type InsertDriver, type UpdateDriverRequest,
  type Order, type InsertOrder, type UpdateOrderRequest,
  type Assignment, type CreateAssignmentRequest, type AssignmentWithDetails
} from "@shared/schema";

export interface IStorage {
  // Vehicles
  getVehicles(): Promise<Vehicle[]>;
  getVehicle(id: number): Promise<Vehicle | undefined>;
  createVehicle(vehicle: InsertVehicle): Promise<Vehicle>;
  updateVehicle(id: number, vehicle: UpdateVehicleRequest): Promise<Vehicle>;
  deleteVehicle(id: number): Promise<void>;

  // Drivers
  getDrivers(): Promise<Driver[]>;
  getDriver(id: number): Promise<Driver | undefined>;
  createDriver(driver: InsertDriver): Promise<Driver>;
  updateDriver(id: number, driver: UpdateDriverRequest): Promise<Driver>;
  deleteDriver(id: number): Promise<void>;

  // Orders
  getOrders(): Promise<Order[]>;
  getOrder(id: number): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: number, order: UpdateOrderRequest): Promise<Order>;
  deleteOrder(id: number): Promise<void>;

  // Assignments
  getAssignments(): Promise<AssignmentWithDetails[]>;
  createAssignment(assignment: CreateAssignmentRequest): Promise<Assignment>;
  deleteAssignment(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getVehicles(): Promise<Vehicle[]> {
    return await db.select().from(vehicles);
  }
  async getVehicle(id: number): Promise<Vehicle | undefined> {
    const [vehicle] = await db.select().from(vehicles).where(eq(vehicles.id, id));
    return vehicle;
  }
  async createVehicle(vehicle: InsertVehicle): Promise<Vehicle> {
    const [created] = await db.insert(vehicles).values(vehicle).returning();
    return created;
  }
  async updateVehicle(id: number, update: UpdateVehicleRequest): Promise<Vehicle> {
    const [updated] = await db.update(vehicles).set(update).where(eq(vehicles.id, id)).returning();
    return updated;
  }
  async deleteVehicle(id: number): Promise<void> {
    await db.delete(vehicles).where(eq(vehicles.id, id));
  }

  async getDrivers(): Promise<Driver[]> {
    return await db.select().from(drivers);
  }
  async getDriver(id: number): Promise<Driver | undefined> {
    const [driver] = await db.select().from(drivers).where(eq(drivers.id, id));
    return driver;
  }
  async createDriver(driver: InsertDriver): Promise<Driver> {
    const [created] = await db.insert(drivers).values(driver).returning();
    return created;
  }
  async updateDriver(id: number, update: UpdateDriverRequest): Promise<Driver> {
    const [updated] = await db.update(drivers).set(update).where(eq(drivers.id, id)).returning();
    return updated;
  }
  async deleteDriver(id: number): Promise<void> {
    await db.delete(drivers).where(eq(drivers.id, id));
  }

  async getOrders(): Promise<Order[]> {
    return await db.select().from(orders);
  }
  async getOrder(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }
  async createOrder(order: InsertOrder): Promise<Order> {
    const [created] = await db.insert(orders).values(order).returning();
    return created;
  }
  async updateOrder(id: number, update: UpdateOrderRequest): Promise<Order> {
    const [updated] = await db.update(orders).set(update).where(eq(orders.id, id)).returning();
    return updated;
  }
  async deleteOrder(id: number): Promise<void> {
    await db.delete(orders).where(eq(orders.id, id));
  }

  async getAssignments(): Promise<AssignmentWithDetails[]> {
    const rows = await db.select({
      assignment: assignments,
      order: orders,
      vehicle: vehicles,
      driver: drivers,
    }).from(assignments)
      .innerJoin(orders, eq(assignments.orderId, orders.id))
      .innerJoin(vehicles, eq(assignments.vehicleId, vehicles.id))
      .innerJoin(drivers, eq(assignments.driverId, drivers.id));

    return rows.map(r => ({
      ...r.assignment,
      order: r.order,
      vehicle: r.vehicle,
      driver: r.driver,
    }));
  }
  
  async createAssignment(assignment: CreateAssignmentRequest): Promise<Assignment> {
    const [created] = await db.insert(assignments).values(assignment).returning();
    await db.update(orders).set({ status: 'assigned' }).where(eq(orders.id, assignment.orderId));
    await db.update(vehicles).set({ status: 'in_use' }).where(eq(vehicles.id, assignment.vehicleId));
    await db.update(drivers).set({ status: 'on_trip' }).where(eq(drivers.id, assignment.driverId));
    
    return created;
  }

  async deleteAssignment(id: number): Promise<void> {
    const [assignment] = await db.select().from(assignments).where(eq(assignments.id, id));
    if (assignment) {
      await db.update(orders).set({ status: 'pending' }).where(eq(orders.id, assignment.orderId));
      await db.update(vehicles).set({ status: 'available' }).where(eq(vehicles.id, assignment.vehicleId));
      await db.update(drivers).set({ status: 'available' }).where(eq(drivers.id, assignment.driverId));
      await db.delete(assignments).where(eq(assignments.id, id));
    }
  }
}

export const storage = new DatabaseStorage();

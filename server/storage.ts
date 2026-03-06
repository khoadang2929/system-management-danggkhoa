import { db } from "./db";
import {
  vehicles, drivers, orders, assignments, users,
  type Vehicle, type InsertVehicle, type UpdateVehicleRequest,
  type Driver, type InsertDriver, type UpdateDriverRequest,
  type Order, type InsertOrder, type UpdateOrderRequest,
  type Assignment, type InsertAssignment, type UpdateAssignmentRequest,
  type AssignmentWithDetails, type DriverDailyStats,
  type User, type InsertUser
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsers(): Promise<User[]>;

  // Vehicles
  getVehicles(): Promise<Vehicle[]>;
  getVehicle(id: number): Promise<Vehicle | undefined>;
  createVehicle(vehicle: InsertVehicle): Promise<Vehicle>;
  updateVehicle(id: number, updates: UpdateVehicleRequest): Promise<Vehicle>;
  deleteVehicle(id: number): Promise<void>;

  // Drivers
  getDrivers(): Promise<Driver[]>;
  getDriver(id: number): Promise<Driver | undefined>;
  createDriver(driver: InsertDriver): Promise<Driver>;
  updateDriver(id: number, updates: UpdateDriverRequest): Promise<Driver>;
  deleteDriver(id: number): Promise<void>;
  getDriverDailyStats(id: number): Promise<DriverDailyStats[]>;

  // Orders
  getOrders(): Promise<Order[]>;
  getOrder(id: number): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: number, updates: UpdateOrderRequest): Promise<Order>;
  deleteOrder(id: number): Promise<void>;

  // Assignments
  getAssignments(): Promise<AssignmentWithDetails[]>;
  getAssignment(id: number): Promise<AssignmentWithDetails | undefined>;
  createAssignment(assignment: InsertAssignment): Promise<AssignmentWithDetails>;
  updateAssignment(id: number, updates: UpdateAssignmentRequest): Promise<AssignmentWithDetails>;
  deleteAssignment(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }
  
  async getUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.id));
  }

  // Vehicles
  async getVehicles(): Promise<Vehicle[]> {
    return await db.select().from(vehicles).orderBy(desc(vehicles.id));
  }
  async getVehicle(id: number): Promise<Vehicle | undefined> {
    const [vehicle] = await db.select().from(vehicles).where(eq(vehicles.id, id));
    return vehicle;
  }
  async createVehicle(vehicle: InsertVehicle): Promise<Vehicle> {
    const [created] = await db.insert(vehicles).values(vehicle).returning();
    return created;
  }
  async updateVehicle(id: number, updates: UpdateVehicleRequest): Promise<Vehicle> {
    const [updated] = await db.update(vehicles).set(updates).where(eq(vehicles.id, id)).returning();
    if (!updated) throw new Error("Vehicle not found");
    return updated;
  }
  async deleteVehicle(id: number): Promise<void> {
    await db.delete(vehicles).where(eq(vehicles.id, id));
  }

  // Drivers
  async getDrivers(): Promise<Driver[]> {
    return await db.select().from(drivers).orderBy(desc(drivers.id));
  }
  async getDriver(id: number): Promise<Driver | undefined> {
    const [driver] = await db.select().from(drivers).where(eq(drivers.id, id));
    return driver;
  }
  async createDriver(driver: InsertDriver): Promise<Driver> {
    const [created] = await db.insert(drivers).values(driver).returning();
    return created;
  }
  async updateDriver(id: number, updates: UpdateDriverRequest): Promise<Driver> {
    const [updated] = await db.update(drivers).set(updates).where(eq(drivers.id, id)).returning();
    if (!updated) throw new Error("Driver not found");
    return updated;
  }
  async deleteDriver(id: number): Promise<void> {
    await db.delete(drivers).where(eq(drivers.id, id));
  }
  
  async getDriverDailyStats(id: number): Promise<DriverDailyStats[]> {
    // Get all assignments for this driver
    const driverAssignments = await db.query.assignments.findMany({
      where: eq(assignments.driverId, id),
      with: {
        order: true,
        vehicle: true,
        driver: true
      },
      orderBy: [desc(assignments.assignedAt)]
    });

    // Group by date
    const statsMap = new Map<string, DriverDailyStats>();
    
    for (const assignment of driverAssignments) {
      if (!assignment.assignedAt) continue;
      
      const date = new Date(assignment.assignedAt);
      // Format as YYYY-MM-DD for grouping
      const dateStr = date.toISOString().split('T')[0];
      
      if (!statsMap.has(dateStr)) {
        statsMap.set(dateStr, {
          date: dateStr,
          totalTrips: 0,
          trips: []
        });
      }
      
      const stat = statsMap.get(dateStr)!;
      stat.totalTrips += 1;
      stat.trips.push(assignment as AssignmentWithDetails);
    }
    
    return Array.from(statsMap.values()).sort((a, b) => b.date.localeCompare(a.date));
  }

  // Orders
  async getOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.id));
  }
  async getOrder(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }
  async createOrder(order: InsertOrder): Promise<Order> {
    const [created] = await db.insert(orders).values(order).returning();
    return created;
  }
  async updateOrder(id: number, updates: UpdateOrderRequest): Promise<Order> {
    const [updated] = await db.update(orders).set(updates).where(eq(orders.id, id)).returning();
    if (!updated) throw new Error("Order not found");
    return updated;
  }
  async deleteOrder(id: number): Promise<void> {
    await db.delete(orders).where(eq(orders.id, id));
  }

  // Assignments
  async getAssignments(): Promise<AssignmentWithDetails[]> {
    return await db.query.assignments.findMany({
      with: { order: true, vehicle: true, driver: true },
      orderBy: [desc(assignments.id)]
    }) as AssignmentWithDetails[];
  }
  async getAssignment(id: number): Promise<AssignmentWithDetails | undefined> {
    const assignment = await db.query.assignments.findFirst({
      where: eq(assignments.id, id),
      with: { order: true, vehicle: true, driver: true }
    });
    return assignment as AssignmentWithDetails | undefined;
  }
  async createAssignment(assignment: InsertAssignment): Promise<AssignmentWithDetails> {
    const [created] = await db.insert(assignments).values(assignment).returning();
    // Update order status if it's new
    await db.update(orders).set({ status: 'Đã phân công' }).where(eq(orders.id, assignment.orderId));
    return this.getAssignment(created.id) as Promise<AssignmentWithDetails>;
  }
  async updateAssignment(id: number, updates: UpdateAssignmentRequest): Promise<AssignmentWithDetails> {
    await db.update(assignments).set(updates).where(eq(assignments.id, id));
    return this.getAssignment(id) as Promise<AssignmentWithDetails>;
  }
  async deleteAssignment(id: number): Promise<void> {
    await db.delete(assignments).where(eq(assignments.id, id));
  }
}

export const storage = new DatabaseStorage();
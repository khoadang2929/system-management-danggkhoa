import { z } from 'zod';
import { 
  insertVehicleSchema, 
  insertDriverSchema, 
  insertOrderSchema, 
  insertAssignmentSchema,
  vehicles,
  drivers,
  orders,
  assignments
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

const assignmentWithDetailsSchema = z.custom<any>(); // Handled loosely for routing types

export const api = {
  vehicles: {
    list: {
      method: 'GET' as const,
      path: '/api/vehicles' as const,
      responses: { 200: z.array(z.custom<typeof vehicles.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/vehicles' as const,
      input: insertVehicleSchema,
      responses: { 201: z.custom<typeof vehicles.$inferSelect>(), 400: errorSchemas.validation },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/vehicles/:id' as const,
      input: insertVehicleSchema.partial(),
      responses: { 200: z.custom<typeof vehicles.$inferSelect>(), 400: errorSchemas.validation, 404: errorSchemas.notFound },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/vehicles/:id' as const,
      responses: { 204: z.void(), 404: errorSchemas.notFound },
    },
  },
  drivers: {
    list: {
      method: 'GET' as const,
      path: '/api/drivers' as const,
      responses: { 200: z.array(z.custom<typeof drivers.$inferSelect>()) },
    },
    get: {
      method: 'GET' as const,
      path: '/api/drivers/:id' as const,
      responses: { 200: z.custom<typeof drivers.$inferSelect>(), 404: errorSchemas.notFound },
    },
    create: {
      method: 'POST' as const,
      path: '/api/drivers' as const,
      input: insertDriverSchema,
      responses: { 201: z.custom<typeof drivers.$inferSelect>(), 400: errorSchemas.validation },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/drivers/:id' as const,
      input: insertDriverSchema.partial(),
      responses: { 200: z.custom<typeof drivers.$inferSelect>(), 400: errorSchemas.validation, 404: errorSchemas.notFound },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/drivers/:id' as const,
      responses: { 204: z.void(), 404: errorSchemas.notFound },
    },
    dailyStats: {
      method: 'GET' as const,
      path: '/api/drivers/:id/stats/daily' as const,
      responses: { 200: z.array(z.custom<any>()), 404: errorSchemas.notFound },
    }
  },
  orders: {
    list: {
      method: 'GET' as const,
      path: '/api/orders' as const,
      responses: { 200: z.array(z.custom<typeof orders.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/orders' as const,
      input: insertOrderSchema,
      responses: { 201: z.custom<typeof orders.$inferSelect>(), 400: errorSchemas.validation },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/orders/:id' as const,
      input: insertOrderSchema.partial(),
      responses: { 200: z.custom<typeof orders.$inferSelect>(), 400: errorSchemas.validation, 404: errorSchemas.notFound },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/orders/:id' as const,
      responses: { 204: z.void(), 404: errorSchemas.notFound },
    },
  },
  assignments: {
    list: {
      method: 'GET' as const,
      path: '/api/assignments' as const,
      responses: { 200: z.array(assignmentWithDetailsSchema) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/assignments' as const,
      input: insertAssignmentSchema,
      responses: { 201: assignmentWithDetailsSchema, 400: errorSchemas.validation },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/assignments/:id' as const,
      input: insertAssignmentSchema.partial(),
      responses: { 200: assignmentWithDetailsSchema, 400: errorSchemas.validation, 404: errorSchemas.notFound },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/assignments/:id' as const,
      responses: { 204: z.void(), 404: errorSchemas.notFound },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

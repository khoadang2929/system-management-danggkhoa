import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertDriver, type Driver } from "@shared/schema";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useDrivers() {
  return useQuery({
    queryKey: [api.drivers.list.path],
    queryFn: async () => {
      const res = await fetch(api.drivers.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch drivers");
      const data = await res.json();
      return parseWithLogging(api.drivers.list.responses[200], data, "drivers.list");
    },
  });
}

export function useCreateDriver() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertDriver) => {
      const res = await fetch(api.drivers.create.path, {
        method: api.drivers.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create driver");
      const json = await res.json();
      return parseWithLogging(api.drivers.create.responses[201], json, "drivers.create");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.drivers.list.path] }),
  });
}

export function useUpdateDriver() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<InsertDriver> & { id: number }) => {
      const url = buildUrl(api.drivers.update.path, { id });
      const res = await fetch(url, {
        method: api.drivers.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update driver");
      const json = await res.json();
      return parseWithLogging(api.drivers.update.responses[200], json, "drivers.update");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.drivers.list.path] }),
  });
}

export function useDeleteDriver() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.drivers.delete.path, { id });
      const res = await fetch(url, {
        method: api.drivers.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete driver");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.drivers.list.path] }),
  });
}

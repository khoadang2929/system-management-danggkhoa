import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { Driver, CreateDriverRequest, UpdateDriverRequest, DriverDailyStats } from "@shared/schema";

export function useDrivers() {
  return useQuery<Driver[]>({
    queryKey: [api.drivers.list.path],
    queryFn: async () => {
      const res = await fetch(api.drivers.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch drivers");
      return res.json();
    },
  });
}

export function useDriverStats(id: number | null) {
  return useQuery<DriverDailyStats[]>({
    queryKey: [api.drivers.dailyStats.path, id],
    queryFn: async () => {
      if (!id) return [];
      const url = buildUrl(api.drivers.dailyStats.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch driver stats");
      return res.json();
    },
    enabled: !!id,
  });
}

export function useCreateDriver() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateDriverRequest) => {
      const res = await fetch(api.drivers.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create driver");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.drivers.list.path] }),
  });
}

export function useUpdateDriver() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & UpdateDriverRequest) => {
      const url = buildUrl(api.drivers.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update driver");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.drivers.list.path] }),
  });
}

export function useDeleteDriver() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.drivers.delete.path, { id });
      const res = await fetch(url, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete driver");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.drivers.list.path] }),
  });
}

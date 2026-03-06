import { useVehicles } from "@/hooks/use-vehicles";
import { useDrivers } from "@/hooks/use-drivers";
import { useOrders } from "@/hooks/use-orders";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Truck, Users, Package, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { data: vehicles, isLoading: loadingVehicles } = useVehicles();
  const { data: drivers, isLoading: loadingDrivers } = useDrivers();
  const { data: orders, isLoading: loadingOrders } = useOrders();

  const availableVehicles = vehicles?.filter(v => v.status === 'Sẵn sàng').length || 0;
  const activeDrivers = drivers?.filter(d => d.status === 'Đang đi chuyến').length || 0;
  const pendingOrders = orders?.filter(o => o.status === 'Chờ xử lý').length || 0;

  // Mock data for chart based on orders
    const chartData = [
    { name: 'Thứ 2', completed: 4, new: 6 },
    { name: 'Thứ 3', completed: 7, new: 5 },
    { name: 'Thứ 4', completed: 5, new: 8 },
    { name: 'Thứ 5', completed: 8, new: 4 },
    { name: 'Thứ 6', completed: 9, new: 10 },
    { name: 'Thứ 7', completed: 3, new: 2 },
    { name: 'CN', completed: 2, new: 1 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Tổng quan hoạt động</h1>
        <p className="text-muted-foreground mt-1">Chỉ số theo thời gian thực cho mạng lưới logistics của bạn.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Vehicles Stat */}
        <Card className="hover-elevate bg-card border-border/50 shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Khả năng phương tiện</CardTitle>
            <Truck className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {loadingVehicles ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-3xl font-display font-bold">{availableVehicles} <span className="text-lg text-muted-foreground font-normal">/ {vehicles?.length || 0}</span></div>
                <p className="text-xs text-emerald-500 mt-1 flex items-center">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></span>
                  Xe có sẵn
                </p>
              </>
            )}
          </CardContent>
        </Card>

        {/* Drivers Stat */}
        <Card className="hover-elevate bg-card border-border/50 shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tài xế đang hoạt động</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {loadingDrivers ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-3xl font-display font-bold">{activeDrivers} <span className="text-lg text-muted-foreground font-normal">/ {drivers?.length || 0}</span></div>
                <p className="text-xs text-blue-500 mt-1 flex items-center">
                  <span className="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                  Đang đi chuyến
                </p>
              </>
            )}
          </CardContent>
        </Card>

        {/* Orders Stat */}
        <Card className="hover-elevate bg-card border-border/50 shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Đơn hàng chờ xử lý</CardTitle>
            <Package className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            {loadingOrders ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-3xl font-display font-bold">{pendingOrders}</div>
                <p className="text-xs text-amber-500 mt-1 flex items-center">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  Cần được phân công
                </p>
              </>
            )}
          </CardContent>
        </Card>

        {/* Revenue Stat (Mock) */}
        <Card className="hover-elevate bg-card border-border/50 shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Doanh thu tuần</CardTitle>
            <span className="text-primary font-bold text-lg">₫</span>
          </CardHeader>
          <CardContent>
             <div className="text-3xl font-display font-bold">245M</div>
             <p className="text-xs text-emerald-500 mt-1">
               +12% so với tuần trước
             </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        <Card className="md:col-span-4 bg-card border-border/50 shadow-md">
          <CardHeader>
            <CardTitle className="font-display">Khối lượng đơn hàng</CardTitle>
          </CardHeader>
          <CardContent className="pl-0">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Bar dataKey="new" name="Đơn mới" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="completed" name="Đã hoàn thành" fill="hsl(156, 72%, 67%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-3 bg-card border-border/50 shadow-md">
          <CardHeader>
            <CardTitle className="font-display">Hoạt động gần đây</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {loadingOrders ? (
                 <div className="space-y-4">
                   {[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                 </div>
              ) : (
                orders?.slice(0, 5).map((order) => (
                  <div key={order.id} className="flex items-center">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center mr-4 shrink-0">
                      <Package className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 space-y-1 truncate">
                      <p className="text-sm font-medium leading-none truncate">Đơn #{order.id} - {order.customerName}</p>
                      <p className="text-xs text-muted-foreground truncate">{order.origin} → {order.destination}</p>
                    </div>
                    <div className="ml-auto font-medium text-xs bg-muted px-2 py-1 rounded-md text-muted-foreground uppercase tracking-wide">
                      {order.status}
                    </div>
                  </div>
                ))
              )}
              {orders?.length === 0 && (
                <div className="text-center text-sm text-muted-foreground py-8">Không có hoạt động gần đây.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

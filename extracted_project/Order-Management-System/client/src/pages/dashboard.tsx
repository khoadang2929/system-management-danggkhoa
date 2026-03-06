import { useOrders } from "@/hooks/use-orders";
import { useVehicles } from "@/hooks/use-vehicles";
import { useDrivers } from "@/hooks/use-drivers";
import { useAssignments } from "@/hooks/use-assignments";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, Truck, Users, Activity, CheckCircle2, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: orders, isLoading: loadingOrders } = useOrders();
  const { data: vehicles, isLoading: loadingVehicles } = useVehicles();
  const { data: drivers, isLoading: loadingDrivers } = useDrivers();
  const { data: assignments, isLoading: loadingAssignments } = useAssignments();

  const isLoading = loadingOrders || loadingVehicles || loadingDrivers || loadingAssignments;

  const stats = [
    {
      title: "Tổng đơn hàng",
      value: orders?.length || 0,
      icon: Package,
      color: "from-blue-500 to-blue-600",
      bgLight: "bg-blue-50"
    },
    {
      title: "Đơn hoàn thành",
      value: orders?.filter(o => o.status === 'Đã hoàn thành').length || 0,
      icon: CheckCircle2,
      color: "from-emerald-500 to-emerald-600",
      bgLight: "bg-emerald-50"
    },
    {
      title: "Xe sẵn sàng",
      value: vehicles?.filter(v => v.status === 'Sẵn sàng').length || 0,
      total: vehicles?.length || 0,
      icon: Truck,
      color: "from-violet-500 to-violet-600",
      bgLight: "bg-violet-50"
    },
    {
      title: "Tài xế sẵn sàng",
      value: drivers?.filter(d => d.status === 'Sẵn sàng').length || 0,
      total: drivers?.length || 0,
      icon: Users,
      color: "from-orange-500 to-orange-600",
      bgLight: "bg-orange-50"
    },
  ];

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold font-display text-foreground">Tổng quan</h1>
        <p className="text-muted-foreground mt-2">Theo dõi tình hình hoạt động của đội xe và đơn hàng</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))
        ) : (
          stats.map((stat, i) => (
            <Card key={i} className="border-0 shadow-lg shadow-black/5 rounded-2xl overflow-hidden hover-elevate">
              <CardContent className="p-0">
                <div className={`h-2 w-full bg-gradient-to-r ${stat.color}`} />
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                      <div className="flex items-baseline gap-2 mt-2">
                        <h2 className="text-3xl font-bold font-display">{stat.value}</h2>
                        {stat.total !== undefined && (
                          <span className="text-sm text-muted-foreground font-medium">/ {stat.total}</span>
                        )}
                      </div>
                    </div>
                    <div className={`p-4 rounded-2xl ${stat.bgLight}`}>
                      <stat.icon className="w-6 h-6 text-foreground/70" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="rounded-2xl shadow-md border-border/50 glass-panel">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="text-lg font-display flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Đơn hàng gần đây
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
               <div className="p-6 space-y-4">
                 <Skeleton className="h-12 w-full" />
                 <Skeleton className="h-12 w-full" />
                 <Skeleton className="h-12 w-full" />
               </div>
            ) : (
              <div className="divide-y divide-border/50">
                {orders?.slice(0, 5).map(order => (
                  <div key={order.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                    <div>
                      <p className="font-semibold text-foreground">{order.orderCode}</p>
                      <p className="text-sm text-muted-foreground">{order.origin} → {order.destination}</p>
                    </div>
                    <div className="text-sm font-medium px-2.5 py-1 bg-primary/10 text-primary rounded-lg">
                      {order.status}
                    </div>
                  </div>
                ))}
                {orders?.length === 0 && (
                  <div className="p-8 text-center text-muted-foreground">Không có đơn hàng nào</div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-md border-border/50 glass-panel">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="text-lg font-display flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Phân công mới nhất
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
               <div className="p-6 space-y-4">
                 <Skeleton className="h-12 w-full" />
                 <Skeleton className="h-12 w-full" />
                 <Skeleton className="h-12 w-full" />
               </div>
            ) : (
              <div className="divide-y divide-border/50">
                {assignments?.slice(0, 5).map(assignment => (
                  <div key={assignment.id} className="p-4 flex items-center gap-4 hover:bg-muted/30 transition-colors">
                    <div className="bg-orange-100 p-3 rounded-full text-orange-600">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">
                        {assignment.driver?.name} <span className="text-muted-foreground font-normal">lái xe</span> {assignment.vehicle?.licensePlate}
                      </p>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        Đơn: {assignment.order?.orderCode}
                      </p>
                    </div>
                  </div>
                ))}
                {assignments?.length === 0 && (
                  <div className="p-8 text-center text-muted-foreground">Chưa có phân công nào</div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

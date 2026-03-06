import { useState } from "react";
import { useDrivers, useCreateDriver, useUpdateDriver, useDeleteDriver, useDriverStats } from "@/hooks/use-drivers";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { exportToExcel } from "@/lib/export";
import { DRIVER_STATUS } from "@shared/schema";
import { useForm } from "react-hook-form";
import { Users, Plus, Download, Edit, Trash2, Search, BarChart3, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, Body, Cell, Head, Row, TableHeader } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { vi } from "date-fns/locale";

function DriverStatsDialog({ driverId, driverName, isOpen, onOpenChange }: { driverId: number | null, driverName: string, isOpen: boolean, onOpenChange: (open: boolean) => void }) {
  const { data: stats, isLoading } = useDriverStats(driverId);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            Thống kê chuyến đi: {driverName}
          </DialogTitle>
        </DialogHeader>
        <div className="mt-4 max-h-[60vh] overflow-y-auto pr-2">
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Đang tải dữ liệu...</div>
          ) : !stats || stats.length === 0 ? (
            <div className="text-center py-8 bg-muted/20 rounded-xl border border-border/50">
              Chưa có dữ liệu chuyến đi nào
            </div>
          ) : (
            <div className="space-y-6">
              {stats.map((dayStat) => (
                <div key={dayStat.date} className="bg-card border border-border/50 rounded-xl overflow-hidden shadow-sm">
                  <div className="bg-muted/40 p-3 px-4 border-b border-border/50 flex justify-between items-center">
                    <div className="flex items-center gap-2 font-semibold text-foreground">
                      <CalendarDays className="w-4 h-4 text-primary" />
                      {format(new Date(dayStat.date), "EEEE, dd/MM/yyyy", { locale: vi })}
                    </div>
                    <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                      {dayStat.totalTrips} chuyến
                    </div>
                  </div>
                  <div className="divide-y divide-border/50">
                    {dayStat.trips.map((trip: any) => (
                      <div key={trip.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-muted/10 transition-colors">
                        <div>
                          <p className="font-medium text-foreground">{trip.order.orderCode}</p>
                          <p className="text-sm text-muted-foreground mt-0.5">Xe: {trip.vehicle.licensePlate}</p>
                        </div>
                        <div className="text-sm text-right">
                          <p className="text-foreground">{trip.order.origin} → {trip.order.destination}</p>
                          <p className="text-muted-foreground mt-0.5">
                            Phân công: {format(new Date(trip.assignedAt), "HH:mm", { locale: vi })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Drivers() {
  const { data: drivers, isLoading } = useDrivers();
  const createDriver = useCreateDriver();
  const updateDriver = useUpdateDriver();
  const deleteDriver = useDeleteDriver();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  // Stats Dialog State
  const [statsDriverId, setStatsDriverId] = useState<number | null>(null);
  const [statsDriverName, setStatsDriverName] = useState("");
  const [isStatsOpen, setIsStatsOpen] = useState(false);

  const form = useForm({
    defaultValues: { name: "", phone: "", licenseNumber: "", status: "Sẵn sàng" }
  });

  const filteredDrivers = drivers?.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.licenseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.phone.includes(searchTerm)
  );

  const handleExport = () => {
    if (!drivers) return;
    const exportData = drivers.map(d => ({
      'Họ tên': d.name,
      'Số điện thoại': d.phone,
      'GPLX': d.licenseNumber,
      'Trạng thái': d.status
    }));
    exportToExcel(exportData, 'Danh_sach_tai_xe');
  };

  const onSubmit = (data: any) => {
    if (editingId) {
      updateDriver.mutate({ id: editingId, ...data }, {
        onSuccess: () => { setIsFormOpen(false); toast({ title: "Cập nhật thành công" }); }
      });
    } else {
      createDriver.mutate(data, {
        onSuccess: () => { setIsFormOpen(false); toast({ title: "Thêm mới thành công" }); }
      });
    }
  };

  const openEdit = (driver: any) => {
    setEditingId(driver.id);
    form.reset({ name: driver.name, phone: driver.phone, licenseNumber: driver.licenseNumber, status: driver.status });
    setIsFormOpen(true);
  };

  const openCreate = () => {
    setEditingId(null);
    form.reset({ name: "", phone: "", licenseNumber: "", status: "Sẵn sàng" });
    setIsFormOpen(true);
  };

  const openStats = (driver: any) => {
    setStatsDriverId(driver.id);
    setStatsDriverName(driver.name);
    setIsStatsOpen(true);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto animate-in fade-in duration-300">
      <PageHeader 
        title="Quản lý Tài xế" 
        description="Thông tin nhân sự và năng suất làm việc"
        icon={<Users className="w-8 h-8" />}
        action={
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleExport} className="gap-2 bg-white">
              <Download className="w-4 h-4" /> Xuất Excel
            </Button>
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
              <DialogTrigger asChild>
                <Button onClick={openCreate} className="gap-2 shadow-lg shadow-primary/25">
                  <Plus className="w-4 h-4" /> Thêm tài xế
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="font-display text-xl">
                    {editingId ? "Cập nhật thông tin" : "Thêm tài xế mới"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label>Họ và tên *</Label>
                    <Input {...form.register("name")} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Số điện thoại *</Label>
                    <Input {...form.register("phone")} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Số Giấy phép lái xe *</Label>
                    <Input {...form.register("licenseNumber")} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Trạng thái</Label>
                    <Select value={form.watch("status")} onValueChange={(val) => form.setValue("status", val)}>
                      <SelectTrigger><SelectValue placeholder="Chọn trạng thái" /></SelectTrigger>
                      <SelectContent>
                        {DRIVER_STATUS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={createDriver.isPending || updateDriver.isPending}>
                      {editingId ? "Cập nhật" : "Lưu thông tin"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
        <div className="p-4 border-b border-border/50 flex justify-between items-center bg-muted/20">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Tìm tên, SĐT, GPLX..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-white"
            />
          </div>
        </div>
        
        <Table>
          <TableHeader className="bg-muted/30">
            <Row>
              <Head className="font-semibold text-foreground">Họ tên</Head>
              <Head className="font-semibold text-foreground">Liên hệ</Head>
              <Head className="font-semibold text-foreground">Số GPLX</Head>
              <Head className="font-semibold text-foreground">Trạng thái</Head>
              <Head className="font-semibold text-foreground text-right">Thao tác</Head>
            </Row>
          </TableHeader>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={5} className="text-center py-8 text-muted-foreground">Đang tải dữ liệu...</Cell></Row>
            ) : filteredDrivers?.length === 0 ? (
              <Row><Cell colSpan={5} className="text-center py-8 text-muted-foreground">Không tìm thấy tài xế nào</Cell></Row>
            ) : (
              filteredDrivers?.map((driver) => (
                <Row key={driver.id} className="hover:bg-muted/20 transition-colors group">
                  <Cell className="font-bold text-foreground">{driver.name}</Cell>
                  <Cell>{driver.phone}</Cell>
                  <Cell>{driver.licenseNumber}</Cell>
                  <Cell><StatusBadge status={driver.status} /></Cell>
                  <Cell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => openStats(driver)} className="hidden sm:flex gap-1 border-primary/20 text-primary hover:bg-primary/10">
                        <BarChart3 className="w-3.5 h-3.5" /> Thống kê
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => openEdit(driver)} className="h-8 w-8 text-blue-600 hover:bg-blue-50">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => { if(confirm("Bạn có chắc?")) deleteDriver.mutate(driver.id); }} className="h-8 w-8 text-red-600 hover:bg-red-50">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </Cell>
                </Row>
              ))
            )}
          </Body>
        </Table>
      </div>

      <DriverStatsDialog 
        driverId={statsDriverId} 
        driverName={statsDriverName} 
        isOpen={isStatsOpen} 
        onOpenChange={setIsStatsOpen} 
      />
    </div>
  );
}

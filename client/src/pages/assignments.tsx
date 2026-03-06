import { useState } from "react";
import { useAssignments, useCreateAssignment, useUpdateAssignment, useDeleteAssignment } from "@/hooks/use-assignments";
import { useOrders } from "@/hooks/use-orders";
import { useVehicles } from "@/hooks/use-vehicles";
import { useDrivers } from "@/hooks/use-drivers";
import { PageHeader } from "@/components/page-header";
import { exportToExcel } from "@/lib/export";
import { useForm } from "react-hook-form";
import { ClipboardList, Plus, Download, Edit, Trash2, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, Body, Cell, Head, Row, TableHeader } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { vi } from "date-fns/locale";

export default function Assignments() {
  const { data: assignments, isLoading } = useAssignments();
  const { data: orders } = useOrders();
  const { data: vehicles } = useVehicles();
  const { data: drivers } = useDrivers();
  
  const createAssignment = useCreateAssignment();
  const updateAssignment = useUpdateAssignment();
  const deleteAssignment = useDeleteAssignment();
  const { toast } = useToast();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const form = useForm({
    defaultValues: { orderId: "", vehicleId: "", driverId: "" }
  });

  const handleExport = () => {
    if (!assignments) return;
    const exportData = assignments.map(a => ({
      'Mã Đơn': a.order?.orderCode,
      'Khách hàng': a.order?.customerName,
      'Biển số xe': a.vehicle?.licensePlate,
      'Tài xế': a.driver?.name,
      'Ngày phân công': a.assignedAt ? format(new Date(a.assignedAt), "PPpp", { locale: vi }) : '',
      'Hoàn thành lúc': a.completedAt ? format(new Date(a.completedAt), "PPpp", { locale: vi }) : ''
    }));
    exportToExcel(exportData, 'Danh_sach_phan_cong');
  };

  const onSubmit = (data: any) => {
    const payload = {
      orderId: Number(data.orderId),
      vehicleId: Number(data.vehicleId),
      driverId: Number(data.driverId)
    };
    
    if (editingId) {
      updateAssignment.mutate({ id: editingId, ...payload }, {
        onSuccess: () => { setIsDialogOpen(false); toast({ title: "Cập nhật thành công" }); }
      });
    } else {
      createAssignment.mutate(payload, {
        onSuccess: () => { setIsDialogOpen(false); toast({ title: "Phân công thành công" }); }
      });
    }
  };

  const openEdit = (assignment: any) => {
    setEditingId(assignment.id);
    form.reset({
      orderId: assignment.orderId.toString(),
      vehicleId: assignment.vehicleId.toString(),
      driverId: assignment.driverId.toString()
    });
    setIsDialogOpen(true);
  };

  const openCreate = () => {
    setEditingId(null);
    form.reset({ orderId: "", vehicleId: "", driverId: "" });
    setIsDialogOpen(true);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto animate-in fade-in duration-300">
      <PageHeader 
        title="Điều phối & Phân công" 
        description="Giao việc cho tài xế và sắp xếp phương tiện"
        icon={<ClipboardList className="w-8 h-8" />}
        action={
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleExport} className="gap-2 bg-white">
              <Download className="w-4 h-4" /> Xuất Excel
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={openCreate} className="gap-2 shadow-lg shadow-primary/25 bg-primary hover:bg-primary/90">
                  <Plus className="w-4 h-4" /> Tạo phân công
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="font-display text-xl">
                    {editingId ? "Sửa phân công" : "Tạo phân công mới"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 mt-4">
                  <div className="space-y-2">
                    <Label>Đơn hàng *</Label>
                    <Select value={form.watch("orderId")} onValueChange={(val) => form.setValue("orderId", val)}>
                      <SelectTrigger><SelectValue placeholder="Chọn đơn hàng" /></SelectTrigger>
                      <SelectContent>
                        {orders?.map(o => (
                          <SelectItem key={o.id} value={o.id.toString()}>
                            {o.orderCode} - {o.customerName} ({o.origin} → {o.destination})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Phương tiện (Xe) *</Label>
                    <Select value={form.watch("vehicleId")} onValueChange={(val) => form.setValue("vehicleId", val)}>
                      <SelectTrigger><SelectValue placeholder="Chọn xe" /></SelectTrigger>
                      <SelectContent>
                        {vehicles?.map(v => (
                          <SelectItem key={v.id} value={v.id.toString()}>
                            {v.licensePlate} - {v.type} ({v.status})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Tài xế *</Label>
                    <Select value={form.watch("driverId")} onValueChange={(val) => form.setValue("driverId", val)}>
                      <SelectTrigger><SelectValue placeholder="Chọn tài xế" /></SelectTrigger>
                      <SelectContent>
                        {drivers?.map(d => (
                          <SelectItem key={d.id} value={d.id.toString()}>
                            {d.name} ({d.status})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={createAssignment.isPending || updateAssignment.isPending}>
                      {editingId ? "Cập nhật" : "Tạo phân công"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <Row>
              <Head className="font-semibold text-foreground">Thời gian</Head>
              <Head className="font-semibold text-foreground">Đơn hàng</Head>
              <Head className="font-semibold text-foreground">Xe & Tài xế</Head>
              <Head className="font-semibold text-foreground">Hành trình</Head>
              <Head className="font-semibold text-foreground text-right">Thao tác</Head>
            </Row>
          </TableHeader>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={5} className="text-center py-8 text-muted-foreground">Đang tải dữ liệu...</Cell></Row>
            ) : assignments?.length === 0 ? (
              <Row><Cell colSpan={5} className="text-center py-8 text-muted-foreground">Chưa có phân công nào</Cell></Row>
            ) : (
              assignments?.map((assignment) => (
                <Row key={assignment.id} className="hover:bg-muted/20 transition-colors group">
                  <Cell>
                    <div className="flex items-start gap-2 text-sm">
                      <CalendarClock className="w-4 h-4 text-muted-foreground mt-0.5" />
                      <div>
                        {assignment.assignedAt ? format(new Date(assignment.assignedAt), "PPpp", { locale: vi }) : 'Chưa xếp lịch'}
                      </div>
                    </div>
                  </Cell>
                  <Cell>
                    <p className="font-bold text-primary">{assignment.order?.orderCode}</p>
                    <p className="text-xs text-muted-foreground truncate max-w-[150px]">{assignment.order?.goodsDescription}</p>
                  </Cell>
                  <Cell>
                    <p className="font-medium text-foreground">{assignment.driver?.name}</p>
                    <p className="text-sm bg-muted/50 inline-block px-2 py-0.5 rounded text-muted-foreground mt-1 border border-border/50">
                      {assignment.vehicle?.licensePlate}
                    </p>
                  </Cell>
                  <Cell>
                    <div className="text-sm text-muted-foreground">
                      <p className="text-foreground">{assignment.order?.origin}</p>
                      <p className="text-xs">↓</p>
                      <p className="text-foreground">{assignment.order?.destination}</p>
                    </div>
                  </Cell>
                  <Cell className="text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(assignment)} className="h-8 w-8 text-blue-600 hover:bg-blue-50">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => { if(confirm("Bạn có chắc?")) deleteAssignment.mutate(assignment.id); }} className="h-8 w-8 text-red-600 hover:bg-red-50">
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
    </div>
  );
}

import { useState } from "react";
import { useVehicles, useCreateVehicle, useUpdateVehicle, useDeleteVehicle } from "@/hooks/use-vehicles";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { exportToExcel } from "@/lib/export";
import { VEHICLE_STATUS } from "@shared/schema";
import { useForm } from "react-hook-form";
import { Truck, Plus, Download, Edit, Trash2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, Body, Cell, Head, Header, Row, TableHeader } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function Vehicles() {
  const { data: vehicles, isLoading } = useVehicles();
  const createVehicle = useCreateVehicle();
  const updateVehicle = useUpdateVehicle();
  const deleteVehicle = useDeleteVehicle();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const form = useForm({
    defaultValues: {
      licensePlate: "",
      type: "",
      capacity: 0,
      status: "Sẵn sàng",
      note: ""
    }
  });

  const filteredVehicles = vehicles?.filter(v => 
    v.licensePlate.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExport = () => {
    if (!vehicles) return;
    const exportData = vehicles.map(v => ({
      'Biển số': v.licensePlate,
      'Loại xe': v.type,
      'Tải trọng (Tấn)': v.capacity || 0,
      'Trạng thái': v.status
    }));
    exportToExcel(exportData, 'Danh_sach_xe');
  };

  const onSubmit = (data: any) => {
    const payload = { ...data, capacity: data.capacity ? Number(data.capacity) : null };
    if (editingId) {
      updateVehicle.mutate({ id: editingId, ...payload }, {
        onSuccess: () => { setIsDialogOpen(false); toast({ title: "Cập nhật thành công" }); }
      });
    } else {
      createVehicle.mutate(payload, {
        onSuccess: () => { setIsDialogOpen(false); toast({ title: "Thêm mới thành công" }); }
      });
    }
  };

  const openEdit = (vehicle: any) => {
    setEditingId(vehicle.id);
    form.reset({
      licensePlate: vehicle.licensePlate,
      type: vehicle.type,
      capacity: vehicle.capacity || 0,
      status: vehicle.status,
      note: vehicle.note || ""
    });
    setIsDialogOpen(true);
  };

  const openCreate = () => {
    setEditingId(null);
    form.reset({ licensePlate: "", type: "", capacity: 0, status: "Sẵn sàng", note: "" });
    setIsDialogOpen(true);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto animate-in fade-in duration-300">
      <PageHeader 
        title="Quản lý Phương tiện" 
        description="Danh sách đội xe và tình trạng hoạt động"
        icon={<Truck className="w-8 h-8" />}
        action={
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleExport} className="gap-2 bg-white">
              <Download className="w-4 h-4" /> Xuất Excel
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={openCreate} className="gap-2 shadow-lg shadow-primary/25">
                  <Plus className="w-4 h-4" /> Thêm xe
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="font-display text-xl">
                    {editingId ? "Cập nhật thông tin xe" : "Thêm xe mới"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label>Biển số xe *</Label>
                    <Input {...form.register("licensePlate")} required placeholder="51C-123.45" />
                  </div>
                  <div className="space-y-2">
                    <Label>Loại xe *</Label>
                    <Input {...form.register("type")} required placeholder="Container 40ft, Tải 10 tấn..." />
                  </div>
                  <div className="space-y-2">
                    <Label>Tải trọng (Tấn)</Label>
                    <Input type="number" step="0.1" {...form.register("capacity")} />
                  </div>
                  <div className="space-y-2">
                    <Label>Trạng thái</Label>
                    <Select value={form.watch("status")} onValueChange={(val) => form.setValue("status", val)}>
                      <SelectTrigger><SelectValue placeholder="Chọn trạng thái" /></SelectTrigger>
                      <SelectContent>
                        {VEHICLE_STATUS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Ghi chú</Label>
                    <Input {...form.register("note")} placeholder="Thêm ghi chú..." />
                  </div>
                  <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={createVehicle.isPending || updateVehicle.isPending}>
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
              placeholder="Tìm biển số, loại xe..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-white"
            />
          </div>
        </div>
        
        <Table>
          <TableHeader className="bg-muted/30">
            <Row>
              <Head className="font-semibold text-foreground">Biển số xe</Head>
              <Head className="font-semibold text-foreground">Loại xe</Head>
              <Head className="font-semibold text-foreground">Tải trọng</Head>
              <Head className="font-semibold text-foreground">Trạng thái</Head>
              <Head className="font-semibold text-foreground">Ghi chú</Head>
              <Head className="font-semibold text-foreground text-right">Thao tác</Head>
            </Row>
          </TableHeader>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={6} className="text-center py-8 text-muted-foreground">Đang tải dữ liệu...</Cell></Row>
            ) : filteredVehicles?.length === 0 ? (
              <Row><Cell colSpan={6} className="text-center py-8 text-muted-foreground">Không tìm thấy xe nào</Cell></Row>
            ) : (
              filteredVehicles?.map((vehicle) => (
                <Row key={vehicle.id} className="hover:bg-muted/20 transition-colors group">
                  <Cell className="font-bold text-primary">{vehicle.licensePlate}</Cell>
                  <Cell>{vehicle.type}</Cell>
                  <Cell>{vehicle.capacity ? `${vehicle.capacity} Tấn` : '-'}</Cell>
                  <Cell><StatusBadge status={vehicle.status} /></Cell>
                  <Cell>{vehicle.note || '-'}</Cell>
                  <Cell className="text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(vehicle)} className="h-8 w-8 text-blue-600 hover:bg-blue-50">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => { if(confirm("Bạn có chắc?")) deleteVehicle.mutate(vehicle.id); }} className="h-8 w-8 text-red-600 hover:bg-red-50">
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

import { useState } from "react";
import { useOrders, useCreateOrder, useUpdateOrder, useDeleteOrder } from "@/hooks/use-orders";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { exportToExcel } from "@/lib/export";
import { ORDER_STATUS } from "@shared/schema";
import { useForm } from "react-hook-form";
import { 
  Package, Plus, Download, Edit, Trash2, Search 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, Body, Cell, Head, Header, Row, TableHeader
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function Orders() {
  const { data: orders, isLoading } = useOrders();
  const createOrder = useCreateOrder();
  const updateOrder = useUpdateOrder();
  const deleteOrder = useDeleteOrder();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const form = useForm({
    defaultValues: {
      orderCode: "",
      goodsDescription: "",
      customerName: "",
      customerPhone: "",
      origin: "",
      destination: "",
      status: "Chờ xử lý",
      price: 0,
      note: ""
    }
  });

  const filteredOrders = orders?.filter(o => 
    o.orderCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.goodsDescription.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExport = () => {
    if (!orders) return;
    const exportData = orders.map(o => ({
      'Mã đơn': o.orderCode,
      'Hàng hóa': o.goodsDescription,
      'Khách hàng': o.customerName,
      'SĐT': o.customerPhone || '',
      'Điểm đi': o.origin,
      'Điểm đến': o.destination,
      'Trạng thái': o.status,
      'Giá (VNĐ)': o.price || 0,
      'Ghi chú': o.note || ''
    }));
    exportToExcel(exportData, 'Danh_sach_don_hang');
  };

  const onSubmit = (data: any) => {
    // Coerce numeric values
    const payload = {
      ...data,
      price: data.price ? Number(data.price) : null
    };

    if (editingId) {
      updateOrder.mutate({ id: editingId, ...payload }, {
        onSuccess: () => {
          setIsDialogOpen(false);
          toast({ title: "Cập nhật thành công" });
        }
      });
    } else {
      createOrder.mutate(payload, {
        onSuccess: () => {
          setIsDialogOpen(false);
          toast({ title: "Thêm mới thành công" });
        }
      });
    }
  };

  const openEdit = (order: any) => {
    setEditingId(order.id);
    form.reset({
      orderCode: order.orderCode,
      goodsDescription: order.goodsDescription,
      customerName: order.customerName,
      customerPhone: order.customerPhone || "",
      origin: order.origin,
      destination: order.destination,
      status: order.status,
      price: order.price || 0,
      note: order.note || ""
    });
    setIsDialogOpen(true);
  };

  const openCreate = () => {
    setEditingId(null);
    form.reset({
      orderCode: `DH${Date.now().toString().slice(-6)}`,
      goodsDescription: "",
      customerName: "",
      customerPhone: "",
      origin: "",
      destination: "",
      status: "Chờ xử lý",
      price: 0,
      note: ""
    });
    setIsDialogOpen(true);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto animate-in fade-in duration-300">
      <PageHeader 
        title="Quản lý Đơn hàng" 
        description="Theo dõi và điều phối các đơn hàng vận chuyển"
        icon={<Package className="w-8 h-8" />}
        action={
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleExport} className="gap-2 bg-white">
              <Download className="w-4 h-4" /> Xuất Excel
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={openCreate} className="gap-2 shadow-lg shadow-primary/25">
                  <Plus className="w-4 h-4" /> Thêm đơn hàng
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="font-display text-xl">
                    {editingId ? "Cập nhật đơn hàng" : "Thêm đơn hàng mới"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Mã đơn hàng *</Label>
                      <Input {...form.register("orderCode")} required placeholder="DH123456" />
                    </div>
                    <div className="space-y-2">
                      <Label>Trạng thái</Label>
                      <Select 
                        value={form.watch("status")} 
                        onValueChange={(val) => form.setValue("status", val)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn trạng thái" />
                        </SelectTrigger>
                        <SelectContent>
                          {ORDER_STATUS.map(s => (
                            <SelectItem key={s} value={s}>{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label>Mô tả hàng hóa *</Label>
                      <Input {...form.register("goodsDescription")} required placeholder="Vd: 10 tấn thép cuộn" />
                    </div>
                    <div className="space-y-2">
                      <Label>Tên khách hàng *</Label>
                      <Input {...form.register("customerName")} required />
                    </div>
                    <div className="space-y-2">
                      <Label>SĐT Khách hàng</Label>
                      <Input {...form.register("customerPhone")} />
                    </div>
                    <div className="space-y-2">
                      <Label>Điểm nhận hàng *</Label>
                      <Input {...form.register("origin")} required />
                    </div>
                    <div className="space-y-2">
                      <Label>Điểm giao hàng *</Label>
                      <Input {...form.register("destination")} required />
                    </div>
                    <div className="space-y-2">
                      <Label>Giá cước (VNĐ)</Label>
                      <Input type="number" {...form.register("price")} />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label>Ghi chú</Label>
                      <Input {...form.register("note")} />
                    </div>
                  </div>
                  <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={createOrder.isPending || updateOrder.isPending} className="w-full sm:w-auto">
                      {editingId ? "Cập nhật" : "Lưu đơn hàng"}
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
              placeholder="Tìm kiếm mã đơn, khách hàng..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-white"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/30">
              <Row>
                <Head className="font-semibold text-foreground">Mã đơn</Head>
                <Head className="font-semibold text-foreground">Khách hàng</Head>
                <Head className="font-semibold text-foreground">Hàng hóa</Head>
                <Head className="font-semibold text-foreground">Hành trình</Head>
                <Head className="font-semibold text-foreground">Trạng thái</Head>
                <Head className="font-semibold text-foreground text-right">Thao tác</Head>
              </Row>
            </TableHeader>
            <Body>
              {isLoading ? (
                <Row><Cell colSpan={6} className="text-center py-8 text-muted-foreground">Đang tải dữ liệu...</Cell></Row>
              ) : filteredOrders?.length === 0 ? (
                <Row><Cell colSpan={6} className="text-center py-8 text-muted-foreground">Không tìm thấy đơn hàng nào</Cell></Row>
              ) : (
                filteredOrders?.map((order) => (
                  <Row key={order.id} className="hover:bg-muted/20 transition-colors group">
                    <Cell className="font-medium">{order.orderCode}</Cell>
                    <Cell>
                      <div>
                        <p className="font-medium">{order.customerName}</p>
                        <p className="text-xs text-muted-foreground">{order.customerPhone}</p>
                      </div>
                    </Cell>
                    <Cell className="max-w-[200px] truncate" title={order.goodsDescription}>
                      {order.goodsDescription}
                    </Cell>
                    <Cell>
                      <div className="flex flex-col gap-1 text-sm">
                        <span className="flex items-center gap-1 text-emerald-600"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500"/> {order.origin}</span>
                        <span className="flex items-center gap-1 text-blue-600"><div className="w-1.5 h-1.5 rounded-full bg-blue-500"/> {order.destination}</span>
                      </div>
                    </Cell>
                    <Cell><StatusBadge status={order.status} /></Cell>
                    <Cell className="text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(order)} className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => {
                            if(confirm("Bạn có chắc chắn muốn xóa?")) deleteOrder.mutate(order.id);
                          }}
                          className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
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
    </div>
  );
}

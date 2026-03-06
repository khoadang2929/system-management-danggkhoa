import { useState } from "react";
import { useOrders, useCreateOrder, useUpdateOrder, useDeleteOrder } from "@/hooks/use-orders";
import { insertOrderSchema, type InsertOrder, type Order, ORDER_STATUS } from "@shared/schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Plus, Edit2, Trash2, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function Orders() {
  const { data: orders, isLoading } = useOrders();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Đơn hàng</h1>
          <p className="text-muted-foreground mt-1">Quản lý yêu cầu vận chuyển và trạng thái.</p>
        </div>
        <OrderFormDialog 
          open={isCreateOpen} 
          onOpenChange={setIsCreateOpen} 
          trigger={
            <Button className="shadow-md hover:shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" /> Thêm đơn hàng
            </Button>
          } 
        />
      </div>

      <div className="bg-card rounded-xl border border-border/50 shadow-md overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Mã Đơn hàng</TableHead>
              <TableHead>Khách hàng</TableHead>
              <TableHead>SĐT Khách</TableHead>
              <TableHead>Tuyến đường</TableHead>
              <TableHead>Giá</TableHead>
              <TableHead>Ghi chú</TableHead>
              <TableHead>Ngày tạo</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(3).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : orders?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="h-32 text-center text-muted-foreground">
                  <div className="flex flex-col items-center justify-center">
                    <Package className="h-8 w-8 mb-2 opacity-20" />
                    Không tìm thấy đơn hàng. Hãy tạo mới để bắt đầu.
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              orders?.map((order) => (
                <TableRow key={order.id} className="group">
                  <TableCell className="font-mono font-medium text-primary">#{order.id}</TableCell>
                  <TableCell className="font-medium">{order.customerName}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{order.customerPhone || '-'}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {order.origin} <span className="mx-1 opacity-50">→</span> {order.destination}
                  </TableCell>
                  <TableCell>{order.price ? `${order.price.toLocaleString('vi-VN')} ₫` : '-'}</TableCell>
                  <TableCell className="text-muted-foreground text-sm max-w-[200px] truncate" title={order.note || ''}>{order.note || '-'}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {order.createdAt ? format(new Date(order.createdAt), 'dd/MM/yyyy') : 'N/A'}
                  </TableCell>
                  <TableCell><StatusBadge status={order.status} /></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => setEditingOrder(order)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <DeleteOrderButton id={order.id} />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {editingOrder && (
        <OrderFormDialog 
          open={!!editingOrder} 
          onOpenChange={(open) => !open && setEditingOrder(null)} 
          order={editingOrder} 
        />
      )}
    </div>
  );
}

function OrderFormDialog({ open, onOpenChange, trigger, order }: { 
  open: boolean, 
  onOpenChange: (open: boolean) => void, 
  trigger?: React.ReactNode,
  order?: Order
}) {
  const { toast } = useToast();
  const createMutation = useCreateOrder();
  const updateMutation = useUpdateOrder();

  const isEditing = !!order;

  const form = useForm<InsertOrder>({
    resolver: zodResolver(insertOrderSchema),
    defaultValues: order || {
      customerName: "",
      customerPhone: "",
      origin: "",
      destination: "",
      price: undefined,
      note: "",
      status: "Chờ xử lý",
    },
  });

  const onSubmit = (data: InsertOrder) => {
    if (isEditing) {
      updateMutation.mutate({ id: order.id, ...data }, {
        onSuccess: () => {
          toast({ title: "Cập nhật đơn hàng thành công" });
          onOpenChange(false);
        }
      });
    } else {
      createMutation.mutate(data, {
        onSuccess: () => {
          toast({ title: "Tạo đơn hàng thành công" });
          onOpenChange(false);
          form.reset();
        }
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="sm:max-w-[500px] bg-card border-border/50 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{isEditing ? `Sửa đơn hàng #${order.id}` : 'Thêm đơn hàng'}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="customerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tên khách hàng</FormLabel>
                    <FormControl>
                      <Input placeholder="Acme Corp" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="customerPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Số điện thoại khách</FormLabel>
                    <FormControl>
                      <Input placeholder="0987654321" {...field} value={field.value || ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="origin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Điểm đi</FormLabel>
                    <FormControl>
                      <Input placeholder="Cảng A" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="destination"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Điểm đến</FormLabel>
                    <FormControl>
                      <Input placeholder="Kho B" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Giá (VNĐ)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="5000000" {...field} value={field.value || ''} onChange={e => field.onChange(e.target.value ? Number(e.target.value) : undefined)} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Trạng thái</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn trạng thái" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ORDER_STATUS.map(s => (
                          <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ghi chú</FormLabel>
                  <FormControl>
                    <Input placeholder="Ghi chú thêm về đơn hàng" {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="w-full sm:w-auto">
                {isEditing ? 'Lưu thay đổi' : 'Tạo đơn hàng'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteOrderButton({ id }: { id: number }) {
  const deleteMutation = useDeleteOrder();
  const { toast } = useToast();

  const handleDelete = () => {
    if (confirm("Bạn có chắc chắn muốn xóa đơn hàng này?")) {
      deleteMutation.mutate(id, {
        onSuccess: () => toast({ title: "Đã xóa đơn hàng", variant: "destructive" }),
        onError: () => toast({ title: "Không thể xóa đơn hàng", description: "Đơn hàng có thể đã được phân công.", variant: "destructive" })
      });
    }
  };

  return (
    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}

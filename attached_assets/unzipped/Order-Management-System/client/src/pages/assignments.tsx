import { useState } from "react";
import { useAssignments, useCreateAssignment, useDeleteAssignment } from "@/hooks/use-assignments";
import { useOrders } from "@/hooks/use-orders";
import { useVehicles } from "@/hooks/use-vehicles";
import { useDrivers } from "@/hooks/use-drivers";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Trash2, Map } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function Assignments() {
  const { data: assignments, isLoading } = useAssignments();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Phân công đang hoạt động</h1>
          <p className="text-muted-foreground mt-1">Điều phối đơn hàng cho xe và tài xế.</p>
        </div>
        <CreateAssignmentDialog 
          open={isCreateOpen} 
          onOpenChange={setIsCreateOpen} 
          trigger={
            <Button className="shadow-md hover:shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" />Giao đơn</Button>
          } 
        />
      </div>

      <div className="bg-card rounded-xl border border-border/50 shadow-md overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Đơn hàng</TableHead>
              <TableHead>Phương tiện</TableHead>
              <TableHead>Tài xế</TableHead>
              <TableHead>Ngày phân công</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(3).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : assignments?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  <div className="flex flex-col items-center justify-center">
                    <Map className="h-8 w-8 mb-2 opacity-20" />
                    Không có phân công nào đang hoạt động. Hãy giao đơn hàng mới.
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              assignments?.map((assignment) => (
                <TableRow key={assignment.id} className="group">
                  <TableCell>
                    <div className="font-medium text-primary">#{assignment.order?.id} - {assignment.order?.customerName}</div>
                    <div className="text-xs text-muted-foreground">{assignment.order?.origin} → {assignment.order?.destination}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-mono">{assignment.vehicle?.licensePlate}</div>
                    <div className="text-xs text-muted-foreground">{assignment.vehicle?.type}</div>
                  </TableCell>
                  <TableCell>
                    <div>{assignment.driver?.name}</div>
                    <div className="text-xs text-muted-foreground">{assignment.driver?.phone}</div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {assignment.assignedAt ? format(new Date(assignment.assignedAt), 'MMM d, yyyy HH:mm') : 'N/A'}
                  </TableCell>
                  <TableCell className="text-right">
                    <DeleteAssignmentButton id={assignment.id} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function CreateAssignmentDialog({ open, onOpenChange, trigger }: { 
  open: boolean, 
  onOpenChange: (open: boolean) => void, 
  trigger?: React.ReactNode 
}) {
  const { toast } = useToast();
  const createMutation = useCreateAssignment();
  
  const { data: orders } = useOrders();
  const { data: vehicles } = useVehicles();
  const { data: drivers } = useDrivers();

  // Filter only available resources
  const pendingOrders = orders?.filter(o => o.status === 'Chờ xử lý') || [];
  const availableVehicles = vehicles?.filter(v => v.status === 'Sẵn sàng') || [];
  const availableDrivers = drivers?.filter(d => d.status === 'Sẵn sàng') || [];

  const [orderId, setOrderId] = useState<string>("");
  const [vehicleId, setVehicleId] = useState<string>("");
  const [driverId, setDriverId] = useState<string>("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId || !vehicleId || !driverId) {
      toast({ title: "Thông tin chưa đủ", description: "Vui lòng chọn đơn hàng, phương tiện và tài xế.", variant: "destructive" });
      return;
    }
    
    createMutation.mutate({
      orderId: parseInt(orderId),
      vehicleId: parseInt(vehicleId),
      driverId: parseInt(driverId)
    }, {
      onSuccess: () => {
        toast({ title: "Tạo phân công thành công" });
        onOpenChange(false);
        setOrderId("");
        setVehicleId("");
        setDriverId("");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="sm:max-w-[425px] bg-card border-border/50 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Giao đơn</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Chọn đơn hàng chờ xử lý</label>
            <Select value={orderId} onValueChange={setOrderId}>
              <SelectTrigger>
                <SelectValue placeholder="Chọn một đơn hàng..." />
              </SelectTrigger>
              <SelectContent>
                {pendingOrders.length === 0 ? (
                  <SelectItem value="none" disabled>Không có đơn hàng chờ xử lý</SelectItem>
                ) : (
                  pendingOrders.map(o => (
                    <SelectItem key={o.id} value={o.id.toString()}>
                      #{o.id} - {o.customerName} ({o.origin} → {o.destination})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Chọn phương tiện sẵn sàng</label>
            <Select value={vehicleId} onValueChange={setVehicleId}>
              <SelectTrigger>
                <SelectValue placeholder="Chọn phương tiện..." />
              </SelectTrigger>
              <SelectContent>
                {availableVehicles.length === 0 ? (
                  <SelectItem value="none" disabled>Không có phương tiện sẵn sàng</SelectItem>
                ) : (
                  availableVehicles.map(v => (
                    <SelectItem key={v.id} value={v.id.toString()}>
                      {v.licensePlate} ({v.type})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Chọn tài xế sẵn sàng</label>
            <Select value={driverId} onValueChange={setDriverId}>
              <SelectTrigger>
                <SelectValue placeholder="Chọn tài xế..." />
              </SelectTrigger>
              <SelectContent>
                {availableDrivers.length === 0 ? (
                  <SelectItem value="none" disabled>Không có tài xế sẵn sàng</SelectItem>
                ) : (
                  availableDrivers.map(d => (
                    <SelectItem key={d.id} value={d.id.toString()}>
                      {d.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit" disabled={createMutation.isPending || !orderId || !vehicleId || !driverId} className="w-full sm:w-auto">
              Xác nhận giao đơn
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteAssignmentButton({ id }: { id: number }) {
  const deleteMutation = useDeleteAssignment();
  const { toast } = useToast();

  const handleDelete = () => {
    if (confirm("Hủy phân công này? Đơn hàng sẽ trở về trạng thái chờ xử lý.")) {
      deleteMutation.mutate(id, {
        onSuccess: () => toast({ title: "Đã hủy phân công", variant: "destructive" }),
      });
    }
  };

  return (
    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={handleDelete} disabled={deleteMutation.isPending}>
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}

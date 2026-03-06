import { useState } from "react";
import { useDrivers, useCreateDriver, useUpdateDriver, useDeleteDriver } from "@/hooks/use-drivers";
import { insertDriverSchema, type InsertDriver, type Driver, DRIVER_STATUS } from "@shared/schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Plus, Edit2, Trash2, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function Drivers() {
  const { data: drivers, isLoading } = useDrivers();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Tài xế</h1>
          <p className="text-muted-foreground mt-1">Manage personnel and assignments.</p>
        </div>
        <DriverFormDialog 
          open={isCreateOpen} 
          onOpenChange={setIsCreateOpen} 
          trigger={
            <Button className="shadow-md hover:shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" /> Add Driver
            </Button>
          } 
        />
      </div>

      <div className="bg-card rounded-xl border border-border/50 shadow-md overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Tên</TableHead>
              <TableHead>Số bằng lái</TableHead>
              <TableHead>Số điện thoại</TableHead>
              <TableHead>Trạng thái</TableHead>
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
                  <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : drivers?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  <div className="flex flex-col items-center justify-center">
                    <Users className="h-8 w-8 mb-2 opacity-20" />
                    No drivers found. Add one to get started.
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              drivers?.map((driver) => (
                <TableRow key={driver.id} className="group">
                  <TableCell className="font-medium">{driver.name}</TableCell>
                  <TableCell className="font-mono text-muted-foreground">{driver.licenseNumber}</TableCell>
                  <TableCell>{driver.phone}</TableCell>
                  <TableCell><StatusBadge status={driver.status} /></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => setEditingDriver(driver)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <DeleteDriverButton id={driver.id} />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {editingDriver && (
        <DriverFormDialog 
          open={!!editingDriver} 
          onOpenChange={(open) => !open && setEditingDriver(null)} 
          driver={editingDriver} 
        />
      )}
    </div>
  );
}

function DriverFormDialog({ open, onOpenChange, trigger, driver }: { 
  open: boolean, 
  onOpenChange: (open: boolean) => void, 
  trigger?: React.ReactNode,
  driver?: Driver
}) {
  const { toast } = useToast();
  const createMutation = useCreateDriver();
  const updateMutation = useUpdateDriver();

  const isEditing = !!driver;

  const form = useForm<InsertDriver>({
    resolver: zodResolver(insertDriverSchema),
    defaultValues: driver || {
      name: "",
      licenseNumber: "",
      phone: "",
      status: "Sẵn sàng",
    },
  });

  const onSubmit = (data: InsertDriver) => {
    if (isEditing) {
      updateMutation.mutate({ id: driver.id, ...data }, {
        onSuccess: () => {
          toast({ title: "Driver updated" });
          onOpenChange(false);
        }
      });
    } else {
      createMutation.mutate(data, {
        onSuccess: () => {
          toast({ title: "Driver added" });
          onOpenChange(false);
          form.reset();
        }
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="sm:max-w-[425px] bg-card border-border/50 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{isEditing ? 'Edit Driver' : 'Add New Driver'}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="licenseNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Số bằng lái</FormLabel>
                  <FormControl>
                    <Input placeholder="CDL-12345" className="font-mono uppercase" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input placeholder="+1 234 567 8900" {...field} />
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
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {DRIVER_STATUS.map(s => (
                        <SelectItem key={s} value={s} className="capitalize">{s.replace('_', ' ')}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="w-full sm:w-auto">
                {isEditing ? 'Save Changes' : 'Add Driver'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDriverButton({ id }: { id: number }) {
  const deleteMutation = useDeleteDriver();
  const { toast } = useToast();

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this driver?")) {
      deleteMutation.mutate(id, {
        onSuccess: () => toast({ title: "Driver deleted", variant: "destructive" }),
        onError: () => toast({ title: "Cannot delete driver", description: "They might be assigned to an order.", variant: "destructive" })
      });
    }
  };

  return (
    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}

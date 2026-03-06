import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { User, InsertUser } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { PageHeader } from "@/components/page-header";
import { UserCog, Plus, Shield, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, Body, Cell, Head, Header, Row, TableHeader } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";

export default function Users() {
  const { user: currentUser } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Redirect if not admin
  if (currentUser && !currentUser.isAdmin) {
    setLocation("/");
    return null;
  }

  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
    queryFn: async () => {
      const res = await fetch("/api/users", { credentials: "include" });
      if (!res.ok) throw new Error("Không thể tải danh sách tài khoản");
      return res.json();
    }
  });

  const form = useForm({
    defaultValues: {
      username: "",
      password: "",
      isAdmin: false
    }
  });

  const createUserMutation = useMutation({
    mutationFn: async (data: InsertUser) => {
      const res = await apiRequest("POST", "/api/users", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setIsDialogOpen(false);
      form.reset({
        username: "",
        password: "",
        isAdmin: false
      });
      toast({
        title: "Tạo tài khoản thành công",
        description: "Người dùng mới đã được cấp quyền truy cập hệ thống.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Lỗi tạo tài khoản",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const onSubmit = (data: any) => {
    createUserMutation.mutate(data);
  };

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto animate-in fade-in duration-300">
      <PageHeader 
        title="Quản lý Tài khoản" 
        description="Cấp quyền và quản lý tài khoản người dùng hệ thống"
        icon={<UserCog className="w-8 h-8" />}
        action={
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 shadow-lg shadow-primary/25">
                <Plus className="w-4 h-4" /> Cấp tài khoản mới
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="font-display text-xl">
                  Tạo tài khoản người dùng
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Tên đăng nhập *</Label>
                  <Input {...form.register("username")} required placeholder="nguyenvana" />
                </div>
                <div className="space-y-2">
                  <Label>Mật khẩu khởi tạo *</Label>
                  <Input type="password" {...form.register("password")} required placeholder="••••••••" />
                </div>
                <div className="flex items-center space-x-2 pt-2">
                  <Checkbox 
                    id="isAdmin" 
                    checked={form.watch("isAdmin")}
                    onCheckedChange={(checked) => form.setValue("isAdmin", checked === true)}
                  />
                  <Label htmlFor="isAdmin" className="cursor-pointer">Cấp quyền Quản trị viên (Admin)</Label>
                </div>
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={createUserMutation.isPending}>
                    {createUserMutation.isPending ? "Đang xử lý..." : "Tạo tài khoản"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <Row>
              <Head className="font-semibold text-foreground">ID</Head>
              <Head className="font-semibold text-foreground">Tên đăng nhập</Head>
              <Head className="font-semibold text-foreground">Vai trò</Head>
            </Row>
          </TableHeader>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={3} className="text-center py-8 text-muted-foreground">Đang tải dữ liệu...</Cell></Row>
            ) : users?.length === 0 ? (
              <Row><Cell colSpan={3} className="text-center py-8 text-muted-foreground">Chưa có tài khoản nào</Cell></Row>
            ) : (
              users?.map((user) => (
                <Row key={user.id} className="hover:bg-muted/20 transition-colors">
                  <Cell className="text-muted-foreground">#{user.id}</Cell>
                  <Cell className="font-medium text-foreground">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <UserIcon className="w-4 h-4" />
                      </div>
                      {user.username}
                      {currentUser?.id === user.id && (
                        <Badge variant="outline" className="ml-2 bg-primary/5 text-primary text-xs">Bạn</Badge>
                      )}
                    </div>
                  </Cell>
                  <Cell>
                    {user.isAdmin ? (
                      <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-200 border-amber-200 gap-1">
                        <Shield className="w-3 h-3" /> Quản trị viên
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="gap-1">
                        <UserIcon className="w-3 h-3" /> Nhân viên
                      </Badge>
                    )}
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

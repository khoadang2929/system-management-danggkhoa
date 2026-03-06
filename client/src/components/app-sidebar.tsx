import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Package, 
  Truck, 
  Users, 
  ClipboardList,
  UserCog
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/use-auth";

const navItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Đơn hàng", url: "/orders", icon: Package },
  { title: "Phương tiện", url: "/vehicles", icon: Truck },
  { title: "Tài xế", url: "/drivers", icon: Users },
  { title: "Phân công", url: "/assignments", icon: ClipboardList },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { user } = useAuth();

  return (
    <Sidebar className="border-r border-border/50 bg-sidebar">
      <SidebarHeader className="h-16 flex items-center px-6 pt-6 pb-2">
        <div className="flex items-center gap-2 font-bold text-xl text-primary font-display tracking-tight">
          <div className="bg-primary/10 p-2 rounded-xl">
            <Truck className="w-6 h-6 text-primary" />
          </div>
          FleetMaster
        </div>
      </SidebarHeader>
      <SidebarContent className="px-4 mt-6">
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Quản lý hệ thống
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-2">
              {navItems.map((item) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      className={`
                        rounded-xl transition-all duration-200 py-6 px-4
                        ${isActive 
                          ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary hover:text-primary-foreground' 
                          : 'hover:bg-primary/5 hover:text-primary text-muted-foreground'
                        }
                      `}
                    >
                      <Link href={item.url} className="flex items-center gap-3">
                        <item.icon className={`w-5 h-5 ${isActive ? 'text-primary-foreground' : ''}`} />
                        <span className="font-medium text-base">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
              
              {user?.isAdmin && (
                <SidebarMenuItem key="Tài khoản">
                  <SidebarMenuButton 
                    asChild 
                    isActive={location === "/users"}
                    className={`
                      rounded-xl transition-all duration-200 py-6 px-4 mt-4 border border-primary/20
                      ${location === "/users" 
                        ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary hover:text-primary-foreground' 
                        : 'hover:bg-primary/5 hover:text-primary text-primary bg-primary/5'
                      }
                    `}
                  >
                    <Link href="/users" className="flex items-center gap-3">
                      <UserCog className={`w-5 h-5 ${location === "/users" ? 'text-primary-foreground' : ''}`} />
                      <span className="font-medium text-base">Tài khoản & Phân quyền</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

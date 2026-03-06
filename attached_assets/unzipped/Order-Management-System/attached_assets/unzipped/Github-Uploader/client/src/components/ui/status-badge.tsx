import { Badge } from "@/components/ui/badge";

type StatusType = 'Sẵn sàng' | 'Bảo trì' | 'Đang sử dụng' | 'Nghỉ phép' | 'Đang đi chuyến' | 'Chờ xử lý' | 'Đã phân công' | 'Đang vận chuyển' | 'Đã hoàn thành' | 'Đã hủy';

const statusConfig: Record<StatusType, { label: string; className: string }> = {
  available: { label: 'Available', className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  maintenance: { label: 'Maintenance', className: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  in_use: { label: 'In Use', className: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
  on_leave: { label: 'On Leave', className: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
  on_trip: { label: 'On Trip', className: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
  pending: { label: 'Pending', className: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  assigned: { label: 'Assigned', className: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
  in_transit: { label: 'In Transit', className: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20' },
  completed: { label: 'Completed', className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  cancelled: { label: 'Cancelled', className: 'bg-red-500/10 text-red-500 border-red-500/20' },
};

export function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status as StatusType] || { label: status, className: 'bg-slate-500/10 text-slate-400' };
  
  return (
    <Badge variant="outline" className={`font-medium ${config.className} uppercase tracking-wider text-[10px]`}>
      {config.label}
    </Badge>
  );
}

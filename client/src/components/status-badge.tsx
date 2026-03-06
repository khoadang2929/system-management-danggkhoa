import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  let colorClass = "bg-gray-100 text-gray-800 hover:bg-gray-100";
  
  if (['Sẵn sàng', 'Đã hoàn thành'].includes(status)) {
    colorClass = "bg-green-100 text-green-800 border-green-200 hover:bg-green-100";
  } else if (['Đang vận chuyển', 'Đang đi chuyến', 'Đã phân công'].includes(status)) {
    colorClass = "bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-100";
  } else if (['Bảo trì', 'Đã hủy', 'Nghỉ phép'].includes(status)) {
    colorClass = "bg-red-100 text-red-800 border-red-200 hover:bg-red-100";
  } else if (['Chờ xử lý'].includes(status)) {
    colorClass = "bg-yellow-100 text-yellow-800 border-yellow-200 hover:bg-yellow-100";
  }

  return (
    <Badge variant="outline" className={`font-medium px-2.5 py-0.5 rounded-full border ${colorClass} no-default-hover-elevate`}>
      {status}
    </Badge>
  );
}

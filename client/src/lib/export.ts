import * as XLSX from 'xlsx';

export function exportToExcel(data: any[], filename: string) {
  if (!data || !data.length) return;
  
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  
  // Style the header row (basic auto-sizing)
  const cols = Object.keys(data[0]).map(key => ({
    wch: Math.max(key.length, 15) // minimum width of 15
  }));
  worksheet['!cols'] = cols;

  XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
  XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
}

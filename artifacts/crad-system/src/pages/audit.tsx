import { useState } from "react";
import { useListAuditLogs } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Search, Activity } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AuditLog() {
  const [moduleFilter, setModuleFilter] = useState<string>("all");
  const { data: logs, isLoading } = useListAuditLogs({});

  const filteredLogs = moduleFilter === "all" 
    ? logs?.data 
    : logs?.data.filter(log => log.module.toLowerCase() === moduleFilter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-display">System Audit Log</h1>
        <p className="text-muted-foreground">Secure, immutable record of all system activities.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border/50 overflow-hidden">
        <div className="p-4 border-b border-border/50 flex flex-col sm:flex-row gap-4 justify-between bg-gray-50/50">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search logs..." className="pl-9 bg-white" />
          </div>
          <Select value={moduleFilter} onValueChange={setModuleFilter}>
            <SelectTrigger className="w-[200px] bg-white">
              <SelectValue placeholder="Filter by module" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Modules</SelectItem>
              <SelectItem value="clearance">Clearance</SelectItem>
              <SelectItem value="payment">Payment</SelectItem>
              <SelectItem value="adviser">Adviser</SelectItem>
              <SelectItem value="review">Review</SelectItem>
              <SelectItem value="auth">Authentication</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50/50">
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Module</TableHead>
                <TableHead className="w-1/3">Details</TableHead>
                <TableHead className="text-right">IP Address</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array(8).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={6} className="h-12"><div className="animate-pulse h-4 bg-gray-200 rounded w-full"></div></TableCell></TableRow>)
              ) : filteredLogs?.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="h-32 text-center text-muted-foreground"><Activity className="w-8 h-8 mb-2 mx-auto opacity-20"/> No audit records found.</TableCell></TableRow>
              ) : (
                filteredLogs?.map((log) => (
                  <TableRow key={log.id} className="hover:bg-gray-50/50">
                    <TableCell className="font-mono text-xs whitespace-nowrap text-muted-foreground">
                      {format(new Date(log.createdAt), 'yyyy-MM-dd HH:mm:ss')}
                    </TableCell>
                    <TableCell className="font-medium text-sm">{log.userName}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider ${
                        log.action.includes('CREATE') || log.action.includes('SUBMIT') ? 'bg-green-100 text-green-700' :
                        log.action.includes('UPDATE') || log.action.includes('ASSIGN') ? 'bg-blue-100 text-blue-700' :
                        log.action.includes('DELETE') ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {log.action}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm font-medium capitalize">{log.module}</TableCell>
                    <TableCell className="text-sm text-muted-foreground truncate max-w-[300px]" title={log.details}>{log.details}</TableCell>
                    <TableCell className="text-right font-mono text-xs text-muted-foreground">{log.ipAddress || '127.0.0.1'}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

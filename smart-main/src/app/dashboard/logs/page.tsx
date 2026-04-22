"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AlertCircle, UserCheck } from "lucide-react";
import { useSocket } from "@/context/SocketProvider";
import { useLogs } from "@/hooks/api/use-logs";
import { useToast } from "@/components/ui/use-toast";
import { Log } from "@/types/api";
import { format } from "date-fns";

const columns = [
  {
    accessorKey: "photoUrl",
    header: "Photo",
    cell: ({ row }: { row: { original: Log } }) => (
      <Avatar className="h-10 w-10">
        <AvatarImage src={row.original.photoUrl} />
        <AvatarFallback>U</AvatarFallback>
      </Avatar>
    ),
  },

  {
    id: "name",
    accessorKey: "name",
    header: "Name",
  },

  {
    accessorKey: "studentId",
    header: "ID",
  },
  {
    accessorKey: "timestamp",
    header: "Time",
    cell: ({ row }: { row: { original: Log } }) => format(new Date(row.original.timestamp), "HH:mm:ss"),
  },
  {
    accessorKey: "location",
    header: "Location",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }: { row: { original: Log } }) => {
      const status = row.original.status;
      return (
        <Badge variant={status === "authorized" ? "default" : "destructive"}>
          {status === "authorized" ? (
            <UserCheck className="mr-1 h-3 w-3" />
          ) : (
            <AlertCircle className="mr-1 h-3 w-3" />
          )}
          {status.toUpperCase()}
        </Badge>
      );
    },
  },
];

export default function LogsPage() {
  const queryClient = useQueryClient();
  const { logs, isConnected } = useSocket();
  const logsQuery = useLogs();
  const { toast: showToast } = useToast();

  const error = logsQuery.error;
  const tableData = logs.length > 0 ? logs : (logsQuery.data || []);
  const isTableLoading = logsQuery.isLoading;

  const { socket } = useSocket();
  const addDeniedLogMutation = useMutation({
    mutationFn: async () => {
      if (!socket?.connected) {
        throw new Error('Socket not connected');
      }
      console.log('Simulate button clicked, emitting simulate-unknown-person');
      return new Promise((resolve, reject) => {
        socket.timeout(3000).emit('simulate-unknown-person', {
          name: 'Unknown Person',
          studentId: null,
          location: 'North Gate',
          photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100&q=80',
          timestamp: new Date().toISOString()
        }, (err, log) => {
          if (err) reject(err);
          else resolve(log);
        });
      });
    },
    onSuccess: (log) => {
      showToast({
        title: "Unauthorized Access Simulated",
        description: `${log.name} denied at ${log.location}`,
        variant: "destructive",
      });
    },
    onError: (error) => {
      showToast({
        title: "Simulation Failed",
        description: error.message || "Check backend connection",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="space-y-4 p-6" suppressHydrationWarning>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Live Access Logs</h1>
          <p className="text-muted-foreground flex flex-wrap items-center gap-2">
            {logs.length > 0 ? 'Live (Socket)' : 'REST fallback'} {isConnected ? '(Connected)' : '(Disconnected)'} | {logsQuery.data?.length || 0} total | Real-time entry/exit records
            {error && (
              <span className="text-destructive text-xs bg-destructive/10 px-2 py-1 rounded-full">
                Error: {error.message}
              </span>
            )}
          </p>
        </div>
        <Button 
          onClick={() => addDeniedLogMutation.mutate()}
          disabled={addDeniedLogMutation.isPending}
          variant="destructive"
        >
          {addDeniedLogMutation.isPending ? "Simulating..." : "🚨 Simulate Unknown Person"}
        </Button>
        
      </div>
      
      <div suppressHydrationWarning>
        <DataTable
          columns={columns}
          data={tableData}
          isLoading={isTableLoading}
        />
      </div>
    </div>
  );
}

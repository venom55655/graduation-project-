"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AlertCircle, UserCheck } from "lucide-react";
import { useSocket } from "@/context/SocketProvider";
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
  const { toast: showToast } = useToast();

  useEffect(() => {
    // Load initial logs with polling, then rely on WS
    // Removed broken queryFn - rely on socket only
  }, []);

  const addDeniedLogMutation = useMutation({
    mutationFn: () => {
      // Trigger server-side denied log via socket or API
      return new Promise((resolve) => setTimeout(resolve, 500));
    },
    onSuccess: () => {
      showToast({
        title: "Unauthorized Access Detected",
        description: "Unknown person at North Gate - Alert dispatched",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Live Access Logs</h1>
          <p className="text-muted-foreground">
            Real-time entry/exit records via WebSocket {isConnected && '(LIVE)'}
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
      
      <DataTable
        columns={columns}
        data={logs}
        isLoading={!isConnected || logs.length === 0}
      />
    </div>
  );
}

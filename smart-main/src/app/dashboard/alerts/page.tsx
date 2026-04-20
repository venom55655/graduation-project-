"use client";

import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { useSocket } from "@/context/SocketProvider";
import { Alert } from "@/types/api";
import { format } from "date-fns";
import { MapPin } from "lucide-react";

const columns = [
  {
    accessorKey: "message || type || title",
    header: "Alert",
    cell: ({ row }: { row: { original: any } }) => (
      <div className="font-medium max-w-md truncate">{row.original.message || row.original.type || row.original.title || 'Alert'}</div>
    ),
  },
  {
    accessorKey: "severity",
    header: "Severity",
    cell: ({ row }: { row: { original: any } }) => {
      const severity = row.original.severity;
      return (
        <Badge variant={severity === "high" || severity === "critical" ? "destructive" : severity === "medium" || severity === "warning" ? "secondary" : "default"}>
          {severity?.toUpperCase()}
        </Badge>
      );
    },
  },
  {
    accessorKey: "gateName || location",
    header: "Location",
    cell: ({ row }: { row: { original: any } }) => (
      <div className="flex items-center">
        <MapPin className="mr-1 h-4 w-4" />
        {row.original.gateName || row.original.location || 'Campus'}
      </div>
    ),
  },
  {
    accessorKey: "timestamp",
    header: "Time",
    cell: ({ row }: { row: { original: any } }) => format(new Date(row.original.timestamp || row.original.createdAt), "HH:mm"),
  },
  {
    accessorKey: "userId",
    header: "User",
  },
];

export default function AlertsPage() {
  const { alerts, isConnected } = useSocket();

  return (
    <div className="space-y-4 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Security Alerts</h1>
        <p className="text-muted-foreground">Live alerts via WebSocket {isConnected ? '(LIVE)' : '(Disconnected)'}</p>
      </div>
      <DataTable
        columns={columns}
        data={alerts}
        isLoading={!isConnected || alerts.length === 0}
      />
    </div>
  );
}

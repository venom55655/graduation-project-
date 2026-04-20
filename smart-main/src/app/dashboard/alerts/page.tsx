"use client";

import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { useSocket } from "@/context/SocketProvider";
import { makeAlerts } from "@/lib/mock";
import { Alert } from "@/types/api";
import { format } from "date-fns";
import { AlertCircle, Clock, MapPin } from "lucide-react";

const columns = [
  {
    accessorKey: "title",
    header: "Alert",
    cell: ({ row }: { row: { original: Alert } }) => (
      <div className="font-medium">{row.original.title}</div>
    ),
  },
  {
    accessorKey: "severity",
    header: "Severity",
    cell: ({ row }: { row: { original: Alert } }) => {
      const severity = row.original.severity;
      return (
        <Badge variant={severity === "critical" ? "destructive" : severity === "warning" ? "secondary" : "default"}>
          {severity.toUpperCase()}
        </Badge>
      );
    },
  },
  {
    accessorKey: "location",
    header: "Location",
    cell: ({ row }: { row: { original: Alert } }) => (
      <div className="flex items-center">
        <MapPin className="mr-1 h-4 w-4" />
        {row.original.location}
      </div>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Time",
    cell: ({ row }: { row: { original: Alert } }) => format(new Date(row.original.createdAt), "HH:mm"),
  },
  {
    accessorKey: "source",
    header: "Source",
  },
];

export default function AlertsPage() {
  const alertsQuery = useQuery({
    queryKey: ["alerts"],
    queryFn: makeAlerts,
    refetchInterval: 8000,
  });

  return (
    <div className="space-y-4 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Security Alerts</h1>
        <p className="text-muted-foreground">Current and recent alerts across campus</p>
      </div>
      <DataTable
        columns={columns}
        data={alertsQuery.data || []}
      />
    </div>
  );
}
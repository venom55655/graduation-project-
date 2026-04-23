"use client";

import React from "react";
import { makeAlerts } from "@/lib/mock";
import { useSocket } from "@/context/SocketProvider";

function Blinking({ children }: { children: React.ReactNode }) {
  return <span className="animate-pulse">{children}</span>;
}

export default function AlertsPanel() {
  const { alerts: socketAlerts } = useSocket();
  const alerts = React.useMemo(() => (socketAlerts && socketAlerts.length ? socketAlerts.slice(0, 6) : makeAlerts().slice(0, 6)), [socketAlerts]);

  return (
    <div>
      <h3 className="text-lg font-semibold">Alerts</h3>
      <div className="space-y-2 mt-2">
        {alerts.map((a: any) => (
          <div key={a.id} className={`p-3 rounded-md border ${a.severity === 'critical' ? 'bg-destructive/10 border-destructive' : a.severity === 'warning' ? 'bg-yellow-50 border-yellow-200' : 'bg-card'}`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="font-medium">{a.title}</div>
                <div className="text-xs text-muted-foreground">{a.location} • {a.source}</div>
              </div>
              <div className="text-sm">
                {a.severity === 'critical' ? <Blinking>🚨</Blinking> : a.severity === 'warning' ? '⚠️' : 'ℹ️'}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

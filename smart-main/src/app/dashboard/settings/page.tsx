"use client";

import React from "react";
import { useTheme } from "next-themes";
import { useAuth } from "@/hooks/use-auth";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Settings as SettingsIcon } from "lucide-react";

export default function SettingsPage() {
  const { resolvedTheme, setTheme } = useTheme();
  const { logout, userRole } = useAuth();
  const [mounted, setMounted] = React.useState(false);
  const canManage = userRole === 'admin' || userRole === 'operator';

  React.useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold mb-4">Settings</h1>
      </div>

      <section className="space-y-2 mb-6">
        <h2 className="font-medium">Appearance</h2>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2">
            <input type="radio" name="theme" checked={mounted && resolvedTheme === 'light'} onChange={() => setTheme('light')} />
            <span className="ml-1">Light</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="theme" checked={mounted && resolvedTheme === 'dark'} onChange={() => setTheme('dark')} />
            <span className="ml-1">Dark</span>
          </label>
        </div>
      </section>

      {canManage && (
        <section className="mb-6">
          <h2 className="font-medium">User Management</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage members, students, professors, and view audit history.
          </p>
          <Link href="/dashboard/users/manage" className="mt-3 inline-block">
            <Button variant="outline" className="gap-2">
              <SettingsIcon className="h-4 w-4" />
              Go to User Management
            </Button>
          </Link>
        </section>
      )}

      <div className="mt-8">
        <button className="w-full p-3 rounded bg-destructive text-white" onClick={() => { logout(); }}>Log out</button>
      </div>
    </div>
  );
}

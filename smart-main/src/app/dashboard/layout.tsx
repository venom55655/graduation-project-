"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { CollapsibleSidebar } from "@/components/dashboard/collapsible-sidebar";
import dynamic from 'next/dynamic';
const Topbar = dynamic<React.ComponentType>(() => import("@/components/dashboard/topbar").then((mod) => mod.Topbar), { ssr: false });
import { SocketProvider } from "@/context/SocketProvider";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { isAuthed } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthed) {
      router.push('/login');
    }
  }, [isAuthed, router]);

  if (!isAuthed) {
    return null;
  }

  return (
    <SocketProvider key={isAuthed ? 'authed' : 'noauth'}>
      <div className="flex min-h-screen flex-col bg-background" suppressHydrationWarning>
        <Topbar />
        <div className="flex flex-1 overflow-auto">
          {/* Mobile sidebar */}
          <Sheet>
            <SheetTrigger className="lg:hidden mr-2 h-9 px-0 text-muted-foreground hover:text-foreground lg:hidden data-[state=open]:bg-muted">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation menu</span>
            </SheetTrigger>
            <SheetContent side="left" className="!w-72 p-0">
              <CollapsibleSidebar isMobile />
            </SheetContent>
          </Sheet>
          {/* Desktop collapsible sidebar */}
          <CollapsibleSidebar />

          {/* Main content */}
          <main className="flex-1">
            {children}
          </main>
        </div>
      </div>
    </SocketProvider>
  );
}


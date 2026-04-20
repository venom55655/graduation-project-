"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { CollapsibleSidebar } from "@/components/dashboard/collapsible-sidebar";
import { Topbar } from "@/components/dashboard/topbar";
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
    <SocketProvider>
      <div className="flex min-h-screen flex-col bg-background">
        <Topbar />
        <div className="flex flex-1 overflow-auto">
          {/* Mobile sidebar */}
          <Sheet>
            <SheetTrigger className="lg:hidden">
              <Button variant="ghost" size="sm" className="mr-2 px-0 text-muted-foreground hover:text-foreground lg:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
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

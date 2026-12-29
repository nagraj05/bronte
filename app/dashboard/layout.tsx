import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { DynamicBreadcrumb } from "@/components/dynamic-breadcrumb";
import { BackButton } from "@/components/back-button";
import { SearchBar } from "@/components/search-bar";
import { ModeToggle } from "@/components/mode-toggle";
import { Suspense } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-12 shrink-0 items-center border-b bg-background">
          <div className="flex justify-between items-center w-full px-4 gap-3">
            <div className="flex items-center gap-2 overflow-hidden min-w-0">
              <SidebarTrigger className="size-8 text-muted-foreground hover:text-foreground" />
              <Separator
                orientation="vertical"
                className="h-4! shrink-0 max-md:hidden"
              />
              <div className="hidden min-w-0 md:block">
                <DynamicBreadcrumb />
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <ModeToggle />
              <Suspense
                fallback={
                  <div className="h-8 w-32 rounded-full border sm:w-44" />
                }
              >
                <SearchBar />
              </Suspense>
              <BackButton />
            </div>
          </div>
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}

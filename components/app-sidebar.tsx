"use client";

import * as React from "react";
import { Feather, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Moor } from "@/components/moor";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

const navItems = [{ title: "Poets", url: "/dashboard", icon: Users }];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();

  return (
    <Sidebar {...props}>
      <SidebarHeader className="px-4 py-5">
        <Link href="/" className="flex items-center gap-2.5 group">
          <Feather
            className="size-5 text-bloom transition-transform duration-300 group-hover:-rotate-12"
            strokeWidth={1.5}
          />
          <span className="font-serif italic text-[1.6rem] text-sidebar-foreground tracking-tight leading-none">
            Bronte
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 text-sm text-muted-foreground">
            Library
          </SidebarGroupLabel>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith(item.url)}
                >
                  <Link href={item.url} className="gap-2.5 text-base">
                    <item.icon className="size-4" strokeWidth={1.5} />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <div className="relative h-56 shrink-0">
        <Moor layers={["far", "mid", "near"]} scale={1.8} />
      </div>

      <SidebarRail />
    </Sidebar>
  );
}

import React from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { DashboardWorkspaceProvider } from "@/components/providers/DashboardWorkspaceProvider";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardWorkspaceProvider>
      <DashboardShell>{children}</DashboardShell>
    </DashboardWorkspaceProvider>
  );
}

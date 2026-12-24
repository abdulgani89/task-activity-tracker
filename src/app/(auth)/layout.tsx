import React from "react";
import { CheckSquare } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <div className="mb-6 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
          <CheckSquare className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <div>
          <p className="text-base font-semibold tracking-tight text-slate-900">
            TaskTracker
          </p>
          <p className="text-xs text-slate-500">Task &amp; Activity Manager</p>
        </div>
      </div>

      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        {children}
      </div>
    </div>
  );
}

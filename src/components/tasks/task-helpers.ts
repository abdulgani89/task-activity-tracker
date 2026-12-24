import { TaskPriority, TaskStatus } from "@/types/api";

export const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  TODO: {
    label: "To Do",
    badgeClass: "bg-slate-100 text-slate-700 ring-slate-200",
    dotClass: "bg-slate-400",
  },
  IN_PROGRESS: {
    label: "In Progress",
    badgeClass: "bg-amber-50 text-amber-700 ring-amber-200",
    dotClass: "bg-amber-500",
  },
  DONE: {
    label: "Done",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dotClass: "bg-emerald-500",
  },
};

export const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; badgeClass: string }
> = {
  LOW: {
    label: "Low",
    badgeClass: "bg-sky-50 text-sky-700 ring-sky-200",
  },
  MEDIUM: {
    label: "Medium",
    badgeClass: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  },
  HIGH: {
    label: "High",
    badgeClass: "bg-rose-50 text-rose-700 ring-rose-200",
  },
};

export function toDateInputValue(isoDate: string | null): string {
  if (!isoDate) return "";
  return isoDate.slice(0, 10);
}

export function formatDueDate(isoDate: string | null): string {
  if (!isoDate) return "Tanpa tenggat";
  const datePart = isoDate.slice(0, 10);
  const [year, month, day] = datePart.split("-").map(Number);
  if (!year || !month || !day) return isoDate;

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

export function isTaskOverdue(
  dueDate: string | null,
  status: TaskStatus
): boolean {
  if (!dueDate || status === "DONE") return false;
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return dueDate.slice(0, 10) < today;
}

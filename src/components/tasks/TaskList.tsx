"use client";

import React, { useState } from "react";
import { Calendar, Eye, Loader2, Pencil, Tag, Trash2 } from "lucide-react";
import {
  formatDueDate,
  isTaskOverdue,
  PRIORITY_CONFIG,
  STATUS_CONFIG,
} from "@/components/tasks/task-helpers";
import { Task, TaskStatus } from "@/types/api";

interface TaskListProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onQuickStatusChange: (task: Task, nextStatus: TaskStatus) => Promise<void>;
  onViewDetail: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskList({
  tasks,
  onEdit,
  onQuickStatusChange,
  onViewDetail,
  onDelete,
}: TaskListProps) {
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);

  async function handleStatusSelect(task: Task, nextStatus: TaskStatus) {
    if (task.status === nextStatus) return;
    setUpdatingTaskId(task.id);
    try {
      await onQuickStatusChange(task, nextStatus);
    } finally {
      setUpdatingTaskId(null);
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="divide-y divide-slate-100">
        {tasks.map((task) => {
          const statusInfo = STATUS_CONFIG[task.status];
          const priorityInfo = PRIORITY_CONFIG[task.priority];
          const overdue = isTaskOverdue(task.dueDate, task.status);
          const isUpdating = updatingTaskId === task.id;

          return (
            <article
              key={task.id}
              className="group flex flex-col gap-3 px-4 py-3.5 transition hover:bg-slate-50/70 sm:px-5 lg:flex-row lg:items-center lg:justify-between lg:gap-4"
            >
              {/* Kiri: Status Pill, Judul & Deskripsi 1 Baris */}
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span
                  className={`mt-0.5 inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusInfo.badgeClass}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${statusInfo.dotClass}`}
                  />
                  {statusInfo.label}
                </span>

                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onViewDetail(task)}
                    className={`block max-w-full truncate text-left text-sm font-semibold text-slate-900 transition hover:text-blue-600 ${
                      task.status === "DONE" ? "line-through opacity-60" : ""
                    }`}
                  >
                    {task.title}
                  </button>

                  {task.description && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                      {task.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Kanan: Metadata (Kategori, Prioritas, Due Date) & Tombol Aksi */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pl-0 sm:justify-end lg:shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                  {task.category && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                      <Tag
                        className="h-3 w-3 text-slate-400"
                        strokeWidth={1.75}
                      />
                      {task.category.name}
                    </span>
                  )}

                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${priorityInfo.badgeClass}`}
                  >
                    {priorityInfo.label}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium tabular-nums ${
                      overdue ? "text-rose-600" : "text-slate-500"
                    }`}
                  >
                    <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {formatDueDate(task.dueDate)}
                    {overdue && " · Terlewat"}
                  </span>
                </div>

                <div className="flex items-center gap-1 border-l border-slate-100 pl-2">
                  <div className="relative mr-1">
                    <select
                      value={task.status}
                      disabled={isUpdating}
                      onChange={(e) =>
                        handleStatusSelect(task, e.target.value as TaskStatus)
                      }
                      aria-label={`Ubah status untuk ${task.title}`}
                      className="rounded-lg border border-slate-200 bg-white py-1 pl-2.5 pr-6 text-xs font-medium text-slate-700 transition hover:border-slate-300 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:opacity-60"
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="DONE">Done</option>
                    </select>
                    {isUpdating && (
                      <Loader2
                        className="pointer-events-none absolute right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 animate-spin text-blue-600"
                        strokeWidth={1.75}
                      />
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onViewDetail(task)}
                    title="Lihat detail & riwayat"
                    aria-label={`Detail tugas ${task.title}`}
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                  >
                    <Eye className="h-4 w-4" strokeWidth={1.75} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onEdit(task)}
                    title="Edit tugas"
                    aria-label={`Edit tugas ${task.title}`}
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                  >
                    <Pencil className="h-4 w-4" strokeWidth={1.75} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(task)}
                    title="Hapus tugas"
                    aria-label={`Hapus tugas ${task.title}`}
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

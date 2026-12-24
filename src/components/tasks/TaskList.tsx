"use client";

import React, { useState } from "react";
import {
  Calendar,
  Eye,
  Loader2,
  Pencil,
  Tag,
  Trash2,
} from "lucide-react";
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
  onViewDetail?: (task: Task) => void;
  onDelete?: (task: Task) => void;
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
    <div className="space-y-3">
      {tasks.map((task) => {
        const statusInfo = STATUS_CONFIG[task.status];
        const priorityInfo = PRIORITY_CONFIG[task.priority];
        const overdue = isTaskOverdue(task.dueDate, task.status);
        const isUpdating = updatingTaskId === task.id;

        return (
          <article
            key={task.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-indigo-200 hover:shadow-sm sm:p-5"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              {/* Konten Utama Tugas */}
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusInfo.badgeClass}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${statusInfo.dotClass}`}
                    />
                    {statusInfo.label}
                  </span>

                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${priorityInfo.badgeClass}`}
                  >
                    Prioritas {priorityInfo.label}
                  </span>

                  {task.category && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      <Tag className="h-3 w-3 text-slate-500" />
                      {task.category.name}
                    </span>
                  )}
                </div>

                <h3
                  className={`text-base font-semibold text-slate-900 ${
                    task.status === "DONE" ? "line-through opacity-70" : ""
                  }`}
                >
                  {task.title}
                </h3>

                {task.description && (
                  <p className="line-clamp-2 text-sm text-slate-600">
                    {task.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs">
                  <span
                    className={`inline-flex items-center gap-1.5 font-medium ${
                      overdue ? "text-rose-600" : "text-slate-500"
                    }`}
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDueDate(task.dueDate)}
                    {overdue && " (Terlewat)"}
                  </span>
                </div>
              </div>

              {/* Aksi Cepat & Kontrol */}
              <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 lg:shrink-0 lg:border-t-0 lg:pt-0">
                <div className="relative">
                  <select
                    value={task.status}
                    disabled={isUpdating}
                    onChange={(e) =>
                      handleStatusSelect(task, e.target.value as TaskStatus)
                    }
                    aria-label={`Ubah status untuk ${task.title}`}
                    className="rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-3 pr-8 text-xs font-medium text-slate-700 outline-none transition hover:border-indigo-300 focus:border-indigo-500 disabled:opacity-60"
                  >
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="DONE">Done</option>
                  </select>
                  {isUpdating && (
                    <Loader2 className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 animate-spin text-indigo-600" />
                  )}
                </div>

                {onViewDetail && (
                  <button
                    type="button"
                    onClick={() => onViewDetail(task)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Detail
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onEdit(task)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>

                {onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(task)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:border-rose-200 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

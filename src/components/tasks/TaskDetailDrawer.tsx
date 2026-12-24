"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Clock,
  History,
  Loader2,
  Pencil,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { taskApi } from "@/services/task.service";
import { ApiClientError } from "@/services/api-client";
import {
  formatDateTime,
  formatDueDate,
  isTaskOverdue,
  PRIORITY_CONFIG,
  STATUS_CONFIG,
} from "@/components/tasks/task-helpers";
import { Task, TaskStatus } from "@/types/api";

interface TaskDetailDrawerProps {
  taskId: string | null;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onQuickStatusChange: (task: Task, nextStatus: TaskStatus) => Promise<void>;
}

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "DONE", label: "Done" },
];

export function TaskDetailDrawer({
  taskId,
  onClose,
  onEdit,
  onDelete,
  onQuickStatusChange,
}: TaskDetailDrawerProps) {
  if (!taskId) return null;

  return (
    <TaskDetailDrawerContent
      key={taskId}
      taskId={taskId}
      onClose={onClose}
      onEdit={onEdit}
      onDelete={onDelete}
      onQuickStatusChange={onQuickStatusChange}
    />
  );
}

function TaskDetailDrawerContent({
  taskId,
  onClose,
  onEdit,
  onDelete,
  onQuickStatusChange,
}: {
  taskId: string;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onQuickStatusChange: (task: Task, nextStatus: TaskStatus) => Promise<void>;
}) {
  const [task, setTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    let active = true;
    taskApi
      .detail(taskId)
      .then((res) => {
        if (active) {
          setTask(res.data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Gagal memuat detail tugas"
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [taskId]);

  async function handleStatusClick(nextStatus: TaskStatus) {
    if (!task || task.status === nextStatus || isUpdatingStatus) return;

    setIsUpdatingStatus(true);
    try {
      await onQuickStatusChange(task, nextStatus);
      const updated = await taskApi.detail(task.id);
      setTask(updated.data);
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={onClose}
      />

      {/* Panel Slide-Over */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
            <h2 className="text-sm font-semibold text-slate-900">
              Detail Tugas &amp; Aktivitas
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Tutup panel detail"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {isLoading && (
            <div className="space-y-4">
              <div className="h-6 w-3/4 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
              <div className="h-20 w-full animate-pulse rounded-lg bg-slate-100" />
              <div className="h-32 w-full animate-pulse rounded-lg bg-slate-100" />
            </div>
          )}

          {!isLoading && error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4 text-center">
              <AlertCircle
                className="mx-auto h-6 w-6 text-rose-600"
                strokeWidth={1.75}
              />
              <p className="mt-2 text-sm font-medium text-slate-900">{error}</p>
            </div>
          )}

          {!isLoading && !error && task && (
            <div className="space-y-6">
              {/* Judul & Badge */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_CONFIG[task.status].badgeClass}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${STATUS_CONFIG[task.status].dotClass}`}
                    />
                    {STATUS_CONFIG[task.status].label}
                  </span>

                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${PRIORITY_CONFIG[task.priority].badgeClass}`}
                  >
                    Prioritas {PRIORITY_CONFIG[task.priority].label}
                  </span>

                  {task.category && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      <Tag
                        className="h-3 w-3 text-slate-400"
                        strokeWidth={1.75}
                      />
                      {task.category.name}
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-semibold leading-snug text-slate-900">
                  {task.title}
                </h3>

                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {task.description || "Tidak ada deskripsi tambahan."}
                </p>
              </div>

              {/* Metadata */}
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs">
                <div>
                  <p className="text-slate-500">Tenggat Waktu</p>
                  <p
                    className={`mt-1 inline-flex items-center gap-1.5 font-medium tabular-nums ${
                      isTaskOverdue(task.dueDate, task.status)
                        ? "text-rose-600"
                        : "text-slate-900"
                    }`}
                  >
                    <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {formatDueDate(task.dueDate)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Dibuat Pada</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 font-medium tabular-nums text-slate-900">
                    <Clock className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.75} />
                    {formatDateTime(task.createdAt)}
                  </p>
                </div>
              </div>

              {/* Tombol Ubah Status Cepat */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Ubah Status Cepat
                  </p>
                  {isUpdatingStatus && (
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin text-blue-600"
                      strokeWidth={1.75}
                    />
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {STATUS_OPTIONS.map((opt) => {
                    const active = task.status === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={isUpdatingStatus}
                        onClick={() => handleStatusClick(opt.value)}
                        className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition ${
                          active
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        } disabled:opacity-60`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Activity Log Timeline */}
              <div className="space-y-3 border-t border-slate-100 pt-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Riwayat Aktivitas
                  </p>
                  <span className="text-xs tabular-nums text-slate-400">
                    {task.logs?.length ?? 0} entri
                  </span>
                </div>

                {!task.logs || task.logs.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Belum ada catatan aktivitas.
                  </p>
                ) : (
                  <ol className="relative ml-2 space-y-4 border-l border-slate-200 pl-5">
                    {task.logs.map((log) => {
                      const isCreated = log.action === "CREATED";
                      const dotColor = isCreated
                        ? "bg-blue-600"
                        : log.toStatus === "DONE"
                          ? "bg-emerald-500"
                          : "bg-slate-400";

                      return (
                        <li key={log.id} className="relative">
                          <span
                            className={`absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${dotColor}`}
                          />
                          <div className="flex flex-col gap-1">
                            <p className="text-xs font-medium text-slate-900">
                              {isCreated ? "Tugas dibuat" : "Status diperbarui"}
                            </p>

                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                              {log.fromStatus && (
                                <>
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_CONFIG[log.fromStatus].badgeClass}`}
                                  >
                                    {STATUS_CONFIG[log.fromStatus].label}
                                  </span>
                                  <span className="text-slate-400">→</span>
                                </>
                              )}
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_CONFIG[log.toStatus].badgeClass}`}
                              >
                                {STATUS_CONFIG[log.toStatus].label}
                              </span>
                            </div>

                            <time className="text-[11px] tabular-nums text-slate-400">
                              {formatDateTime(log.createdAt)}
                            </time>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {task && (
          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/70 px-5 py-3.5">
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:border-rose-200 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              Hapus
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(task);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
              Edit Tugas
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

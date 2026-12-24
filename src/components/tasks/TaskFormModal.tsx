"use client";

import React, { useState } from "react";
import { Loader2, X } from "lucide-react";
import { ApiClientError } from "@/services/api-client";
import { CreateTaskPayload } from "@/services/task.service";
import { toDateInputValue } from "@/components/tasks/task-helpers";
import { Category, Task, TaskPriority, TaskStatus } from "@/types/api";

interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  categories: Category[];
  onClose: () => void;
  onSubmit: (payload: CreateTaskPayload) => Promise<void>;
}

export function TaskFormModal({
  isOpen,
  editingTask,
  categories,
  onClose,
  onSubmit,
}: TaskFormModalProps) {
  if (!isOpen) return null;

  return (
    <TaskFormModalContent
      key={editingTask?.id ?? "new"}
      editingTask={editingTask}
      categories={categories}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}

function TaskFormModalContent({
  editingTask,
  categories,
  onClose,
  onSubmit,
}: Omit<TaskFormModalProps, "isOpen">) {
  const [title, setTitle] = useState(editingTask?.title ?? "");
  const [description, setDescription] = useState(editingTask?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(editingTask?.status ?? "TODO");
  const [priority, setPriority] = useState<TaskPriority>(
    editingTask?.priority ?? "MEDIUM"
  );
  const [dueDate, setDueDate] = useState(
    editingTask ? toDateInputValue(editingTask.dueDate) : ""
  );
  const [categoryId, setCategoryId] = useState(editingTask?.categoryId ?? "");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validateClient(): Record<string, string> {
    const errors: Record<string, string> = {};
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      errors.title = "Judul tugas wajib diisi";
    } else if (trimmedTitle.length < 3) {
      errors.title = "Judul tugas minimal 3 karakter";
    } else if (trimmedTitle.length > 150) {
      errors.title = "Judul tugas maksimal 150 karakter";
    }

    if (description.trim().length > 2000) {
      errors.description = "Deskripsi maksimal 2000 karakter";
    }

    if (dueDate && Number.isNaN(Date.parse(dueDate))) {
      errors.dueDate = "Format tanggal tenggat tidak valid";
    }

    return errors;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setGeneralError("");

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    const payload: CreateTaskPayload = {
      title: title.trim(),
      description: description.trim() === "" ? null : description.trim(),
      status,
      priority,
      dueDate: dueDate === "" ? null : dueDate,
      categoryId: categoryId === "" ? null : categoryId,
    };

    setIsSubmitting(true);
    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        }
        setGeneralError(err.message);
      } else {
        setGeneralError("Gagal menyimpan tugas. Silakan coba lagi.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="my-8 w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {editingTask ? "Edit Tugas" : "Tambah Tugas Baru"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {editingTask
                ? "Perubahan status akan otomatis dicatat ke riwayat aktivitas."
                : "Isi detail tugas yang ingin Anda kerjakan."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Tutup modal"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {generalError && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {generalError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Judul */}
          <div>
            <label
              htmlFor="taskTitle"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Judul Tugas <span className="text-rose-600">*</span>
            </label>
            <input
              id="taskTitle"
              type="text"
              autoFocus
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (fieldErrors.title) {
                  setFieldErrors((prev) => ({ ...prev, title: "" }));
                }
              }}
              placeholder="Contoh: Selesaikan integrasi filter server-side"
              className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
                fieldErrors.title
                  ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-slate-200 focus:border-blue-600 focus:ring-blue-600/20"
              }`}
            />
            {fieldErrors.title && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.title}</p>
            )}
          </div>

          {/* Deskripsi */}
          <div>
            <label
              htmlFor="taskDescription"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Deskripsi{" "}
              <span className="text-xs font-normal text-slate-400">
                (opsional)
              </span>
            </label>
            <textarea
              id="taskDescription"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (fieldErrors.description) {
                  setFieldErrors((prev) => ({ ...prev, description: "" }));
                }
              }}
              placeholder="Tambahkan catatan atau rincian pekerjaan..."
              className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
                fieldErrors.description
                  ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-slate-200 focus:border-blue-600 focus:ring-blue-600/20"
              }`}
            />
            {fieldErrors.description && (
              <p className="mt-1 text-xs text-rose-600">
                {fieldErrors.description}
              </p>
            )}
          </div>

          {/* Status & Prioritas */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="taskStatus"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Status
              </label>
              <select
                id="taskStatus"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 transition focus:outline-none focus:ring-2 ${
                  fieldErrors.status
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                    : "border-slate-200 focus:border-blue-600 focus:ring-blue-600/20"
                }`}
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
              {fieldErrors.status && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.status}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="taskPriority"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Prioritas
              </label>
              <select
                id="taskPriority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 transition focus:outline-none focus:ring-2 ${
                  fieldErrors.priority
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                    : "border-slate-200 focus:border-blue-600 focus:ring-blue-600/20"
                }`}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
              {fieldErrors.priority && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.priority}
                </p>
              )}
            </div>
          </div>

          {/* Tenggat & Kategori */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="taskDueDate"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Tenggat Waktu{" "}
                <span className="text-xs font-normal text-slate-400">
                  (opsional)
                </span>
              </label>
              <input
                id="taskDueDate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 transition focus:outline-none focus:ring-2 ${
                  fieldErrors.dueDate
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                    : "border-slate-200 focus:border-blue-600 focus:ring-blue-600/20"
                }`}
              />
              {fieldErrors.dueDate && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.dueDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="taskCategory"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Kategori{" "}
                <span className="text-xs font-normal text-slate-400">
                  (opsional)
                </span>
              </label>
              <select
                id="taskCategory"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 transition focus:outline-none focus:ring-2 ${
                  fieldErrors.categoryId
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                    : "border-slate-200 focus:border-blue-600 focus:ring-blue-600/20"
                }`}
              >
                <option value="">Tanpa Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {fieldErrors.categoryId && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.categoryId}
                </p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:opacity-60"
            >
              {isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              )}
              {editingTask ? "Simpan Perubahan" : "Buat Tugas"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

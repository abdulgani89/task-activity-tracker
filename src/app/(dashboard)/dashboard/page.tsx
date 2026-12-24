"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ListTodo,
  Plus,
  RefreshCw,
  SearchX,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useCategories } from "@/hooks/useCategories";
import { useTasks } from "@/hooks/useTasks";
import { TaskFilterBar } from "@/components/tasks/TaskFilterBar";
import { TaskList } from "@/components/tasks/TaskList";
import { TaskPagination } from "@/components/tasks/TaskPagination";
import { TaskFormModal } from "@/components/tasks/TaskFormModal";
import { TaskDetailDrawer } from "@/components/tasks/TaskDetailDrawer";
import { ApiClientError } from "@/services/api-client";
import { CreateTaskPayload } from "@/services/task.service";
import { Task, TaskStatus } from "@/types/api";

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { categories } = useCategories();

  const {
    tasks,
    meta,
    filters,
    searchInput,
    isLoading,
    error,
    hasActiveFilters,
    setSearchInput,
    setStatusFilter,
    setPriorityFilter,
    setCategoryFilter,
    setSort,
    setPage,
    setLimit,
    resetFilters,
    refetch,
    createTask,
    updateTask,
    deleteTask,
  } = useTasks();

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const activeViewTitle = useMemo(() => {
    if (filters.categoryId === "uncategorized") return "Tanpa Kategori";
    if (filters.categoryId) {
      const matched = categories.find((cat) => cat.id === filters.categoryId);
      if (matched) return matched.name;
    }
    return "Semua Tugas";
  }, [categories, filters.categoryId]);

  function openCreateModal() {
    setEditingTask(null);
    setIsFormModalOpen(true);
  }

  function openEditModal(task: Task) {
    setEditingTask(task);
    setIsFormModalOpen(true);
  }

  async function handleSaveTask(payload: CreateTaskPayload) {
    if (editingTask) {
      await updateTask(editingTask.id, payload);
      showToast("Tugas berhasil diperbarui", "success");
    } else {
      await createTask(payload);
      showToast("Tugas baru berhasil ditambahkan", "success");
    }
  }

  async function handleQuickStatusChange(task: Task, nextStatus: TaskStatus) {
    try {
      await updateTask(task.id, { status: nextStatus });
      showToast("Status tugas berhasil diperbarui", "success");
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Gagal memperbarui status tugas";
      showToast(message, "error");
    }
  }

  async function handleConfirmDeleteTask() {
    if (!deletingTask) return;

    setIsDeleting(true);
    try {
      await deleteTask(deletingTask.id);
      if (detailTaskId === deletingTask.id) {
        setDetailTaskId(null);
      }
      showToast(`Tugas "${deletingTask.title}" berhasil dihapus`, "success");
      setDeletingTask(null);
    } catch (err) {
      const message =
        err instanceof ApiClientError ? err.message : "Gagal menghapus tugas";
      showToast(message, "error");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header Dashboard */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            {activeViewTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Halo{user?.name ? `, ${user.name}` : ""}! Pantau progres tugas dan
            tenggat waktu Anda dengan presisi.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          Tugas Baru
        </button>
      </div>

      {/* Bar Pencarian, Filter & Sorting */}
      <TaskFilterBar
        searchInput={searchInput}
        status={filters.status}
        priority={filters.priority}
        categoryId={filters.categoryId}
        sortBy={filters.sortBy}
        order={filters.order}
        categories={categories}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={setSearchInput}
        onStatusChange={setStatusFilter}
        onPriorityChange={setPriorityFilter}
        onCategoryChange={setCategoryFilter}
        onSortChange={setSort}
        onResetFilters={resetFilters}
      />

      {/* Loading State: 5 Skeleton Baris Compact List */}
      {isLoading && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="divide-y divide-slate-100">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-3 px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex flex-1 items-start gap-3">
                  <div className="h-5 w-20 animate-pulse rounded-full bg-slate-100" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-5 w-16 animate-pulse rounded-full bg-slate-100" />
                  <div className="h-5 w-24 animate-pulse rounded bg-slate-100" />
                  <div className="h-7 w-24 animate-pulse rounded-lg bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div className="rounded-xl border border-rose-200 bg-white p-6 text-center shadow-xs">
          <AlertCircle
            className="mx-auto h-7 w-7 text-rose-600"
            strokeWidth={1.75}
          />
          <p className="mt-2 text-sm font-medium text-slate-900">{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
            Coba Lagi
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && tasks.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center shadow-xs">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            {hasActiveFilters ? (
              <SearchX className="h-5 w-5" strokeWidth={1.75} />
            ) : (
              <ListTodo className="h-5 w-5" strokeWidth={1.75} />
            )}
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            {hasActiveFilters
              ? "Tidak ada tugas yang cocok"
              : "Belum ada tugas"}
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            {hasActiveFilters
              ? "Tidak ditemukan tugas yang sesuai dengan kata kunci atau filter Anda."
              : "Tambahkan tugas pertama Anda untuk mulai melacak progres dan aktivitas."}
          </p>
          <div className="mt-5">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Reset Filter
              </button>
            ) : (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <Plus className="h-4 w-4" strokeWidth={1.75} />
                Buat Tugas Pertama
              </button>
            )}
          </div>
        </div>
      )}

      {/* Daftar Tugas & Pagination */}
      {!isLoading && !error && tasks.length > 0 && (
        <>
          <TaskList
            tasks={tasks}
            onEdit={openEditModal}
            onQuickStatusChange={handleQuickStatusChange}
            onViewDetail={(task) => setDetailTaskId(task.id)}
            onDelete={(task) => setDeletingTask(task)}
          />
          <TaskPagination
            meta={meta}
            onPageChange={setPage}
            onLimitChange={setLimit}
          />
        </>
      )}

      {/* Slide-Over Detail Tugas & Timeline Activity Log */}
      <TaskDetailDrawer
        taskId={detailTaskId}
        onClose={() => setDetailTaskId(null)}
        onEdit={openEditModal}
        onDelete={(task) => setDeletingTask(task)}
        onQuickStatusChange={handleQuickStatusChange}
      />

      {/* Modal Tambah / Edit Tugas */}
      <TaskFormModal
        isOpen={isFormModalOpen}
        editingTask={editingTask}
        categories={categories}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={handleSaveTask}
      />

      {/* Dialog Konfirmasi Hapus Tugas */}
      <ConfirmDialog
        isOpen={Boolean(deletingTask)}
        title={`Hapus tugas "${deletingTask?.title || ""}"?`}
        description={`Tugas "${deletingTask?.title || ""}" beserta seluruh riwayat aktivitasnya akan dihapus secara permanen dan tidak dapat dikembalikan.`}
        confirmLabel="Ya, Hapus Tugas"
        isLoading={isDeleting}
        onCancel={() => setDeletingTask(null)}
        onConfirm={handleConfirmDeleteTask}
      />
    </div>
  );
}

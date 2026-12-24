"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ListTodo,
  Loader2,
  Plus,
  RefreshCw,
  SearchX,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { useCategories } from "@/hooks/useCategories";
import { useTasks } from "@/hooks/useTasks";
import { TaskFilterBar } from "@/components/tasks/TaskFilterBar";
import { TaskList } from "@/components/tasks/TaskList";
import { TaskPagination } from "@/components/tasks/TaskPagination";
import { TaskFormModal } from "@/components/tasks/TaskFormModal";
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
  } = useTasks();

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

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

  return (
    <div className="space-y-6">
      {/* Header Dashboard */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Daftar Tugas
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Halo{user?.name ? `, ${user.name}` : ""}! Kelola progres tugas dan
            tenggat waktu Anda di sini.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Tambah Tugas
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

      {/* Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
          <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
          <p className="mt-3 text-sm text-slate-500">Memuat daftar tugas...</p>
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-rose-600" />
          <p className="mt-2 text-sm font-semibold text-rose-900">{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-medium text-rose-700 shadow-xs ring-1 ring-rose-200 hover:bg-rose-50"
          >
            <RefreshCw className="h-4 w-4" />
            Coba Lagi
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && tasks.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            {hasActiveFilters ? (
              <SearchX className="h-6 w-6" />
            ) : (
              <ListTodo className="h-6 w-6" />
            )}
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            {hasActiveFilters
              ? "Tidak ada tugas yang cocok"
              : "Belum ada tugas"}
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            {hasActiveFilters
              ? "Coba ubah kata kunci pencarian atau reset filter untuk melihat tugas lainnya."
              : "Tambahkan tugas pertama Anda untuk mulai melacak progres dan aktivitas."}
          </p>
          <div className="mt-5">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Reset Filter
              </button>
            ) : (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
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
          />
          <TaskPagination
            meta={meta}
            onPageChange={setPage}
            onLimitChange={setLimit}
          />
        </>
      )}

      {/* Modal Tambah / Edit Tugas */}
      <TaskFormModal
        isOpen={isFormModalOpen}
        editingTask={editingTask}
        categories={categories}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={handleSaveTask}
      />
    </div>
  );
}

"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  FolderKanban,
  Pencil,
  Plus,
  RefreshCw,
  Tag,
  Trash2,
} from "lucide-react";
import { useCategories } from "@/hooks/useCategories";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CategoryFormModal } from "@/components/categories/CategoryFormModal";
import { ApiClientError } from "@/services/api-client";
import { Category } from "@/types/api";

export default function CategoriesPage() {
  const {
    categories,
    isLoading,
    error,
    refetch,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useCategories();
  const { showToast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  function openCreateModal() {
    setEditingCategory(null);
    setIsModalOpen(true);
  }

  function openEditModal(category: Category) {
    setEditingCategory(category);
    setIsModalOpen(true);
  }

  async function handleSaveCategory(name: string) {
    if (editingCategory) {
      await updateCategory(editingCategory.id, name);
      showToast("Kategori berhasil diperbarui", "success");
    } else {
      await createCategory(name);
      showToast("Kategori berhasil ditambahkan", "success");
    }
  }

  async function handleConfirmDelete() {
    if (!deletingCategory) return;

    setIsDeleting(true);
    try {
      await deleteCategory(deletingCategory.id);
      showToast(`Kategori "${deletingCategory.name}" berhasil dihapus`, "success");
      setDeletingCategory(null);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Gagal menghapus kategori";
      showToast(message, "error");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Manajemen Kategori
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelompokkan tugas Anda menggunakan label kustom agar lebih
            terstruktur.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          Tambah Kategori
        </button>
      </div>

      {/* Loading State (Skeleton) */}
      {isLoading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
                <div className="h-6 w-16 animate-pulse rounded-full bg-slate-100" />
              </div>
              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                <div className="h-7 w-16 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-7 w-16 animate-pulse rounded-lg bg-slate-100" />
              </div>
            </div>
          ))}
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
      {!isLoading && !error && categories.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center shadow-xs">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <FolderKanban className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            Belum ada kategori
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            Buat kategori pertama Anda seperti &ldquo;Kuliah&rdquo;,
            &ldquo;Proyek&rdquo;, atau &ldquo;Organisasi&rdquo; untuk mulai
            mengelompokkan tugas.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            Buat Kategori Pertama
          </button>
        </div>
      )}

      {/* Grid Kategori */}
      {!isLoading && !error && categories.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const taskCount = category._count?.tasks ?? 0;

            return (
              <div
                key={category.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-600/20">
                      <Tag className="h-4 w-4" strokeWidth={1.75} />
                    </div>
                    <h3 className="truncate text-sm font-semibold text-slate-900">
                      {category.name}
                    </h3>
                  </div>

                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium tabular-nums text-slate-600 ring-1 ring-inset ring-slate-200">
                    {taskCount} tugas
                  </span>
                </div>

                <div className="mt-5 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => openEditModal(category)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                  >
                    <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingCategory(category)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Form Tambah / Edit */}
      <CategoryFormModal
        isOpen={isModalOpen}
        editingCategory={editingCategory}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveCategory}
      />

      {/* Dialog Konfirmasi Hapus */}
      <ConfirmDialog
        isOpen={Boolean(deletingCategory)}
        title={`Hapus kategori "${deletingCategory?.name || ""}"?`}
        description="Kategori ini akan dihapus secara permanen. Tugas yang sebelumnya berada di kategori ini tidak akan ikut terhapus dan akan menjadi tanpa kategori."
        confirmLabel="Ya, Hapus"
        isLoading={isDeleting}
        onCancel={() => setDeletingCategory(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CheckSquare,
  FolderKanban,
  Inbox,
  ListTodo,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useDashboardWorkspace } from "@/components/providers/DashboardWorkspaceProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CategoryFormModal } from "@/components/categories/CategoryFormModal";
import { ApiClientError } from "@/services/api-client";
import { Category } from "@/types/api";

const CATEGORY_DOT_COLORS = [
  "bg-blue-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-violet-500",
  "bg-rose-500",
  "bg-cyan-500",
];

function getCategoryDotColor(index: number) {
  return CATEGORY_DOT_COLORS[index % CATEGORY_DOT_COLORS.length];
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const { showToast } = useToast();
  const {
    categories,
    categoriesLoading,
    filters,
    setCategoryFilter,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useDashboardWorkspace();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  const isDashboard = pathname === "/dashboard";
  const isAllTasksActive = isDashboard && filters.categoryId === "";
  const isUncategorizedActive =
    isDashboard && filters.categoryId === "uncategorized";

  function handleSelectCategoryFilter(categoryId: string) {
    setCategoryFilter(categoryId);
    setMobileMenuOpen(false);
    if (pathname !== "/dashboard") {
      router.push("/dashboard");
    }
  }

  function openCreateCategoryModal() {
    setEditingCategory(null);
    setIsCatModalOpen(true);
  }

  function openEditCategoryModal(category: Category) {
    setEditingCategory(category);
    setIsCatModalOpen(true);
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

  async function handleConfirmDeleteCategory() {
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

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Brand Header */}
      <div className="flex h-15 shrink-0 items-center gap-2.5 border-b border-slate-200 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
          <CheckSquare className="h-4 w-4" strokeWidth={1.75} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold tracking-tight text-slate-900">
            TaskTracker
          </p>
          <p className="text-[11px] text-slate-500">Precision Workspace</p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          <p className="px-2.5 pb-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Tugas
          </p>

          <button
            type="button"
            onClick={() => handleSelectCategoryFilter("")}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium transition ${
              isAllTasksActive
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
            }`}
          >
            <ListTodo className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="flex-1 truncate">Semua Tugas</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectCategoryFilter("uncategorized")}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium transition ${
              isUncategorizedActive
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
            }`}
          >
            <Inbox className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="flex-1 truncate">Tanpa Kategori</span>
          </button>
        </div>

        {/* Custom Categories Section */}
        <div className="space-y-1">
          <div className="flex items-center justify-between px-2.5 pb-1">
            <Link
              href="/categories"
              onClick={() => setMobileMenuOpen(false)}
              className={`inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider transition ${
                pathname === "/categories"
                  ? "text-blue-600"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <FolderKanban className="h-3.5 w-3.5" strokeWidth={1.75} />
              Kategori
            </Link>

            <button
              type="button"
              onClick={openCreateCategoryModal}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-blue-600 transition hover:bg-blue-50"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
              Kategori
            </button>
          </div>

          {categoriesLoading ? (
            <div className="space-y-1.5 px-2.5 py-1">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-7 animate-pulse rounded-lg bg-slate-100"
                />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <p className="px-2.5 py-2 text-xs text-slate-400">
              Belum ada kategori.
            </p>
          ) : (
            <ul className="space-y-0.5">
              {categories.map((cat, idx) => {
                const isActive = isDashboard && filters.categoryId === cat.id;
                const taskCount = cat._count?.tasks ?? 0;

                return (
                  <li key={cat.id} className="group flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleSelectCategoryFilter(cat.id)}
                      className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-sm transition ${
                        isActive
                          ? "bg-blue-50 font-medium text-blue-700"
                          : "font-normal text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${getCategoryDotColor(idx)}`}
                      />
                      <span className="flex-1 truncate">{cat.name}</span>
                      <span className="tabular-nums text-xs text-slate-400">
                        {taskCount}
                      </span>
                    </button>

                    <div className="flex shrink-0 items-center opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                      <button
                        type="button"
                        onClick={() => openEditCategoryModal(cat)}
                        className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        aria-label={`Edit kategori ${cat.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingCategory(cat)}
                        className="rounded-md p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Hapus kategori ${cat.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="pt-1">
            <Link
              href="/categories"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                pathname === "/categories"
                  ? "bg-slate-100 text-slate-900"
                  : "text-slate-500 hover:bg-slate-100/80 hover:text-slate-700"
              }`}
            >
              <FolderKanban className="h-3.5 w-3.5" strokeWidth={1.75} />
              Kelola Semua Kategori
            </Link>
          </div>
        </div>
      </div>

      {/* User Footer & Logout */}
      <div className="shrink-0 border-t border-slate-200 p-3">
        <div className="mb-2.5 flex items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/20">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            {isLoading ? (
              <div className="space-y-1.5">
                <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
                <div className="h-2.5 w-32 animate-pulse rounded bg-slate-200" />
              </div>
            ) : (
              <>
                <p className="truncate text-sm font-medium text-slate-900">
                  {user?.name || "Pengguna"}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {user?.email || ""}
                </p>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.75} />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Sidebar Desktop */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:fixed lg:inset-y-0 lg:flex lg:flex-col">
        {sidebarContent}
      </aside>

      {/* Drawer Mobile */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 flex h-full w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-lg">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-3 top-3.5 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              aria-label="Tutup menu"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Konten Utama */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100"
            aria-label="Buka menu navigasi"
          >
            <Menu className="h-5 w-5" strokeWidth={1.75} />
          </button>
          <span className="text-sm font-semibold text-slate-900">
            TaskTracker
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/20">
            {initials}
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      {/* Modal Tambah / Edit Kategori dari Sidebar */}
      <CategoryFormModal
        isOpen={isCatModalOpen}
        editingCategory={editingCategory}
        onClose={() => setIsCatModalOpen(false)}
        onSubmit={handleSaveCategory}
      />

      {/* Dialog Konfirmasi Hapus Kategori dari Sidebar */}
      <ConfirmDialog
        isOpen={Boolean(deletingCategory)}
        title={`Hapus kategori "${deletingCategory?.name || ""}"?`}
        description="Kategori ini akan dihapus secara permanen. Tugas yang sebelumnya berada di kategori ini tidak akan terhapus dan otomatis menjadi tanpa kategori."
        confirmLabel="Ya, Hapus"
        isLoading={isDeleting}
        onCancel={() => setDeletingCategory(null)}
        onConfirm={handleConfirmDeleteCategory}
      />
    </div>
  );
}

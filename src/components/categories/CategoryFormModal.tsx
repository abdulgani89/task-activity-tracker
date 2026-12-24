"use client";

import React, { useState } from "react";
import { Loader2, X } from "lucide-react";
import { ApiClientError } from "@/services/api-client";
import { Category } from "@/types/api";

interface CategoryFormModalProps {
  isOpen: boolean;
  editingCategory: Category | null;
  onClose: () => void;
  onSubmit: (name: string) => Promise<void>;
}

export function CategoryFormModal({
  isOpen,
  editingCategory,
  onClose,
  onSubmit,
}: CategoryFormModalProps) {
  if (!isOpen) return null;

  return (
    <CategoryFormModalContent
      key={editingCategory?.id ?? "new"}
      editingCategory={editingCategory}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}

function CategoryFormModalContent({
  editingCategory,
  onClose,
  onSubmit,
}: Omit<CategoryFormModalProps, "isOpen">) {
  const [name, setName] = useState(editingCategory?.name || "");
  const [fieldError, setFieldError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldError("");

    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setFieldError("Nama kategori minimal 2 karakter");
      return;
    }
    if (trimmed.length > 50) {
      setFieldError("Nama kategori maksimal 50 karakter");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(trimmed);
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setFieldError(err.fieldErrors?.name || err.message);
      } else {
        setFieldError("Gagal menyimpan kategori. Silakan coba lagi.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {editingCategory ? "Edit Kategori" : "Tambah Kategori Baru"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="categoryName"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Nama Kategori
            </label>
            <input
              id="categoryName"
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Kuliah, Proyek, Organisasi"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 ${
                fieldError
                  ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                  : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-100"
              }`}
            />
            {fieldError && (
              <p className="mt-1.5 text-xs text-rose-600">{fieldError}</p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingCategory ? "Simpan Perubahan" : "Tambah Kategori"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

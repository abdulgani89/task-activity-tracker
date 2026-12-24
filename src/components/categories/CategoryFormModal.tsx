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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            {editingCategory ? "Edit Kategori" : "Tambah Kategori Baru"}
          </h2>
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
              onChange={(e) => {
                setName(e.target.value);
                if (fieldError) setFieldError("");
              }}
              placeholder="Contoh: Kuliah, Proyek, Organisasi"
              className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
                fieldError
                  ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-slate-200 focus:border-blue-600 focus:ring-blue-600/20"
              }`}
            />
            {fieldError && (
              <p className="mt-1.5 text-xs text-rose-600">{fieldError}</p>
            )}
          </div>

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
              {editingCategory ? "Simpan Perubahan" : "Tambah Kategori"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

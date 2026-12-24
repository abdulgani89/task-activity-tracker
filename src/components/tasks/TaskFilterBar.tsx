"use client";

import React from "react";
import { ArrowUpDown, RotateCcw, Search, X } from "lucide-react";
import { TaskSortBy, TaskSortOrder } from "@/services/task.service";
import { Category, TaskPriority, TaskStatus } from "@/types/api";

interface TaskFilterBarProps {
  searchInput: string;
  status: TaskStatus | "";
  priority: TaskPriority | "";
  categoryId: string;
  sortBy: TaskSortBy;
  order: TaskSortOrder;
  categories: Category[];
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (status: TaskStatus | "") => void;
  onPriorityChange: (priority: TaskPriority | "") => void;
  onCategoryChange: (categoryId: string) => void;
  onSortChange: (sortBy: TaskSortBy, order: TaskSortOrder) => void;
  onResetFilters: () => void;
}

export function TaskFilterBar({
  searchInput,
  status,
  priority,
  categoryId,
  sortBy,
  order,
  categories,
  hasActiveFilters,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onCategoryChange,
  onSortChange,
  onResetFilters,
}: TaskFilterBarProps) {
  const sortValue = `${sortBy}:${order}`;

  function handleSortSelect(value: string) {
    const [nextSortBy, nextOrder] = value.split(":") as [
      TaskSortBy,
      TaskSortOrder,
    ];
    onSortChange(nextSortBy, nextOrder);
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        {/* Input Debounced Search */}
        <div className="relative md:col-span-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari judul tugas..."
            aria-label="Cari judul tugas"
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Hapus pencarian"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Filter Status */}
        <div className="md:col-span-2">
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value as TaskStatus | "")}
            aria-label="Filter status"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="">Semua Status</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
          </select>
        </div>

        {/* Filter Prioritas */}
        <div className="md:col-span-2">
          <select
            value={priority}
            onChange={(e) =>
              onPriorityChange(e.target.value as TaskPriority | "")
            }
            aria-label="Filter prioritas"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="">Semua Prioritas</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>

        {/* Filter Kategori */}
        <div className="md:col-span-2">
          <select
            value={categoryId}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Filter kategori"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="">Semua Kategori</option>
            <option value="uncategorized">Tanpa Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Sorting */}
        <div className="relative md:col-span-2">
          <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            value={sortValue}
            onChange={(e) => handleSortSelect(e.target.value)}
            aria-label="Urutkan tugas"
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="createdAt:desc">Terbaru Dibuat</option>
            <option value="dueDate:asc">Tenggat Terdekat</option>
            <option value="dueDate:desc">Tenggat Terjauh</option>
            <option value="priority:desc">Prioritas Tertinggi</option>
            <option value="priority:asc">Prioritas Terendah</option>
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-3 flex items-center justify-end border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-indigo-600 transition hover:bg-indigo-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Pencarian &amp; Filter
          </button>
        </div>
      )}
    </div>
  );
}

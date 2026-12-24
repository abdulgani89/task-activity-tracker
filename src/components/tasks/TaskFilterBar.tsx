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
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
        {/* Input Debounced Search */}
        <div className="relative md:col-span-4">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari judul tugas..."
            aria-label="Cari judul tugas"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              aria-label="Hapus pencarian"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          )}
        </div>

        {/* Filter Status */}
        <div className="md:col-span-2">
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value as TaskStatus | "")}
            aria-label="Filter status"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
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
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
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
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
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
          <ArrowUpDown
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            strokeWidth={1.75}
          />
          <select
            value={sortValue}
            onChange={(e) => handleSortSelect(e.target.value)}
            aria-label="Urutkan tugas"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-sm text-slate-700 transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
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
        <div className="mt-2.5 flex items-center justify-end border-t border-slate-100 pt-2.5">
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-blue-600 transition hover:bg-blue-50"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            Reset Pencarian &amp; Filter
          </button>
        </div>
      )}
    </div>
  );
}

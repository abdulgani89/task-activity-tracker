"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CreateTaskPayload,
  taskApi,
  TaskSortBy,
  TaskSortOrder,
  UpdateTaskPayload,
} from "@/services/task.service";
import { ApiClientError } from "@/services/api-client";
import { useDebounce } from "@/hooks/useDebounce";
import { PaginationMeta, Task, TaskPriority, TaskStatus } from "@/types/api";

export interface TaskFilterState {
  search: string;
  status: TaskStatus | "";
  priority: TaskPriority | "";
  categoryId: string;
  sortBy: TaskSortBy;
  order: TaskSortOrder;
  page: number;
  limit: number;
}

const DEFAULT_FILTERS: TaskFilterState = {
  search: "",
  status: "",
  priority: "",
  categoryId: "",
  sortBy: "createdAt",
  order: "desc",
  page: 1,
  limit: 10,
};

const DEFAULT_META: PaginationMeta = {
  page: 1,
  limit: 10,
  totalItems: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 400);

  const [filters, setFilters] = useState<TaskFilterState>(DEFAULT_FILTERS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const requestIdRef = useRef(0);

  // Sinkronkan hasil debounce ke query filters secara atomik (reset page ke 1)
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    setFilters((prev) => {
      if (prev.search === trimmed) return prev;
      return { ...prev, search: trimmed, page: 1 };
    });
  }, [debouncedSearch]);

  const fetchTasks = useCallback(async (currentFilters: TaskFilterState) => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);

    try {
      const response = await taskApi.list(currentFilters);
      if (requestId !== requestIdRef.current) return;

      setTasks(response.data);
      setMeta(
        response.meta ?? {
          ...DEFAULT_META,
          page: currentFilters.page,
          limit: currentFilters.limit,
          totalItems: response.data.length,
          totalPages: response.data.length > 0 ? 1 : 0,
        }
      );
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Gagal memuat daftar tugas";
      setError(message);
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchTasks(filters);
  }, [filters, fetchTasks]);

  const setStatusFilter = useCallback((status: TaskStatus | "") => {
    setFilters((prev) => ({ ...prev, status, page: 1 }));
  }, []);

  const setPriorityFilter = useCallback((priority: TaskPriority | "") => {
    setFilters((prev) => ({ ...prev, priority, page: 1 }));
  }, []);

  const setCategoryFilter = useCallback((categoryId: string) => {
    setFilters((prev) => ({ ...prev, categoryId, page: 1 }));
  }, []);

  const setSort = useCallback((sortBy: TaskSortBy, order: TaskSortOrder) => {
    setFilters((prev) => ({ ...prev, sortBy, order, page: 1 }));
  }, []);

  const setPage = useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page: Math.max(1, page) }));
  }, []);

  const setLimit = useCallback((limit: number) => {
    setFilters((prev) => ({ ...prev, limit, page: 1 }));
  }, []);

  const resetFilters = useCallback(() => {
    setSearchInput("");
    setFilters(DEFAULT_FILTERS);
  }, []);

  const refetch = useCallback(() => {
    return fetchTasks(filters);
  }, [fetchTasks, filters]);

  const createTask = useCallback(
    async (payload: CreateTaskPayload) => {
      const response = await taskApi.create(payload);
      await fetchTasks(filters);
      return response.data;
    },
    [fetchTasks, filters]
  );

  const updateTask = useCallback(
    async (id: string, payload: UpdateTaskPayload) => {
      const response = await taskApi.update(id, payload);
      await fetchTasks(filters);
      return response.data;
    },
    [fetchTasks, filters]
  );

  const deleteTask = useCallback(
    async (id: string) => {
      await taskApi.remove(id);
      const isLastItemOnPage = tasks.length === 1 && filters.page > 1;
      if (isLastItemOnPage) {
        setFilters((prev) => ({ ...prev, page: prev.page - 1 }));
      } else {
        await fetchTasks(filters);
      }
    },
    [fetchTasks, filters, tasks.length]
  );

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      filters.status ||
      filters.priority ||
      filters.categoryId
  );

  return {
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
  };
}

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

function buildFallbackMeta(
  currentFilters: TaskFilterState,
  count: number
): PaginationMeta {
  return {
    ...DEFAULT_META,
    page: currentFilters.page,
    limit: currentFilters.limit,
    totalItems: count,
    totalPages: count > 0 ? 1 : 0,
  };
}

function getTaskErrorMessage(err: unknown) {
  return err instanceof ApiClientError
    ? err.message
    : "Gagal memuat daftar tugas";
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [searchInput, setSearchInput] = useState("");

  const [filters, setFilters] = useState<TaskFilterState>(DEFAULT_FILTERS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const requestIdRef = useRef(0);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const committedSearchRef = useRef("");

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  const fetchTasks = useCallback(async (currentFilters: TaskFilterState) => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);

    try {
      const response = await taskApi.list(currentFilters);
      if (requestId !== requestIdRef.current) return;

      setTasks(response.data);
      setMeta(
        response.meta ?? buildFallbackMeta(currentFilters, response.data.length)
      );
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(getTaskErrorMessage(err));
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const requestId = ++requestIdRef.current;

    taskApi
      .list(filters)
      .then((response) => {
        if (requestId !== requestIdRef.current) return;
        setTasks(response.data);
        setMeta(
          response.meta ?? buildFallbackMeta(filters, response.data.length)
        );
        setError(null);
      })
      .catch((err) => {
        if (requestId !== requestIdRef.current) return;
        setError(getTaskErrorMessage(err));
      })
      .finally(() => {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
        }
      });
  }, [filters]);

  const updateFilters = useCallback(
    (updater: (prev: TaskFilterState) => TaskFilterState) => {
      setIsLoading(true);
      setError(null);
      setFilters(updater);
    },
    []
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchInput(value);
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }

      const trimmed = value.trim();
      searchTimerRef.current = setTimeout(() => {
        if (committedSearchRef.current === trimmed) return;
        committedSearchRef.current = trimmed;
        updateFilters((prev) => ({ ...prev, search: trimmed, page: 1 }));
      }, 400);
    },
    [updateFilters]
  );

  const setStatusFilter = useCallback(
    (status: TaskStatus | "") => {
      updateFilters((prev) => ({ ...prev, status, page: 1 }));
    },
    [updateFilters]
  );

  const setPriorityFilter = useCallback(
    (priority: TaskPriority | "") => {
      updateFilters((prev) => ({ ...prev, priority, page: 1 }));
    },
    [updateFilters]
  );

  const setCategoryFilter = useCallback(
    (categoryId: string) => {
      updateFilters((prev) => ({ ...prev, categoryId, page: 1 }));
    },
    [updateFilters]
  );

  const setSort = useCallback(
    (sortBy: TaskSortBy, order: TaskSortOrder) => {
      updateFilters((prev) => ({ ...prev, sortBy, order, page: 1 }));
    },
    [updateFilters]
  );

  const setPage = useCallback(
    (page: number) => {
      updateFilters((prev) => ({ ...prev, page: Math.max(1, page) }));
    },
    [updateFilters]
  );

  const setLimit = useCallback(
    (limit: number) => {
      updateFilters((prev) => ({ ...prev, limit, page: 1 }));
    },
    [updateFilters]
  );

  const resetFilters = useCallback(() => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    committedSearchRef.current = "";
    setSearchInput("");
    setIsLoading(true);
    setError(null);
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
        updateFilters((prev) => ({ ...prev, page: prev.page - 1 }));
      } else {
        await fetchTasks(filters);
      }
    },
    [fetchTasks, filters, tasks.length, updateFilters]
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
    setSearchInput: handleSearchChange,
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

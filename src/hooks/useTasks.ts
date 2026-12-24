"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  TaskFilterState,
  useDashboardWorkspace,
} from "@/components/providers/DashboardWorkspaceProvider";
import {
  CreateTaskPayload,
  taskApi,
  UpdateTaskPayload,
} from "@/services/task.service";
import { ApiClientError } from "@/services/api-client";
import { PaginationMeta, Task } from "@/types/api";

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
  const {
    filters,
    searchInput,
    hasActiveFilters,
    tasksRefreshTick,
    setSearchInput,
    setStatusFilter,
    setPriorityFilter,
    setCategoryFilter,
    setSort,
    setPage,
    setLimit,
    resetFilters,
    refetchCategories,
  } = useDashboardWorkspace();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const requestIdRef = useRef(0);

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
  }, [filters, tasksRefreshTick]);

  const refetch = useCallback(() => {
    return fetchTasks(filters);
  }, [fetchTasks, filters]);

  const createTask = useCallback(
    async (payload: CreateTaskPayload) => {
      const response = await taskApi.create(payload);
      await Promise.all([fetchTasks(filters), refetchCategories()]);
      return response.data;
    },
    [fetchTasks, filters, refetchCategories]
  );

  const updateTask = useCallback(
    async (id: string, payload: UpdateTaskPayload) => {
      const response = await taskApi.update(id, payload);
      await Promise.all([fetchTasks(filters), refetchCategories()]);
      return response.data;
    },
    [fetchTasks, filters, refetchCategories]
  );

  const deleteTask = useCallback(
    async (id: string) => {
      await taskApi.remove(id);
      const isLastItemOnPage = tasks.length === 1 && filters.page > 1;
      await refetchCategories();
      if (isLastItemOnPage) {
        setPage(filters.page - 1);
      } else {
        await fetchTasks(filters);
      }
    },
    [fetchTasks, filters, refetchCategories, setPage, tasks.length]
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

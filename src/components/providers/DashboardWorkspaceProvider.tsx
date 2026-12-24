"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { categoryApi } from "@/services/category.service";
import { ApiClientError } from "@/services/api-client";
import { TaskSortBy, TaskSortOrder } from "@/services/task.service";
import { Category, TaskPriority, TaskStatus } from "@/types/api";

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

export const DEFAULT_TASK_FILTERS: TaskFilterState = {
  search: "",
  status: "",
  priority: "",
  categoryId: "",
  sortBy: "createdAt",
  order: "desc",
  page: 1,
  limit: 10,
};

interface DashboardWorkspaceContextValue {
  categories: Category[];
  categoriesLoading: boolean;
  categoriesError: string | null;
  refetchCategories: () => Promise<void>;
  createCategory: (name: string) => Promise<Category>;
  updateCategory: (id: string, name: string) => Promise<Category>;
  deleteCategory: (id: string) => Promise<void>;

  filters: TaskFilterState;
  searchInput: string;
  hasActiveFilters: boolean;
  tasksRefreshTick: number;
  setSearchInput: (value: string) => void;
  setStatusFilter: (status: TaskStatus | "") => void;
  setPriorityFilter: (priority: TaskPriority | "") => void;
  setCategoryFilter: (categoryId: string) => void;
  setSort: (sortBy: TaskSortBy, order: TaskSortOrder) => void;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  resetFilters: () => void;
  triggerTasksRefresh: () => void;
}

const DashboardWorkspaceContext = createContext<
  DashboardWorkspaceContextValue | undefined
>(undefined);

function getCategoryErrorMessage(err: unknown) {
  return err instanceof ApiClientError
    ? err.message
    : "Gagal memuat daftar kategori";
}

export function DashboardWorkspaceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  const [filters, setFilters] = useState<TaskFilterState>(DEFAULT_TASK_FILTERS);
  const [searchInput, setSearchInput] = useState("");
  const [tasksRefreshTick, setTasksRefreshTick] = useState(0);

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const committedSearchRef = useRef("");

  useEffect(() => {
    let active = true;
    categoryApi
      .list()
      .then((response) => {
        if (active) {
          setCategories(response.data);
          setCategoriesError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setCategoriesError(getCategoryErrorMessage(err));
        }
      })
      .finally(() => {
        if (active) {
          setCategoriesLoading(false);
        }
      });

    return () => {
      active = false;
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  const refetchCategories = useCallback(async () => {
    setCategoriesLoading(true);
    setCategoriesError(null);
    try {
      const response = await categoryApi.list();
      setCategories(response.data);
    } catch (err) {
      setCategoriesError(getCategoryErrorMessage(err));
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  const triggerTasksRefresh = useCallback(() => {
    setTasksRefreshTick((prev) => prev + 1);
  }, []);

  const createCategory = useCallback(async (name: string) => {
    const response = await categoryApi.create({ name });
    setCategories((prev) =>
      [...prev, response.data].sort((a, b) => a.name.localeCompare(b.name))
    );
    return response.data;
  }, []);

  const updateCategory = useCallback(
    async (id: string, name: string) => {
      const response = await categoryApi.update(id, { name });
      setCategories((prev) =>
        prev
          .map((item) => (item.id === id ? response.data : item))
          .sort((a, b) => a.name.localeCompare(b.name))
      );
      triggerTasksRefresh();
      return response.data;
    },
    [triggerTasksRefresh]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      await categoryApi.remove(id);
      setCategories((prev) => prev.filter((item) => item.id !== id));
      setFilters((prev) =>
        prev.categoryId === id ? { ...prev, categoryId: "", page: 1 } : prev
      );
      triggerTasksRefresh();
    },
    [triggerTasksRefresh]
  );

  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }

    const trimmed = value.trim();
    searchTimerRef.current = setTimeout(() => {
      if (committedSearchRef.current === trimmed) return;
      committedSearchRef.current = trimmed;
      setFilters((prev) => ({ ...prev, search: trimmed, page: 1 }));
    }, 400);
  }, []);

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
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    committedSearchRef.current = "";
    setSearchInput("");
    setFilters(DEFAULT_TASK_FILTERS);
  }, []);

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      filters.status ||
      filters.priority ||
      filters.categoryId
  );

  return (
    <DashboardWorkspaceContext.Provider
      value={{
        categories,
        categoriesLoading,
        categoriesError,
        refetchCategories,
        createCategory,
        updateCategory,
        deleteCategory,
        filters,
        searchInput,
        hasActiveFilters,
        tasksRefreshTick,
        setSearchInput: handleSearchChange,
        setStatusFilter,
        setPriorityFilter,
        setCategoryFilter,
        setSort,
        setPage,
        setLimit,
        resetFilters,
        triggerTasksRefresh,
      }}
    >
      {children}
    </DashboardWorkspaceContext.Provider>
  );
}

export function useDashboardWorkspace() {
  const context = useContext(DashboardWorkspaceContext);
  if (!context) {
    throw new Error(
      "useDashboardWorkspace harus digunakan di dalam DashboardWorkspaceProvider"
    );
  }
  return context;
}

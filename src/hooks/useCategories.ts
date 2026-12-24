"use client";

import { useDashboardWorkspace } from "@/components/providers/DashboardWorkspaceProvider";

export function useCategories() {
  const {
    categories,
    categoriesLoading,
    categoriesError,
    refetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useDashboardWorkspace();

  return {
    categories,
    isLoading: categoriesLoading,
    error: categoriesError,
    refetch: refetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  };
}

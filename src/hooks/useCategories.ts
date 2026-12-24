"use client";

import { useCallback, useEffect, useState } from "react";
import { categoryApi } from "@/services/category.service";
import { ApiClientError } from "@/services/api-client";
import { Category } from "@/types/api";

function getCategoryErrorMessage(err: unknown) {
  return err instanceof ApiClientError
    ? err.message
    : "Gagal memuat daftar kategori";
}

export function useCategories() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await categoryApi.list();
      setCategories(response.data);
    } catch (err) {
      setError(getCategoryErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    categoryApi
      .list()
      .then((response) => {
        if (active) {
          setCategories(response.data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(getCategoryErrorMessage(err));
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

    const createCategory = useCallback(async (name: string) => {
        const response = await categoryApi.create({ name });
        setCategories((prev) =>
            [...prev, response.data].sort((a, b) => a.name.localeCompare(b.name))
        );
        return response.data;
    }, []);

    const updateCategory = useCallback(async (id: string, name: string) => {
        const response = await categoryApi.update(id, { name });
        setCategories((prev) =>
            prev
                .map((item) => (item.id === id ? response.data : item))
                .sort((a, b) => a.name.localeCompare(b.name))
        );
        return response.data;
    }, []);

    const deleteCategory = useCallback(async (id: string) => {
        await categoryApi.remove(id);
        setCategories((prev) => prev.filter((item) => item.id !== id));
    }, []);

    return {
        categories,
        isLoading,
        error,
        refetch: fetchCategories,
        createCategory,
        updateCategory,
        deleteCategory,
    };
}

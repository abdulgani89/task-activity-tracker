import { z } from "zod";

export const TASK_STATUS_VALUES = ["TODO", "IN_PROGRESS", "DONE"] as const;
export const TASK_PRIORITY_VALUES = ["LOW", "MEDIUM", "HIGH"] as const;

const nullableDueDateSchema = z
  .union([z.string().trim(), z.null()])
  .optional()
  .refine(
    (val) => {
      if (val === undefined || val === null || val === "") return true;
      return !Number.isNaN(Date.parse(val));
    },
    { message: "Format tanggal tenggat tidak valid (gunakan ISO atau YYYY-MM-DD)" }
  )
  .transform((val) => {
    if (val === undefined) return undefined;
    if (val === null || val === "") return null;
    return new Date(val);
  });

const nullableCategoryIdSchema = z
  .union([
    z.literal(""),
    z.string().trim().uuid("Format ID kategori tidak valid"),
    z.null(),
  ])
  .optional()
  .transform((val) => {
    if (val === undefined) return undefined;
    return val === "" ? null : val;
  });

const nullableDescriptionSchema = z
  .union([
    z.string().trim().max(2000, "Deskripsi maksimal 2000 karakter"),
    z.null(),
  ])
  .optional()
  .transform((val) => {
    if (val === undefined) return undefined;
    return val === "" ? null : val;
  });

export const createTaskSchema = z.object({
  title: z
    .string({ message: "Judul tugas wajib diisi" })
    .trim()
    .min(3, "Judul tugas minimal 3 karakter")
    .max(150, "Judul tugas maksimal 150 karakter"),
  description: nullableDescriptionSchema,
  status: z
    .enum(TASK_STATUS_VALUES, {
      message: "Status harus bernilai TODO, IN_PROGRESS, atau DONE",
    })
    .optional()
    .default("TODO"),
  priority: z
    .enum(TASK_PRIORITY_VALUES, {
      message: "Prioritas harus bernilai LOW, MEDIUM, atau HIGH",
    })
    .optional()
    .default("MEDIUM"),
  dueDate: nullableDueDateSchema,
  categoryId: nullableCategoryIdSchema,
});

export const updateTaskSchema = z
  .object({
    title: z
      .string({ message: "Judul tugas harus berupa teks" })
      .trim()
      .min(3, "Judul tugas minimal 3 karakter")
      .max(150, "Judul tugas maksimal 150 karakter")
      .optional(),
    description: nullableDescriptionSchema,
    status: z
      .enum(TASK_STATUS_VALUES, {
        message: "Status harus bernilai TODO, IN_PROGRESS, atau DONE",
      })
      .optional(),
    priority: z
      .enum(TASK_PRIORITY_VALUES, {
        message: "Prioritas harus bernilai LOW, MEDIUM, atau HIGH",
      })
      .optional(),
    dueDate: nullableDueDateSchema,
    categoryId: nullableCategoryIdSchema,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Minimal satu field harus dikirim untuk memperbarui tugas",
  });

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

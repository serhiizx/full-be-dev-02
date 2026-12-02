import "../openapi.ts";
import { z } from "zod";
import { publicUserSchema } from "./auth.validator.ts";

const categorySchema = z.enum(["sale", "service", "job", "other"]);

const announcementFields = {
  title: z.string().min(5).max(50).openapi({ example: "Продам велосипед" }),
  description: z
    .string()
    .min(10)
    .openapi({ example: "Гірський велосипед, 21 швидкість" }),
  price: z.number().positive().openapi({ example: 8000 }),
  category: categorySchema.openapi({ example: "sale" }),
};

export const createAnnouncementSchema = z
  .object(announcementFields)
  .openapi("CreateAnnouncementInput");

export const updateAnnouncementSchema = z
  .object(announcementFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  })
  .openapi("UpdateAnnouncementInput");

export const idParamsSchema = z.object({
  id: z.coerce.number().int().positive().max(2147483647).openapi({ example: 5 }),
});

export const listQuerySchema = z.object({
  search: z.string().trim().optional().openapi({ example: "ноутбук" }),
  sort: z.enum(["newest", "oldest"]).default("newest"),
  page: z.coerce.number().int().positive().default(1),
});

export const announcementSchema = z
  .object({
    id: z.number().int().openapi({ example: 6 }),
    ...announcementFields,
    createdAt: z.string().openapi({ example: "2025-01-11T10:00:00.000Z" }),
    updatedAt: z.string().openapi({ example: "2025-01-11T10:00:00.000Z" }),
    user: publicUserSchema,
  })
  .openapi("Announcement");

export const announcementListSchema = z
  .object({
    data: z.array(announcementSchema),
    pagination: z.object({
      total: z.number().int().openapi({ example: 23 }),
      page: z.number().int().openapi({ example: 2 }),
      totalPages: z.number().int().openapi({ example: 3 }),
      perPage: z.number().int().openapi({ example: 10 }),
    }),
  })
  .openapi("AnnouncementList");

export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;
export type UpdateAnnouncementInput = z.infer<typeof updateAnnouncementSchema>;
export type IdParams = z.infer<typeof idParamsSchema>;
export type ListQuery = z.infer<typeof listQuerySchema>;

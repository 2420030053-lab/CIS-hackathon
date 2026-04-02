import { z } from "zod/v4";

export const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const applicationSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  provider: z.string().min(1, "Provider is required"),
  website: z.string().url().optional().or(z.literal("")),
  logoUrl: z.string().url().optional().or(z.literal("")),
  status: z.enum(["ACTIVE", "DRAFT", "DEPRECATED"]).default("ACTIVE"),
});

export const updateUserSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.email().optional(),
  role: z.enum(["USER", "ADMIN"]).optional(),
});

export const ownershipSchema = z.object({
  userId: z.string().min(1, "userId is required"),
});

import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(120)
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const productSchema = z.object({
  name: z.string().min(3).max(120),
  slug: z.string().min(3).max(140),
  description: z.string().min(8).max(2000),
  price: z.number().int().positive(),
  stock: z.number().int().min(0),
  imageUrl: z.string().url().optional().or(z.literal("")),
  categoryId: z.string().min(1),
  isActive: z.boolean().default(true)
});

export const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(20)
      })
    )
    .min(1),
  shippingName: z.string().min(2).max(120),
  shippingEmail: z.string().email(),
  shippingPhone: z.string().min(7).max(30),
  shippingStreet: z.string().min(5).max(200),
  shippingCity: z.string().min(2).max(100),
  shippingState: z.string().min(2).max(100),
  shippingZip: z.string().min(3).max(20),
  notes: z.string().max(500).optional().or(z.literal(""))
});

export const supportSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  subject: z.string().min(3).max(140),
  message: z.string().min(10).max(2000)
});

export const profileSchema = z.object({
  fullName: z.string().min(2).max(80)
});
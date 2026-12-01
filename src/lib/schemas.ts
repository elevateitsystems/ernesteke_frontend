/** Zod schemas for every form in the app. */
import { z } from "zod";

const name = z.string().trim().min(2, "Enter your full name").max(60, "Name is too long");
const email = z.email("Enter a valid email address");
const phone = z
  .string()
  .trim()
  .refine((v) => /^0?[789]\d{9}$/.test(v.replace(/[\s-]/g, "").replace(/^\+?234/, "")), "Enter a valid Nigerian mobile number, e.g. 803 412 7790");
const money = z
  .string()
  .trim()
  .min(1, "Enter an amount")
  .refine((v) => /^\d{1,3}(,?\d{3})*$/.test(v), "Use numbers only, e.g. 45,000");

export const toAmount = (value: string) => Number(value.replace(/,/g, ""));

export const loginSchema = z
  .object({
    method: z.enum(["phone", "email"]),
    phone: z.string(),
    email: z.string(),
    name: z.union([z.literal(""), name]),
    terms: z.boolean().refine((v) => v, "Accept the terms to continue"),
  })
  .superRefine((v, ctx) => {
    const result = v.method === "phone" ? phone.safeParse(v.phone) : email.safeParse(v.email);
    if (!result.success) ctx.addIssue({ code: "custom", path: [v.method], message: result.error.issues[0].message });
  });

export const otpSchema = z.object({ code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code") });

export const quoteRequestSchema = z.object({
  description: z.string().trim().min(10, "Describe the job in at least 10 characters").max(600, "Keep it under 600 characters"),
  photos: z.array(z.string()).max(6),
  addressId: z.string().min(1, "Choose a service address"),
  date: z.string().min(1, "Choose a date"),
  time: z.string().min(1, "Choose a time"),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1, "Choose a star rating").max(5),
  tags: z.array(z.string()),
  text: z.string().trim().max(500, "Keep it under 500 characters"),
  photos: z.array(z.string()).max(4),
});

export const cancelSchema = z.object({
  reason: z.string().min(1, "Choose a reason"),
  details: z.string().trim().max(500),
});

export const complaintSchema = z.object({
  reason: z.string().min(1, "Choose what went wrong"),
  details: z.string().trim().min(10, "Tell us a little more (at least 10 characters)").max(500),
  photos: z.array(z.string()).max(4),
});

export const profileSchema = z.object({ name, phone, email, stateId: z.string().min(1) });

export const addressSchema = z.object({
  label: z.string().trim().min(2, "Give this address a name").max(30),
  line: z.string().trim().min(8, "Enter the street address").max(120),
  area: z.string().min(1, "Choose an area"),
  isDefault: z.boolean(),
});

export const registrationSchema = z.object({
  fullName: name,
  business: z.string().trim().min(2, "Enter your business name").max(60),
  phone,
  state: z.string().min(1, "Choose a state"),
  city: z.string().min(1, "Choose a city"),
  areas: z.array(z.string()).min(1, "Choose at least one area"),
  idDocument: z.string().min(1, "Upload your government ID"),
  addressDocument: z.string().min(1, "Upload your proof of address"),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(4, "Enter a service title").max(60),
  category: z.string().min(1, "Choose a category"),
  description: z.string().trim().min(20, "Describe the service in at least 20 characters").max(600),
  photos: z.array(z.string()).min(1, "Add at least one photo").max(8),
  areas: z.array(z.string()).min(1, "Choose at least one area"),
});

export const sendQuoteSchema = z.object({
  amount: money.refine((v) => toAmount(v) >= 1000 && toAmount(v) <= 5_000_000, "Enter between ₦1,000 and ₦5,000,000"),
  date: z.string().min(1, "Choose a date"),
  time: z.string().min(1, "Choose a start time"),
  note: z.string().trim().max(300),
  validFor: z.enum(["24 hrs", "48 hrs", "7 days"]),
});

export const withdrawalSchema = (balance: number) =>
  z.object({
    amount: money
      .refine((v) => toAmount(v) >= 1000, "The minimum withdrawal is ₦1,000")
      .refine((v) => toAmount(v) <= balance, "That is more than your available balance"),
    bank: z.string().min(1, "Choose a bank account"),
  });

export const providerProfileSchema = z.object({
  business: z.string().trim().min(2, "Enter your business name").max(60),
  phone,
  areas: z.array(z.string()).min(1, "Choose at least one area"),
});

export const newProviderSchema = z.object({
  name: name.refine((v) => v.trim().includes(" "), "Enter first and last name"),
  business: z.string().trim().min(2, "Enter the business name").max(60),
  phone,
  area: z.string().min(1, "Choose an area"),
});

export const bannerSchema = z.object({
  title: z.string().trim().min(4, "Enter a title").max(40),
  subtitle: z.string().trim().min(4, "Enter a short description").max(70),
  image: z.string().min(1, "Choose an image"),
  status: z.enum(["active", "scheduled", "hidden"]),
});

export const nameSchema = z.object({ name: z.string().trim().min(2, "Enter at least 2 characters").max(40) });

export const noteSchema = z.object({ note: z.string().trim().min(2, "Write a note first").max(300) });

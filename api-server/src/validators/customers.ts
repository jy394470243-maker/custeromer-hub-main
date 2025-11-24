import { z } from "zod";

export const customerSchema = z.object({
  company_code: z.string().min(1),
  company_name: z.string().min(1),
  company_short_name: z.string().nullable().optional(),
  company_english_name: z.string().nullable().optional(),
  company_website: z.string().nullable().optional(),
  company_email: z.string().nullable().optional(),
  industry: z.string().nullable().optional(),
  company_phone_1: z.string().nullable().optional(),
  company_phone_2: z.string().nullable().optional(),
  company_phone_3: z.string().nullable().optional(),
  company_fax: z.string().nullable().optional(),
  currency: z.string().nullable().optional(),
  shipping_fee_included: z.boolean().nullable().optional(),
  tax_id: z.string().nullable().optional(),
  invoice_title: z.string().nullable().optional(),
  invoice_address: z.string().nullable().optional(),
  mailing_address_1: z.string().nullable().optional(),
  mailing_address_2: z.string().nullable().optional(),
  mailing_address_3: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});

export const customerListSchema = z.object({
  search: z.string().nullable().optional(),
  limit: z.coerce.number().int().positive().max(500).optional(),
  offset: z.coerce.number().int().nonnegative().optional(),
});


import { z } from "zod";

export const contactSchema = z.object({
  customer_id: z.string().uuid(),
  name: z.string().min(1),
  gender: z.string().optional(),
  department: z.string().optional(),
  position: z.string().optional(),
  phone: z.string().optional(),
  fax: z.string().optional(),
  mobile: z.string().optional(),
  email: z.string().email().optional(),
  notes: z.string().optional(),
});

export const contactListParamsSchema = z.object({
  customerId: z.string().uuid(),
});



export interface Customer {
  id: string;
  company_code: string;
  company_name: string;
  company_short_name?: string;
  company_english_name?: string;
  company_website?: string;
  company_email?: string;
  industry?: string;
  company_phone_1?: string;
  company_phone_2?: string;
  company_phone_3?: string;
  company_fax?: string;
  currency?: string;
  shipping_fee_included?: boolean;
  tax_id?: string;
  invoice_title?: string;
  invoice_address?: string;
  mailing_address_1?: string;
  mailing_address_2?: string;
  mailing_address_3?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export type NewCustomer = Omit<Customer, "id" | "created_at" | "updated_at">;

export interface Contact {
  id: string;
  customer_id: string;
  name: string;
  gender?: string;
  department?: string;
  position?: string;
  phone?: string;
  fax?: string;
  mobile?: string;
  email?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export type NewContact = Omit<Contact, "id" | "created_at" | "updated_at">;




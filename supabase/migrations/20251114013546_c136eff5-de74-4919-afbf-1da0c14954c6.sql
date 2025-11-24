-- Create customers table
CREATE TABLE public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_code TEXT NOT NULL UNIQUE,
  company_name TEXT NOT NULL,
  company_short_name TEXT,
  company_english_name TEXT,
  company_website TEXT,
  company_email TEXT,
  industry TEXT,
  company_phone_1 TEXT,
  company_phone_2 TEXT,
  company_phone_3 TEXT,
  company_fax TEXT,
  currency TEXT DEFAULT 'TWD',
  shipping_fee_included BOOLEAN DEFAULT false,
  tax_id TEXT,
  invoice_title TEXT,
  invoice_address TEXT,
  mailing_address_1 TEXT,
  mailing_address_2 TEXT,
  mailing_address_3 TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create contacts table
CREATE TABLE public.contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  gender TEXT,
  department TEXT,
  position TEXT,
  phone TEXT,
  fax TEXT,
  mobile TEXT,
  email TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

-- Create policies for customers (public access for this management system)
CREATE POLICY "Enable all operations for customers"
  ON public.customers
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Create policies for contacts (public access)
CREATE POLICY "Enable all operations for contacts"
  ON public.contacts
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX idx_customers_company_code ON public.customers(company_code);
CREATE INDEX idx_customers_company_name ON public.customers(company_name);
CREATE INDEX idx_contacts_customer_id ON public.contacts(customer_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_contacts_updated_at
  BEFORE UPDATE ON public.contacts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
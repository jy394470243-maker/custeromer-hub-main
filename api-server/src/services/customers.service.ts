import { randomUUID } from "crypto";
import { getConnectionPool } from "../config/database";
import type { Customer, NewCustomer } from "../types/customer";

export interface CustomerListParams {
  search?: string;
  limit?: number;
  offset?: number;
}

const toCustomer = (row: Partial<Customer> & { id: unknown }): Customer => ({
  ...row,
  id: String(row.id),
  shipping_fee_included: Boolean(row.shipping_fee_included),
  created_at: row.created_at ? new Date(row.created_at).toISOString() : undefined,
  updated_at: row.updated_at ? new Date(row.updated_at).toISOString() : undefined,
});

export const listCustomers = async (
  params: CustomerListParams,
): Promise<{ items: Customer[]; total: number }> => {
  const pool = await getConnectionPool();
  const request = pool.request();

  const limit = params.limit ?? 100;
  const offset = params.offset ?? 0;
  const search = params.search?.trim();

  let where = "";
  if (search) {
    request.input("search", `%${search}%`);
    where =
      "WHERE company_code LIKE @search OR company_name LIKE @search";
  }

  const listSql = `
    SELECT *
    FROM customers
    ${where}
    ORDER BY created_at DESC
    OFFSET @offset ROWS
    FETCH NEXT @limit ROWS ONLY;
  `;

  const countSql = `
    SELECT COUNT(1) AS total
    FROM customers
    ${where};
  `;

  request.input("offset", offset);
  request.input("limit", limit);

  const countRequest = pool.request();
  if (search) {
    countRequest.input("search", `%${search}%`);
  }

  const [listResult, countResult] = await Promise.all([
    request.query<Customer>(listSql),
    countRequest.query<{ total: number }>(countSql),
  ]);

  const items = listResult.recordset.map(toCustomer);
  const total = Number(countResult.recordset[0]?.total ?? 0);

  return { items, total };
};

export const getCustomerById = async (id: string): Promise<Customer | null> => {
  const pool = await getConnectionPool();
  const result = await pool
    .request()
    .input("id", id)
    .query<Customer>(
      "SELECT * FROM customers WHERE id = @id",
    );

  const row = result.recordset[0];
  if (!row) return null;

  return toCustomer(row);
};

export const createCustomer = async (
  data: NewCustomer,
): Promise<Customer> => {
  const pool = await getConnectionPool();
  const req = pool.request();

  const id = randomUUID();
  req.input("id", id);
  Object.entries(data).forEach(([key, value]) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    req.input(key, value as any);
  });

  const result = await req.query<Customer>(`
    INSERT INTO customers (
      id,
      company_code,
      company_name,
      company_short_name,
      company_english_name,
      company_website,
      company_email,
      industry,
      company_phone_1,
      company_phone_2,
      company_phone_3,
      company_fax,
      currency,
      shipping_fee_included,
      tax_id,
      invoice_title,
      invoice_address,
      mailing_address_1,
      mailing_address_2,
      mailing_address_3,
      notes
    ) OUTPUT INSERTED.*  
    VALUES (
      @id,
      @company_code,
      @company_name,
      @company_short_name,
      @company_english_name,
      @company_website,
      @company_email,
      @industry,
      @company_phone_1,
      @company_phone_2,
      @company_phone_3,
      @company_fax,
      @currency,
      @shipping_fee_included,
      @tax_id,
      @invoice_title,
      @invoice_address,
      @mailing_address_1,
      @mailing_address_2,
      @mailing_address_3,
      @notes
    );
  `);

  const row = result.recordset[0];
  return toCustomer(row);
};

export const updateCustomer = async (
  id: string,
  data: Partial<NewCustomer>,
): Promise<Customer | null> => {
  const pool = await getConnectionPool();
  const req = pool.request().input("id", id);

  const entries = Object.entries(data).filter(
    ([, value]) => value !== undefined,
  );

  entries.forEach(([key, value]) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    req.input(key, value as any);
  });

  if (entries.length === 0) {
    const existing = await getCustomerById(id);
    return existing;
  }

  const setClause = entries
    .map(([key]) => `${key} = @${key}`)
    .join(", ");

  const result = await req.query<Customer>(`
    UPDATE customers
    SET ${setClause}
    OUTPUT INSERTED.*
    WHERE id = @id;
  `);

  const row = result.recordset[0];
  if (!row) return null;

  return toCustomer(row);
};

export const deleteCustomer = async (id: string): Promise<boolean> => {
  const pool = await getConnectionPool();
  const result = await pool
    .request()
    .input("id", id)
    .query(`
      DELETE FROM contacts WHERE customer_id = @id;
      DELETE FROM customers WHERE id = @id;
    `);

  // rowsAffected is an array; we care about customers delete
  const customersDeleted = result.rowsAffected[result.rowsAffected.length - 1];
  return customersDeleted > 0;
};



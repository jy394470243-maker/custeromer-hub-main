import { randomUUID } from "crypto";
import { getConnectionPool } from "../config/database";
import type { Contact, NewContact } from "../types/customer";

const toContact = (row: Partial<Contact> & { id: unknown }): Contact => ({
  ...row,
  id: String(row.id),
  customer_id: String(row.customer_id),
  created_at: row.created_at ? new Date(row.created_at).toISOString() : undefined,
  updated_at: row.updated_at ? new Date(row.updated_at).toISOString() : undefined,
});

export const listContactsByCustomerId = async (
  customerId: string,
): Promise<Contact[]> => {
  const pool = await getConnectionPool();
  const result = await pool
    .request()
    .input("customer_id", customerId)
    .query<Contact>(
      `
      SELECT *
      FROM contacts
      WHERE customer_id = @customer_id
      ORDER BY created_at DESC;
    `,
    );

  return result.recordset.map(toContact);
};

export const getContactById = async (id: string): Promise<Contact | null> => {
  const pool = await getConnectionPool();
  const result = await pool
    .request()
    .input("id", id)
    .query<Contact>("SELECT * FROM contacts WHERE id = @id;");

  const row = result.recordset[0];
  if (!row) return null;
  return toContact(row);
};

export const createContact = async (
  data: NewContact,
): Promise<Contact> => {
  const pool = await getConnectionPool();
  const req = pool.request();

  const id = randomUUID();
  req.input("id", id);
  Object.entries(data).forEach(([key, value]) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    req.input(key, value as any);
  });

  const result = await req.query<Contact>(`
    INSERT INTO contacts (
      id,
      customer_id,
      name,
      gender,
      department,
      position,
      phone,
      fax,
      mobile,
      email,
      notes
    ) OUTPUT INSERTED.*
    VALUES (
      @id,
      @customer_id,
      @name,
      @gender,
      @department,
      @position,
      @phone,
      @fax,
      @mobile,
      @email,
      @notes
    );
  `);

  return toContact(result.recordset[0]);
};

export const updateContact = async (
  id: string,
  data: Partial<NewContact>,
): Promise<Contact | null> => {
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
    const existing = await getContactById(id);
    return existing;
  }

  const setClause = entries
    .map(([key]) => `${key} = @${key}`)
    .join(", ");

  const result = await req.query<Contact>(`
    UPDATE contacts
    SET ${setClause}
    OUTPUT INSERTED.*
    WHERE id = @id;
  `);

  const row = result.recordset[0];
  if (!row) return null;
  return toContact(row);
};

export const deleteContact = async (id: string): Promise<boolean> => {
  const pool = await getConnectionPool();
  const result = await pool
    .request()
    .input("id", id)
    .query("DELETE FROM contacts WHERE id = @id;");

  const affected = result.rowsAffected[0] ?? 0;
  return affected > 0;
};



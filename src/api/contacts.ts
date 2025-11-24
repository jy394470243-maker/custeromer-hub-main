import { apiClient } from "./client";
import type { Contact } from "@/types/customer";

type ContactPayload = Omit<Contact, "id" | "created_at" | "updated_at">;

interface ListResponse {
  success: boolean;
  data: Contact[];
}

interface ItemResponse {
  success: boolean;
  data: Contact;
}

interface DeleteResponse {
  success: boolean;
  message: string;
}

export const contactsApi = {
  listByCustomerId: async (customerId: string) => {
    const res = await apiClient.get<ListResponse>(
      `/customers/${customerId}/contacts`,
    );
    return res.data;
  },

  getById: async (id: string) => {
    const res = await apiClient.get<ItemResponse>(`/contacts/${id}`);
    return res.data;
  },

  create: async (customerId: string, payload: Omit<ContactPayload, "customer_id">) => {
    const res = await apiClient.post<ItemResponse>(
      `/customers/${customerId}/contacts`,
      payload,
    );
    return res.data;
  },

  update: async (id: string, payload: Partial<ContactPayload>) => {
    const res = await apiClient.put<ItemResponse>(`/contacts/${id}`, payload);
    return res.data;
  },

  delete: async (id: string) => {
    const res = await apiClient.delete<DeleteResponse>(`/contacts/${id}`);
    return res.message;
  },
};



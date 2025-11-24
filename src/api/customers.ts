import { apiClient } from "./client";
import type { Customer } from "@/types/customer";

type CustomerPayload = Omit<Customer, "id" | "created_at" | "updated_at">;

interface ListResponse {
  success: boolean;
  data: {
    items: Customer[];
    total: number;
  };
}

interface ItemResponse {
  success: boolean;
  data: Customer;
}

interface DeleteResponse {
  success: boolean;
  message: string;
}

export const customersApi = {
  list: async (params?: { search?: string }) => {
    const query = params?.search
      ? `?search=${encodeURIComponent(params.search)}`
      : "";
    const res = await apiClient.get<ListResponse>(`/customers${query}`);
    return res.data.items;
  },

  getById: async (id: string) => {
    const res = await apiClient.get<ItemResponse>(`/customers/${id}`);
    return res.data;
  },

  create: async (payload: CustomerPayload) => {
    const res = await apiClient.post<ItemResponse>("/customers", payload);
    return res.data;
  },

  update: async (id: string, payload: Partial<CustomerPayload>) => {
    const res = await apiClient.put<ItemResponse>(`/customers/${id}`, payload);
    return res.data;
  },

  delete: async (id: string) => {
    const res = await apiClient.delete<DeleteResponse>(`/customers/${id}`);
    return res.message;
  },
};



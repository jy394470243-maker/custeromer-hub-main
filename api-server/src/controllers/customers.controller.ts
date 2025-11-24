import type { Request, Response } from "express";
import {
  createCustomer,
  deleteCustomer,
  getCustomerById,
  listCustomers,
  updateCustomer,
} from "../services/customers.service";
import { HttpError } from "../middlewares/error-handler";
import { customerListSchema, customerSchema } from "../validators/customers";

export const customersController = {
  list: async (req: Request, res: Response) => {
    const params = customerListSchema.parse(req.query);
    const result = await listCustomers(params);
    res.json({ success: true, data: result });
  },

  getById: async (req: Request, res: Response) => {
    const { id } = req.params;
    const customer = await getCustomerById(id);
    if (!customer) {
      throw new HttpError(404, "Customer not found");
    }
    res.json({ success: true, data: customer });
  },

  create: async (req: Request, res: Response) => {
    const payload = customerSchema.parse(req.body);
    const customer = await createCustomer(payload);
    res.status(201).json({ success: true, data: customer });
  },

  update: async (req: Request, res: Response) => {
    const { id } = req.params;
    const payload = customerSchema.partial().parse(req.body);
    const customer = await updateCustomer(id, payload);
    if (!customer) {
      throw new HttpError(404, "Customer not found");
    }
    res.json({ success: true, data: customer });
  },

  remove: async (req: Request, res: Response) => {
    const { id } = req.params;
    const deleted = await deleteCustomer(id);
    if (!deleted) {
      throw new HttpError(404, "Customer not found");
    }
    res.json({ success: true, message: "Customer deleted" });
  },
};


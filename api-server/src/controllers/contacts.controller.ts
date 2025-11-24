import type { Request, Response } from "express";
import {
  createContact,
  deleteContact,
  getContactById,
  listContactsByCustomerId,
  updateContact,
} from "../services/contacts.service";
import { HttpError } from "../middlewares/error-handler";
import { contactSchema } from "../validators/contacts";

export const contactsController = {
  listByCustomer: async (req: Request, res: Response) => {
    const { customerId } = req.params;
    const contacts = await listContactsByCustomerId(customerId);
    res.json({ success: true, data: contacts });
  },

  getById: async (req: Request, res: Response) => {
    const { id } = req.params;
    const contact = await getContactById(id);
    if (!contact) {
      throw new HttpError(404, "Contact not found");
    }
    res.json({ success: true, data: contact });
  },

  create: async (req: Request, res: Response) => {
    const { customerId } = req.params;
    const payload = contactSchema.parse({ ...req.body, customer_id: customerId });
    const contact = await createContact(payload);
    res.status(201).json({ success: true, data: contact });
  },

  update: async (req: Request, res: Response) => {
    const { id } = req.params;
    const payload = contactSchema.partial().parse(req.body);
    const contact = await updateContact(id, payload);
    if (!contact) {
      throw new HttpError(404, "Contact not found");
    }
    res.json({ success: true, data: contact });
  },

  remove: async (req: Request, res: Response) => {
    const { id } = req.params;
    const deleted = await deleteContact(id);
    if (!deleted) {
      throw new HttpError(404, "Contact not found");
    }
    res.json({ success: true, message: "Contact deleted" });
  },
};



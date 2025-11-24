import { Router } from "express";
import { contactsController } from "../controllers/contacts.controller";
import { validateRequest } from "../middlewares/validate-request";
import { contactSchema } from "../validators/contacts";

const router = Router({ mergeParams: true });

router.get("/", contactsController.listByCustomer);

router.post(
  "/",
  validateRequest({ body: contactSchema.partial({ customer_id: true }) }),
  contactsController.create,
);

export default router;


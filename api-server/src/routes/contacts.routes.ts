import { Router } from "express";
import { contactsController } from "../controllers/contacts.controller";
import { validateRequest } from "../middlewares/validate-request";
import { contactSchema } from "../validators/contacts";

const router = Router();

router.get("/:id", contactsController.getById);

router.put(
  "/:id",
  validateRequest({ body: contactSchema.partial() }),
  contactsController.update,
);

router.delete("/:id", contactsController.remove);

export default router;


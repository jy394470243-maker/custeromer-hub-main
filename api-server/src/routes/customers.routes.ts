import { Router } from "express";
import { customersController } from "../controllers/customers.controller";
import { validateRequest } from "../middlewares/validate-request";
import { customerListSchema, customerSchema } from "../validators/customers";
import customerContactsRouter from "./customer-contacts.routes";

const router = Router();

// Nested contacts routes
router.use("/:customerId/contacts", customerContactsRouter);

// GET /api/customers
router.get(
  "/",
  validateRequest({ query: customerListSchema }),
  customersController.list,
);

// GET /api/customers/:id
router.get("/:id", customersController.getById);

// POST /api/customers
router.post(
  "/",
  validateRequest({ body: customerSchema }),
  customersController.create,
);

// PUT /api/customers/:id
router.put(
  "/:id",
  validateRequest({ body: customerSchema.partial() }),
  customersController.update,
);

// DELETE /api/customers/:id
router.delete("/:id", customersController.remove);

export default router;



import "dotenv/config";
import express from "express";
import cors from "cors";
import type { Request, Response } from "express";
import { errorHandler } from "./middlewares/error-handler";
import customersRouter from "./routes/customers.routes";
import contactsRouter from "./routes/contacts.routes";

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:8080";

app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/customers", customersRouter);
app.use("/api/contacts", contactsRouter);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`API server listening on port ${PORT}`);
});


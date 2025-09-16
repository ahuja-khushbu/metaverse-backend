import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  ensureAccountSchema,
  transferSchema,
} from "../validators/validator.bank.js";
import {
  ensureAccountCtl,
  listAccountsCtl,
  listTransactionsCtl,
  transferCtl,
} from "../controllers/controller.bank.js";

const router = Router();
router.use(requireAuth());

router.get("/accounts", listAccountsCtl);
router.post(
  "/accounts/ensure",
  validateBody(ensureAccountSchema),
  ensureAccountCtl
);
router.post("/transfer", validateBody(transferSchema), transferCtl);
router.get("/transactions", listTransactionsCtl);

export default router;

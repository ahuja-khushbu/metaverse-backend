import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireMinRole } from "../middleware/role.js";
import { validateBody } from "../middleware/validate.js";
import { createCurrencySchema } from "../validators/validator.currency.js";
import {
  lockAccountSchema,
  setUserRoleSchema,
} from "../validators/validator.admin.js";
import {
  createCurrencyCtl,
  toggleFlagCtl,
  setUserRoleCtl,
  lockAccountCtl,
} from "../controllers/controller.admin.js";

const router = Router();

router.use(requireAuth(), requireMinRole("admin"));

router.post("/currency", validateBody(createCurrencySchema), createCurrencyCtl);
router.post("/flags/:key/toggle", toggleFlagCtl);
router.post("/role", validateBody(setUserRoleSchema), setUserRoleCtl);
router.post("/account/lock", validateBody(lockAccountSchema), lockAccountCtl);

export default router;

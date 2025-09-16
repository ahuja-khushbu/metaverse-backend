import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  addItemSchema,
  consumeItemSchema,
} from "../validators/validator.inventory.js";
import {
  addItemCtl,
  consumeItemCtl,
  listMyInventoryCtl,
} from "../controllers/controller.inventory.js";

const router = Router();
router.use(requireAuth());

router.get("/", listMyInventoryCtl);
router.post("/", validateBody(addItemSchema), addItemCtl);
router.post("/consume", validateBody(consumeItemSchema), consumeItemCtl);

export default router;

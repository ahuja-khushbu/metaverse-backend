import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  createAvatarSchema,
  updateTraitsSchema,
  equipItemSchema,
  unequipItemSchema,
} from "../validators/validator.avatar.js";
import {
  createAvatarCtl,
  equipItemCtl,
  listMyAvatarsCtl,
  unequipItemCtl,
  updateTraitsCtl,
} from "../controllers/controller.avatar.js";

const router = Router();
router.use(requireAuth());

router.get("/", listMyAvatarsCtl);
router.post("/", validateBody(createAvatarSchema), createAvatarCtl);
router.patch(
  "/:avatarId/traits",
  validateBody(updateTraitsSchema),
  updateTraitsCtl
);
router.post("/equip", validateBody(equipItemSchema), equipItemCtl);
router.post("/unequip", validateBody(unequipItemSchema), unequipItemCtl);

export default router;

import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  addListingSchema,
  createShopSchema,
  purchaseSchema,
} from "../validators/validator.shop.js";
import {
  addListingCtl,
  createShopCtl,
  listShopsCtl,
  purchaseCtl,
} from "../controllers/controller.shop.js";

const router = Router();

router.get("/", listShopsCtl);
router.post("/", requireAuth(), validateBody(createShopSchema), createShopCtl);
router.post(
  "/listing",
  requireAuth(),
  validateBody(addListingSchema),
  addListingCtl
);
router.post(
  "/purchase",
  requireAuth(),
  validateBody(purchaseSchema),
  purchaseCtl
);

export default router;

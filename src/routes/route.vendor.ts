import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { createVendorSchema } from "../validators/validator.vendor.js";
import {
  createVendorCtl,
  listVendorsCtl,
} from "../controllers/controller.vendor.js";

const router = Router();

router.get("/", listVendorsCtl);
router.post(
  "/",
  requireAuth(),
  validateBody(createVendorSchema),
  createVendorCtl
);

export default router;

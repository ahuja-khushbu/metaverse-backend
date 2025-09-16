import { Router } from "express";
import healthRouter from "./route.health.js";
import authRouter from "./route.auth.js";
import avatarsRouter from "./route.avatar.js";
import inventoryRouter from "./route.inventory.js";
import currencyRouter from "./route.currency.js";
import bankRouter from "./route.bank.js";
import vendorRouter from "./route.vendor.js";
import shopRouter from "./route.shop.js";
import flagsRouter from "./route.flags.js";
import adminRouter from "./route.admin.js";

const router = Router();
router.use("/", healthRouter);
router.use("/auth", authRouter);
router.use("/avatars", avatarsRouter);
router.use("/inventory", inventoryRouter);
router.use("/currency", currencyRouter);
router.use("/bank", bankRouter);
router.use("/vendors", vendorRouter);
router.use("/shops", shopRouter);
router.use("/flags", flagsRouter);
router.use("/admin", adminRouter);

export default router;

import { Router } from "express";
import { listCurrenciesCtl } from "../controllers/controller.currency.js";
const router = Router();
router.get("/", listCurrenciesCtl);
export default router;

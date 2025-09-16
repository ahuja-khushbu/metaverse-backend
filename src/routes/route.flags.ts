import { Router } from "express";
import { listFlagsCtl } from "../controllers/controller.flags.js";
const router = Router();
router.get("/", listFlagsCtl);
export default router;

import { Router, type IRouter } from "express";
import healthRouter from "./health";
import chatRouter from "./chat";
import healthDataRouter from "./health_data";
import insightsRouter from "./insights";
import schemesRouter from "./schemes";
import ambulanceRouter from "./ambulance";
import emergencyRouter from "./emergency";
import bloodRouter from "./blood";

const router: IRouter = Router();

router.use(healthRouter);
router.use(chatRouter);
router.use(healthDataRouter);
router.use(insightsRouter);
router.use(schemesRouter);
router.use(ambulanceRouter);
router.use(emergencyRouter);
router.use(bloodRouter);

export default router;

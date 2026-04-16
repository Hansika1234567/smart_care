import { Router, type IRouter } from "express";
import healthRouter from "./health";
import chatRouter from "./chat";
import healthDataRouter from "./health_data";
import insightsRouter from "./insights";
import schemesRouter from "./schemes";
import ambulanceRouter from "./ambulance";

const router: IRouter = Router();

router.use(healthRouter);
router.use(chatRouter);
router.use(healthDataRouter);
router.use(insightsRouter);
router.use(schemesRouter);
router.use(ambulanceRouter);

export default router;

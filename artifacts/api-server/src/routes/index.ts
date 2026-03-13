import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import clearanceRouter from "./clearance";
import paymentsRouter from "./payments";
import advisersRouter from "./advisers";
import reviewsRouter from "./reviews";
import eventsRouter from "./events";
import notificationsRouter from "./notifications";
import reportsRouter from "./reports";
import auditRouter from "./audit";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(clearanceRouter);
router.use(paymentsRouter);
router.use(advisersRouter);
router.use(reviewsRouter);
router.use(eventsRouter);
router.use(notificationsRouter);
router.use(reportsRouter);
router.use(auditRouter);

export default router;

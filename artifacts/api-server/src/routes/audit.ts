import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { auditLogsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/audit", async (req, res) => {
  try {
    const { userId, action, page = 1, limit = 50 } = req.query;
    let all = await db.select().from(auditLogsTable).then(rows => rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    if (userId) all = all.filter(l => l.userId === Number(userId));
    if (action) all = all.filter(l => l.action.toLowerCase().includes((action as string).toLowerCase()));
    const offset = (Number(page) - 1) * Number(limit);
    const data = all.slice(offset, offset + Number(limit)).map(l => ({ ...l, ipAddress: l.ipAddress ?? null }));
    res.json({ data, total: all.length, page: Number(page), limit: Number(limit) });
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

export default router;

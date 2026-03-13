import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { notificationsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/notifications", async (req, res) => {
  try {
    const { userId, read } = req.query;
    let all = await db.select().from(notificationsTable);
    if (userId) all = all.filter(n => n.userId === Number(userId));
    if (read !== undefined) all = all.filter(n => n.read === (read === "true"));
    const unread = all.filter(n => !n.read).length;
    res.json({ data: all, total: all.length, unread });
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

router.post("/notifications/:id/read", async (req, res) => {
  try {
    const [notification] = await db.update(notificationsTable)
      .set({ read: true })
      .where(eq(notificationsTable.id, Number(req.params.id)))
      .returning();
    if (!notification) return res.status(404).json({ message: "Notification not found" });
    res.json(notification);
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

export default router;

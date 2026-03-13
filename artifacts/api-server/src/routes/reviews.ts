import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { reviewsTable, clearanceRequestsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { SubmitReviewBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/reviews", async (req, res) => {
  try {
    const { status } = req.query;
    const all = await db.select().from(reviewsTable);
    const filtered = status ? all.filter(r => r.status === status) : all;
    const data = filtered.map(r => ({ ...r, reviewedAt: r.reviewedAt ?? null }));
    res.json({ data, total: data.length });
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

router.post("/reviews", async (req, res) => {
  try {
    const body = SubmitReviewBody.parse(req.body);
    const [review] = await db.insert(reviewsTable).values({
      clearanceRequestId: body.clearanceRequestId,
      adviserId: body.adviserId,
      adviserName: "Adviser",
      feedback: body.feedback,
      status: body.status,
      reviewedAt: body.status !== "Pending" ? new Date() : null,
    }).returning();
    // Update clearance request status based on review
    if (body.status === "Approved") {
      await db.update(clearanceRequestsTable).set({ status: "Approved", updatedAt: new Date() }).where(eq(clearanceRequestsTable.id, body.clearanceRequestId));
    } else if (body.status === "Rejected") {
      await db.update(clearanceRequestsTable).set({ status: "Rejected", updatedAt: new Date() }).where(eq(clearanceRequestsTable.id, body.clearanceRequestId));
    }
    res.status(201).json({ ...review, reviewedAt: review.reviewedAt ?? null });
  } catch (e) {
    res.status(400).json({ message: String(e) });
  }
});

router.get("/reviews/:id", async (req, res) => {
  try {
    const [review] = await db.select().from(reviewsTable).where(eq(reviewsTable.id, Number(req.params.id)));
    if (!review) return res.status(404).json({ message: "Review not found" });
    res.json({ ...review, reviewedAt: review.reviewedAt ?? null });
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

export default router;

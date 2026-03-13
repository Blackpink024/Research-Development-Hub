import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { paymentsTable, clearanceRequestsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { SubmitPaymentBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/payments", async (req, res) => {
  try {
    const { status } = req.query;
    const all = await db.select().from(paymentsTable);
    const filtered = status ? all.filter(p => p.status === status) : all;
    const data = filtered.map(p => ({
      ...p,
      amount: parseFloat(p.amount as unknown as string),
      notes: p.notes ?? null,
      verifiedAt: p.verifiedAt ?? null,
    }));
    res.json({ data, total: data.length });
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

router.post("/payments", async (req, res) => {
  try {
    const body = SubmitPaymentBody.parse(req.body);
    const [payment] = await db.insert(paymentsTable).values({
      clearanceRequestId: body.clearanceRequestId,
      amount: String(body.amount),
      method: body.method,
      referenceNumber: body.referenceNumber,
      notes: body.notes ?? null,
      status: "Pending",
    }).returning();
    res.status(201).json({ ...payment, amount: parseFloat(payment.amount as unknown as string), notes: payment.notes ?? null, verifiedAt: payment.verifiedAt ?? null });
  } catch (e) {
    res.status(400).json({ message: String(e) });
  }
});

router.get("/payments/:id", async (req, res) => {
  try {
    const [payment] = await db.select().from(paymentsTable).where(eq(paymentsTable.id, Number(req.params.id)));
    if (!payment) return res.status(404).json({ message: "Payment not found" });
    res.json({ ...payment, amount: parseFloat(payment.amount as unknown as string), notes: payment.notes ?? null, verifiedAt: payment.verifiedAt ?? null });
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

router.post("/payments/:id/verify", async (req, res) => {
  try {
    const [payment] = await db.update(paymentsTable)
      .set({ status: "Verified", verifiedAt: new Date() })
      .where(eq(paymentsTable.id, Number(req.params.id)))
      .returning();
    if (!payment) return res.status(404).json({ message: "Payment not found" });
    // Update clearance request status
    await db.update(clearanceRequestsTable)
      .set({ status: "Payment Verified", updatedAt: new Date() })
      .where(eq(clearanceRequestsTable.id, payment.clearanceRequestId));
    res.json({ ...payment, amount: parseFloat(payment.amount as unknown as string), notes: payment.notes ?? null, verifiedAt: payment.verifiedAt ?? null });
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

export default router;

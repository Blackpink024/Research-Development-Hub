import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { clearanceRequestsTable, usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { CreateClearanceRequestBody, UpdateClearanceRequestBody } from "@workspace/api-zod";

const router: IRouter = Router();

function generateTrackingCode(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(Math.random() * 90000) + 10000;
  return `CRAD-${year}-${rand}`;
}

router.get("/clearance", async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const all = await db.select().from(clearanceRequestsTable);
    const filtered = status ? all.filter(r => r.status === status) : all;
    const offset = (Number(page) - 1) * Number(limit);
    const data = filtered.slice(offset, offset + Number(limit)).map(r => ({
      ...r,
      budget: parseFloat(r.budget as unknown as string),
      adviserId: r.adviserId ?? null,
      adviserName: null,
    }));
    // Enrich adviser names
    const userIds = [...new Set(data.map(r => r.adviserId).filter(Boolean))];
    const advisers = userIds.length ? await db.select().from(usersTable).then(u => u.filter(x => userIds.includes(x.id))) : [];
    const adviserMap = Object.fromEntries(advisers.map(a => [a.id, a.name]));
    const enriched = data.map(r => ({ ...r, adviserName: r.adviserId ? adviserMap[r.adviserId] ?? null : null }));
    res.json({ data: enriched, total: filtered.length, page: Number(page), limit: Number(limit) });
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

router.post("/clearance", async (req, res) => {
  try {
    const body = CreateClearanceRequestBody.parse(req.body);
    const [request] = await db.insert(clearanceRequestsTable).values({
      trackingCode: generateTrackingCode(),
      researcherName: body.researcherName,
      researcherId: body.researcherId,
      department: body.department,
      researchTopic: body.researchTopic,
      description: body.description,
      budget: String(body.budget),
      status: "Pending Payment",
    }).returning();
    res.status(201).json({ ...request, budget: parseFloat(request.budget as unknown as string), adviserId: request.adviserId ?? null, adviserName: null });
  } catch (e) {
    res.status(400).json({ message: String(e) });
  }
});

router.get("/clearance/:id", async (req, res) => {
  try {
    const [request] = await db.select().from(clearanceRequestsTable).where(eq(clearanceRequestsTable.id, Number(req.params.id)));
    if (!request) return res.status(404).json({ message: "Request not found" });
    let adviserName = null;
    if (request.adviserId) {
      const [adviser] = await db.select().from(usersTable).where(eq(usersTable.id, request.adviserId));
      adviserName = adviser?.name ?? null;
    }
    res.json({ ...request, budget: parseFloat(request.budget as unknown as string), adviserId: request.adviserId ?? null, adviserName });
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

router.put("/clearance/:id", async (req, res) => {
  try {
    const body = UpdateClearanceRequestBody.parse(req.body);
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (body.researchTopic !== undefined) updates.researchTopic = body.researchTopic;
    if (body.description !== undefined) updates.description = body.description;
    if (body.budget !== undefined) updates.budget = String(body.budget);
    if (body.status !== undefined) updates.status = body.status;
    const [request] = await db.update(clearanceRequestsTable).set(updates).where(eq(clearanceRequestsTable.id, Number(req.params.id))).returning();
    if (!request) return res.status(404).json({ message: "Request not found" });
    res.json({ ...request, budget: parseFloat(request.budget as unknown as string), adviserId: request.adviserId ?? null, adviserName: null });
  } catch (e) {
    res.status(400).json({ message: String(e) });
  }
});

export default router;

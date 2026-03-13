import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { eventsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { CreateEventBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/events", async (req, res) => {
  try {
    const { type, upcoming } = req.query;
    let all = await db.select().from(eventsTable);
    if (type) all = all.filter(e => e.type === type);
    if (upcoming === "true") all = all.filter(e => new Date(e.date) > new Date());
    const data = all.map(e => ({ ...e, clearanceRequestId: e.clearanceRequestId ?? null }));
    res.json({ data, total: data.length });
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

router.post("/events", async (req, res) => {
  try {
    const body = CreateEventBody.parse(req.body);
    const [event] = await db.insert(eventsTable).values({
      title: body.title,
      description: body.description,
      type: body.type,
      location: body.location,
      date: new Date(body.date),
      clearanceRequestId: body.clearanceRequestId ?? null,
      organizerId: body.organizerId,
      status: "Scheduled",
    }).returning();
    res.status(201).json({ ...event, clearanceRequestId: event.clearanceRequestId ?? null });
  } catch (e) {
    res.status(400).json({ message: String(e) });
  }
});

router.get("/events/:id", async (req, res) => {
  try {
    const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, Number(req.params.id)));
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ ...event, clearanceRequestId: event.clearanceRequestId ?? null });
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

router.put("/events/:id", async (req, res) => {
  try {
    const body = CreateEventBody.parse(req.body);
    const [event] = await db.update(eventsTable).set({
      title: body.title,
      description: body.description,
      type: body.type,
      location: body.location,
      date: new Date(body.date),
      clearanceRequestId: body.clearanceRequestId ?? null,
      organizerId: body.organizerId,
    }).where(eq(eventsTable.id, Number(req.params.id))).returning();
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ ...event, clearanceRequestId: event.clearanceRequestId ?? null });
  } catch (e) {
    res.status(400).json({ message: String(e) });
  }
});

router.delete("/events/:id", async (req, res) => {
  try {
    await db.delete(eventsTable).where(eq(eventsTable.id, Number(req.params.id)));
    res.json({ message: "Event deleted successfully" });
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

export default router;

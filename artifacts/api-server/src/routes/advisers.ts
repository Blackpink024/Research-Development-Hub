import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, clearanceRequestsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { AssignAdviserBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/advisers", async (req, res) => {
  try {
    const advisers = await db.select().from(usersTable).where(eq(usersTable.role, "Adviser"));
    const clearances = await db.select().from(clearanceRequestsTable);
    const data = advisers.map(a => {
      const active = clearances.filter(c => c.adviserId === a.id && c.status === "Under Review").length;
      return {
        id: a.id,
        name: a.name,
        email: a.email,
        department: a.department,
        expertise: a.expertise ?? "",
        activeAssignments: active,
        status: active >= 5 ? "Busy" : "Available",
      };
    });
    res.json({ data, total: data.length });
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

router.post("/advisers/assign", async (req, res) => {
  try {
    const body = AssignAdviserBody.parse(req.body);
    const [clearance] = await db.update(clearanceRequestsTable)
      .set({ adviserId: body.adviserId, status: "Under Review", updatedAt: new Date() })
      .where(eq(clearanceRequestsTable.id, body.clearanceRequestId))
      .returning();
    if (!clearance) return res.status(404).json({ message: "Clearance request not found" });
    const [adviser] = await db.select().from(usersTable).where(eq(usersTable.id, body.adviserId));
    res.json({ ...clearance, budget: parseFloat(clearance.budget as unknown as string), adviserId: clearance.adviserId ?? null, adviserName: adviser?.name ?? null });
  } catch (e) {
    res.status(400).json({ message: String(e) });
  }
});

export default router;

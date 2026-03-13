import { db } from "@workspace/db";
import {
  usersTable,
  clearanceRequestsTable,
  paymentsTable,
  reviewsTable,
  eventsTable,
  notificationsTable,
  auditLogsTable,
} from "@workspace/db/schema";

async function seed() {
  console.log("Seeding CRAD database...");

  // Users
  const users = await db.insert(usersTable).values([
    { name: "Administrator", email: "admin@crad.edu.ph", role: "Admin", department: "Administration", expertise: "System Administration", status: "Active" },
    { name: "Dr. Maria Santos", email: "msantos@crad.edu.ph", role: "Adviser", department: "Computer Science", expertise: "Artificial Intelligence, Machine Learning", status: "Active" },
    { name: "Dr. Jose Reyes", email: "jreyes@crad.edu.ph", role: "Adviser", department: "Engineering", expertise: "Structural Engineering, Materials Science", status: "Active" },
    { name: "Dr. Ana Cruz", email: "acruz@crad.edu.ph", role: "Adviser", department: "Business", expertise: "Business Analytics, Marketing Research", status: "Active" },
    { name: "Juan dela Cruz", email: "jdelacruz@crad.edu.ph", role: "Researcher", department: "Computer Science", expertise: null, status: "Active" },
    { name: "Maria Garcia", email: "mgarcia@crad.edu.ph", role: "Researcher", department: "Engineering", expertise: null, status: "Active" },
    { name: "Pedro Reyes", email: "preyes@crad.edu.ph", role: "Researcher", department: "Business", expertise: null, status: "Active" },
    { name: "Ana Torres", email: "atorres@crad.edu.ph", role: "Staff", department: "Research Office", expertise: null, status: "Active" },
  ]).returning().onConflictDoNothing();
  console.log(`Inserted ${users.length} users`);

  const allUsers = await db.select().from(usersTable);
  const admin = allUsers.find(u => u.role === "Admin");
  const advisers = allUsers.filter(u => u.role === "Adviser");
  const researchers = allUsers.filter(u => u.role === "Researcher");

  if (!admin || advisers.length === 0 || researchers.length === 0) {
    console.log("Seed already exists, skipping...");
    return;
  }

  // Clearance Requests
  const clearances = await db.insert(clearanceRequestsTable).values([
    {
      trackingCode: "CRAD-2026-10001",
      researcherName: researchers[0].name,
      researcherId: researchers[0].id,
      department: researchers[0].department,
      researchTopic: "AI-Based Student Performance Prediction System",
      description: "This research aims to develop an AI model that predicts student academic performance based on historical data and behavioral patterns.",
      budget: "45000",
      status: "Under Review",
      adviserId: advisers[0].id,
    },
    {
      trackingCode: "CRAD-2026-10002",
      researcherName: researchers[1].name,
      researcherId: researchers[1].id,
      department: researchers[1].department,
      researchTopic: "Sustainable Building Materials from Recycled Plastics",
      description: "Investigation of using recycled plastic materials as composite building components to reduce construction costs and environmental impact.",
      budget: "78500",
      status: "Approved",
      adviserId: advisers[1].id,
    },
    {
      trackingCode: "CRAD-2026-10003",
      researcherName: researchers[2].name,
      researcherId: researchers[2].id,
      department: researchers[2].department,
      researchTopic: "Consumer Behavior Analysis in E-Commerce Post-Pandemic",
      description: "Analysis of shifting consumer behaviors in Philippine e-commerce platforms following the COVID-19 pandemic.",
      budget: "32000",
      status: "Pending Payment",
      adviserId: null,
    },
    {
      trackingCode: "CRAD-2026-10004",
      researcherName: researchers[0].name,
      researcherId: researchers[0].id,
      department: researchers[0].department,
      researchTopic: "Blockchain-Based Academic Records Management",
      description: "Development of a decentralized system for secure academic credential verification using blockchain technology.",
      budget: "55000",
      status: "Payment Verified",
      adviserId: null,
    },
    {
      trackingCode: "CRAD-2026-10005",
      researcherName: researchers[1].name,
      researcherId: researchers[1].id,
      department: researchers[1].department,
      researchTopic: "Solar-Powered Water Purification for Rural Areas",
      description: "Design and prototype of a low-cost solar-powered water purification system suitable for off-grid rural communities.",
      budget: "92000",
      status: "Rejected",
      adviserId: advisers[1].id,
    },
  ]).returning();
  console.log(`Inserted ${clearances.length} clearance requests`);

  // Payments
  await db.insert(paymentsTable).values([
    {
      clearanceRequestId: clearances[0].id,
      amount: "2500",
      method: "GCash",
      referenceNumber: "GC2026031101",
      status: "Verified",
      notes: "Processing fee paid via GCash",
      verifiedAt: new Date("2026-03-05T09:30:00"),
    },
    {
      clearanceRequestId: clearances[1].id,
      amount: "2500",
      method: "Bank Transfer",
      referenceNumber: "BT2026020801",
      status: "Verified",
      notes: "Processing fee via BDO transfer",
      verifiedAt: new Date("2026-02-10T14:00:00"),
    },
    {
      clearanceRequestId: clearances[3].id,
      amount: "2500",
      method: "Maya",
      referenceNumber: "MY2026030901",
      status: "Verified",
      notes: null,
      verifiedAt: new Date("2026-03-09T11:00:00"),
    },
    {
      clearanceRequestId: clearances[4].id,
      amount: "2500",
      method: "Credit Card",
      referenceNumber: "CC2026020101",
      status: "Verified",
      notes: null,
      verifiedAt: new Date("2026-02-03T10:00:00"),
    },
  ]);
  console.log("Inserted payments");

  // Reviews
  await db.insert(reviewsTable).values([
    {
      clearanceRequestId: clearances[0].id,
      adviserId: advisers[0].id,
      adviserName: advisers[0].name,
      feedback: "The research proposal is well-structured. The AI methodology needs further elaboration. Please provide more details on the dataset to be used.",
      status: "Revision Required",
      reviewedAt: new Date("2026-03-10T14:00:00"),
    },
    {
      clearanceRequestId: clearances[1].id,
      adviserId: advisers[1].id,
      adviserName: advisers[1].name,
      feedback: "Excellent proposal with clear objectives and methodology. The budget allocation is reasonable and the timeline is achievable. Approved.",
      status: "Approved",
      reviewedAt: new Date("2026-02-20T10:30:00"),
    },
    {
      clearanceRequestId: clearances[4].id,
      adviserId: advisers[1].id,
      adviserName: advisers[1].name,
      feedback: "The proposal lacks sufficient technical documentation and cost justification. The proposed budget exceeds the department cap without proper justification. Please revise and resubmit.",
      status: "Rejected",
      reviewedAt: new Date("2026-02-15T16:00:00"),
    },
  ]);
  console.log("Inserted reviews");

  // Events
  const futureDate1 = new Date();
  futureDate1.setDate(futureDate1.getDate() + 7);
  const futureDate2 = new Date();
  futureDate2.setDate(futureDate2.getDate() + 14);
  const futureDate3 = new Date();
  futureDate3.setDate(futureDate3.getDate() + 21);

  await db.insert(eventsTable).values([
    {
      title: "Research Proposal Defense - AI Performance Prediction",
      description: "Formal defense of the AI-Based Student Performance Prediction research proposal before the panel.",
      type: "Presentation",
      location: "CRAD Conference Room A",
      date: futureDate1,
      clearanceRequestId: clearances[0].id,
      organizerId: admin.id,
      status: "Scheduled",
    },
    {
      title: "Annual Research Symposium 2026",
      description: "Annual gathering of all researchers to present completed and ongoing research projects.",
      type: "Conference",
      location: "University Auditorium",
      date: futureDate2,
      clearanceRequestId: null,
      organizerId: admin.id,
      status: "Scheduled",
    },
    {
      title: "Research Ethics Seminar",
      description: "Mandatory seminar on research ethics, data privacy, and academic integrity for all researchers.",
      type: "Seminar",
      location: "Online (Zoom)",
      date: futureDate3,
      clearanceRequestId: null,
      organizerId: admin.id,
      status: "Scheduled",
    },
    {
      title: "Q1 Clearance Request Submission Deadline",
      description: "Deadline for submitting Q1 2026 research clearance requests.",
      type: "Deadline",
      location: "Research Office",
      date: futureDate3,
      clearanceRequestId: null,
      organizerId: admin.id,
      status: "Scheduled",
    },
  ]);
  console.log("Inserted events");

  // Notifications
  await db.insert(notificationsTable).values([
    { userId: researchers[0].id, title: "Clearance Request Submitted", message: "Your research clearance request CRAD-2026-10001 has been successfully submitted.", type: "clearance", read: true },
    { userId: researchers[0].id, title: "Payment Verified", message: "Your payment for CRAD-2026-10001 has been verified. An adviser will be assigned shortly.", type: "payment", read: true },
    { userId: researchers[0].id, title: "Adviser Assigned", message: `Dr. ${advisers[0].name} has been assigned to review your research proposal.`, type: "adviser", read: false },
    { userId: researchers[0].id, title: "Review Feedback Available", message: "Your adviser has submitted a review for CRAD-2026-10001. Please check the feedback.", type: "review", read: false },
    { userId: researchers[1].id, title: "Research Approved!", message: "Congratulations! Your research proposal CRAD-2026-10002 has been approved.", type: "review", read: false },
    { userId: advisers[0].id, title: "New Assignment", message: "You have been assigned to review a new research proposal: AI-Based Student Performance Prediction.", type: "adviser", read: false },
    { userId: admin.id, title: "Pending Verifications", message: "There are 2 payments pending verification. Please review and process them.", type: "payment", read: false },
    { userId: admin.id, title: "System Reminder", message: "Q1 clearance request deadline is approaching in 21 days.", type: "system", read: false },
  ]);
  console.log("Inserted notifications");

  // Audit logs
  await db.insert(auditLogsTable).values([
    { userId: admin.id, userName: "Administrator", action: "Created User", module: "User Management", details: "Created user account for Juan dela Cruz (Researcher)", ipAddress: "192.168.1.1" },
    { userId: researchers[0].id, userName: researchers[0].name, action: "Submitted Clearance Request", module: "Research Clearance", details: "Submitted clearance request CRAD-2026-10001 for AI-Based Student Performance Prediction", ipAddress: "192.168.1.50" },
    { userId: researchers[0].id, userName: researchers[0].name, action: "Submitted Payment", module: "Payment Management", details: "Submitted payment ₱2,500 via GCash for clearance request CRAD-2026-10001", ipAddress: "192.168.1.50" },
    { userId: admin.id, userName: "Administrator", action: "Verified Payment", module: "Payment Management", details: "Verified payment GC2026031101 for clearance request CRAD-2026-10001", ipAddress: "192.168.1.1" },
    { userId: admin.id, userName: "Administrator", action: "Assigned Adviser", module: "Adviser Assignment", details: `Assigned Dr. ${advisers[0].name} to clearance request CRAD-2026-10001`, ipAddress: "192.168.1.1" },
    { userId: advisers[0].id, userName: advisers[0].name, action: "Submitted Review", module: "Review & Approval", details: "Submitted review for CRAD-2026-10001 with status: Revision Required", ipAddress: "192.168.1.20" },
    { userId: admin.id, userName: "Administrator", action: "Created Event", module: "Events & Scheduling", details: "Scheduled Annual Research Symposium 2026", ipAddress: "192.168.1.1" },
    { userId: researchers[1].id, userName: researchers[1].name, action: "Submitted Clearance Request", module: "Research Clearance", details: "Submitted clearance request CRAD-2026-10002 for Sustainable Building Materials", ipAddress: "192.168.1.51" },
  ]);
  console.log("Inserted audit logs");

  console.log("Seeding complete!");
}

seed().catch(console.error);

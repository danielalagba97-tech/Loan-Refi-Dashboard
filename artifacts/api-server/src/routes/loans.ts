import { Router, type IRouter } from "express";
import { desc, eq, sum, avg, count } from "drizzle-orm";
import { db, loanApplicationsTable, paymentsTable } from "@workspace/db";
import {
  CreateApplicationBody,
  GetApplicationParams,
  GetAmortizationScheduleParams,
  CalculateQuoteBody,
  ListPaymentsQueryParams,
  CreatePaymentBody,
} from "@workspace/api-zod";
import { calculateLoan, buildAmortizationSchedule } from "../lib/loanMath";

const router: IRouter = Router();

function toNum(v: unknown): number {
  return typeof v === "string" ? parseFloat(v) : (v as number);
}

function serializeApp(row: typeof loanApplicationsTable.$inferSelect) {
  return {
    id: row.id,
    fullName: row.fullName,
    relationshipStatus: row.relationshipStatus,
    country: row.country,
    address: row.address,
    email: row.email ?? null,
    phone: row.phone ?? null,
    loanAmount: toNum(row.loanAmount),
    loanType: row.loanType,
    repaymentYears: row.repaymentYears,
    interestRate: toNum(row.interestRate),
    monthlyPayment: toNum(row.monthlyPayment),
    totalPayment: toNum(row.totalPayment),
    totalInterest: toNum(row.totalInterest),
    remainingBalance: toNum(row.remainingBalance),
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

router.get("/applications", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(loanApplicationsTable)
    .orderBy(desc(loanApplicationsTable.createdAt));
  res.json(rows.map(serializeApp));
});

router.post("/applications", async (req, res): Promise<void> => {
  const parsed = CreateApplicationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const d = parsed.data;
  const loanAmount = toNum(d.loanAmount);
  const calc = calculateLoan(loanAmount, d.repaymentYears);

  const [app] = await db
    .insert(loanApplicationsTable)
    .values({
      fullName: d.fullName,
      relationshipStatus: d.relationshipStatus,
      country: d.country,
      address: d.address,
      email: d.email ?? null,
      phone: d.phone ?? null,
      loanAmount: String(loanAmount),
      loanType: d.loanType,
      repaymentYears: d.repaymentYears,
      interestRate: String(calc.interestRate),
      monthlyPayment: String(calc.monthlyPayment),
      totalPayment: String(calc.totalPayment),
      totalInterest: String(calc.totalInterest),
      remainingBalance: String(loanAmount),
      status: "pending",
    })
    .returning();

  res.status(201).json(serializeApp(app));
});

router.get("/applications/:id", async (req, res): Promise<void> => {
  const params = GetApplicationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [app] = await db
    .select()
    .from(loanApplicationsTable)
    .where(eq(loanApplicationsTable.id, params.data.id));

  if (!app) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  res.json(serializeApp(app));
});

router.get("/applications/:id/amortization", async (req, res): Promise<void> => {
  const params = GetAmortizationScheduleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [app] = await db
    .select()
    .from(loanApplicationsTable)
    .where(eq(loanApplicationsTable.id, params.data.id));

  if (!app) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  const loanAmount = toNum(app.loanAmount);
  const entries = buildAmortizationSchedule(loanAmount, app.repaymentYears);

  res.json({
    applicationId: app.id,
    entries,
    monthlyPayment: toNum(app.monthlyPayment),
    totalPayment: toNum(app.totalPayment),
    totalInterest: toNum(app.totalInterest),
  });
});

router.post("/quote", async (req, res): Promise<void> => {
  const parsed = CalculateQuoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const loanAmount = toNum(parsed.data.loanAmount);
  const calc = calculateLoan(loanAmount, parsed.data.repaymentYears);

  res.json({
    loanAmount,
    repaymentYears: parsed.data.repaymentYears,
    interestRate: calc.interestRate,
    monthlyPayment: calc.monthlyPayment,
    totalPayment: calc.totalPayment,
    totalInterest: calc.totalInterest,
  });
});

router.get("/payments", async (req, res): Promise<void> => {
  const query = ListPaymentsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const rows = await db
    .select()
    .from(paymentsTable)
    .where(
      query.data.applicationId != null
        ? eq(paymentsTable.applicationId, query.data.applicationId)
        : undefined,
    )
    .orderBy(desc(paymentsTable.paidAt));

  res.json(
    rows.map((r) => ({
      id: r.id,
      applicationId: r.applicationId,
      amount: toNum(r.amount),
      status: r.status,
      note: r.note ?? null,
      paidAt: r.paidAt.toISOString(),
    })),
  );
});

router.post("/payments", async (req, res): Promise<void> => {
  const parsed = CreatePaymentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [app] = await db
    .select()
    .from(loanApplicationsTable)
    .where(eq(loanApplicationsTable.id, parsed.data.applicationId));

  if (!app) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  const amount = toNum(parsed.data.amount);
  const currentBalance = toNum(app.remainingBalance);
  const newBalance = Math.max(0, currentBalance - amount);

  const [[payment]] = await Promise.all([
    db
      .insert(paymentsTable)
      .values({
        applicationId: parsed.data.applicationId,
        amount: String(amount),
        status: "completed",
        note: parsed.data.note ?? null,
      })
      .returning(),
    db
      .update(loanApplicationsTable)
      .set({
        remainingBalance: String(newBalance),
        status: newBalance === 0 ? "closed" : "active",
      })
      .where(eq(loanApplicationsTable.id, parsed.data.applicationId)),
  ]);

  res.status(201).json({
    id: payment.id,
    applicationId: payment.applicationId,
    amount: toNum(payment.amount),
    status: payment.status,
    note: payment.note ?? null,
    paidAt: payment.paidAt.toISOString(),
  });
});

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const [apps, paymentAggs] = await Promise.all([
    db
      .select()
      .from(loanApplicationsTable)
      .orderBy(desc(loanApplicationsTable.createdAt))
      .limit(5),
    db
      .select({
        totalPaid: sum(paymentsTable.amount),
      })
      .from(paymentsTable),
  ]);

  const [aggs] = await db
    .select({
      totalApplications: count(loanApplicationsTable.id),
      totalBorrowed: sum(loanApplicationsTable.loanAmount),
      avgMonthlyPayment: avg(loanApplicationsTable.monthlyPayment),
    })
    .from(loanApplicationsTable);

  const activeLoans = apps.filter((a) => a.status === "active" || a.status === "approved" || a.status === "pending").length;

  res.json({
    totalApplications: Number(aggs?.totalApplications ?? 0),
    activeLoans,
    totalBorrowed: parseFloat(String(aggs?.totalBorrowed ?? "0")) || 0,
    totalPaid: parseFloat(String(paymentAggs[0]?.totalPaid ?? "0")) || 0,
    avgMonthlyPayment: parseFloat(String(aggs?.avgMonthlyPayment ?? "0")) || 0,
    recentApplications: apps.map(serializeApp),
  });
});

export default router;

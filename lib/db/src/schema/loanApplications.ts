import { pgTable, serial, text, numeric, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const loanApplicationsTable = pgTable("loan_applications", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  relationshipStatus: text("relationship_status").notNull(),
  country: text("country").notNull(),
  address: text("address").notNull(),
  email: text("email"),
  phone: text("phone"),
  loanAmount: numeric("loan_amount", { precision: 14, scale: 2 }).notNull(),
  loanType: text("loan_type").notNull(),
  repaymentYears: integer("repayment_years").notNull(),
  interestRate: numeric("interest_rate", { precision: 6, scale: 4 }).notNull().default("0.10"),
  monthlyPayment: numeric("monthly_payment", { precision: 14, scale: 2 }).notNull(),
  totalPayment: numeric("total_payment", { precision: 14, scale: 2 }).notNull(),
  totalInterest: numeric("total_interest", { precision: 14, scale: 2 }).notNull(),
  remainingBalance: numeric("remaining_balance", { precision: 14, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertLoanApplicationSchema = createInsertSchema(loanApplicationsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertLoanApplication = z.infer<typeof insertLoanApplicationSchema>;
export type LoanApplication = typeof loanApplicationsTable.$inferSelect;

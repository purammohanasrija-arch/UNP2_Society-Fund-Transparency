import {
  pgTable,
  serial,
  text,
  integer,
  doublePrecision,
  timestamp,
  jsonb
} from "drizzle-orm/pg-core";
const users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").notNull().default("RESIDENT"),
  societyId: text("society_id").notNull().default("soc-emerald-greens"),
  flatNumber: text("flat_number"),
  phone: text("phone"),
  passwordHash: text("password_hash"),
  createdAt: timestamp("created_at").defaultNow()
});
const societies = pgTable("societies", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  registrationNumber: text("registration_number").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  pincode: text("pincode").notNull(),
  totalUnits: integer("total_units").notNull(),
  financialYear: text("financial_year").notNull(),
  establishedYear: integer("established_year").notNull(),
  presidentName: text("president_name").notNull(),
  secretaryName: text("secretary_name").notNull(),
  treasurerName: text("treasurer_name").notNull(),
  internalAuditorName: text("internal_auditor_name").notNull(),
  maintenancePerSqFt: doublePrecision("maintenance_per_sq_ft").notNull(),
  defaultDueDayOfMonth: integer("default_due_day_of_month").notNull(),
  lateFeePerMonth: integer("late_fee_per_month").notNull(),
  monthlyTrendsJson: jsonb("monthly_trends_json").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});
const bankAccounts = pgTable("bank_accounts", {
  id: text("id").primaryKey(),
  societyId: text("society_id").references(() => societies.id, { onDelete: "cascade" }).notNull(),
  bankName: text("bank_name").notNull(),
  accountType: text("account_type").notNull(),
  accountNumberMasked: text("account_number_masked").notNull(),
  ifscCode: text("ifsc_code").notNull(),
  branch: text("branch").notNull(),
  currentBalance: doublePrecision("current_balance").notNull(),
  interestRate: text("interest_rate")
});
const budgetCategories = pgTable("budget_categories", {
  id: text("id").primaryKey(),
  societyId: text("society_id").references(() => societies.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  allocatedAnnualBudget: doublePrecision("allocated_annual_budget").notNull(),
  monthlyAverageBudget: doublePrecision("monthly_average_budget").notNull(),
  spentToDate: doublePrecision("spent_to_date").notNull(),
  description: text("description").notNull()
});
const incomeCategories = pgTable("income_categories", {
  id: text("id").primaryKey(),
  societyId: text("society_id").references(() => societies.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  description: text("description").notNull()
});
const residents = pgTable("residents", {
  id: text("id").primaryKey(),
  societyId: text("society_id").references(() => societies.id, { onDelete: "cascade" }).notNull(),
  flatNumber: text("flat_number").notNull(),
  tower: text("tower").notNull(),
  floor: integer("floor").notNull(),
  unitType: text("unit_type").notNull(),
  sqFt: integer("sq_ft").notNull(),
  ownerName: text("owner_name").notNull(),
  tenantName: text("tenant_name"),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  monthlyMaintenance: doublePrecision("monthly_maintenance").notNull(),
  paymentStatus: text("payment_status").notNull(),
  outstandingDues: doublePrecision("outstanding_dues").notNull(),
  lastPaymentDate: text("last_payment_date"),
  advanceBalance: doublePrecision("advance_balance").notNull()
});
const incomeRecords = pgTable("income_records", {
  id: text("id").primaryKey(),
  societyId: text("society_id").references(() => societies.id, { onDelete: "cascade" }).notNull(),
  receiptNumber: text("receipt_number").notNull(),
  source: text("source").notNull(),
  flatNumber: text("flat_number"),
  residentName: text("resident_name"),
  amount: doublePrecision("amount").notNull(),
  baseAmount: doublePrecision("base_amount").notNull(),
  lateFee: doublePrecision("late_fee").notNull(),
  paymentMode: text("payment_mode").notNull(),
  transactionRef: text("transaction_ref").notNull(),
  paymentDate: text("payment_date").notNull(),
  financialMonth: text("financial_month").notNull(),
  financialYear: text("financial_year").notNull(),
  recordedBy: text("recorded_by").notNull(),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow()
});
const expenseRecords = pgTable("expense_records", {
  id: text("id").primaryKey(),
  societyId: text("society_id").references(() => societies.id, { onDelete: "cascade" }).notNull(),
  voucherNumber: text("voucher_number").notNull(),
  category: text("category").notNull(),
  vendorName: text("vendor_name").notNull(),
  vendorContact: text("vendor_contact").notNull(),
  invoiceNumber: text("invoice_number").notNull(),
  amount: doublePrecision("amount").notNull(),
  paymentDate: text("payment_date").notNull(),
  financialMonth: text("financial_month").notNull(),
  financialYear: text("financial_year").notNull(),
  paymentMode: text("payment_mode").notNull(),
  transactionRef: text("transaction_ref").notNull(),
  approvedBy: text("approved_by").notNull(),
  status: text("status").notNull(),
  budgetAllocationCategory: text("budget_allocation_category").notNull(),
  remarks: text("remarks").notNull(),
  invoiceDetailsJson: jsonb("invoice_details_json"),
  createdAt: timestamp("created_at").defaultNow()
});
const auditLogs = pgTable("audit_logs", {
  id: text("id").primaryKey(),
  societyId: text("society_id").references(() => societies.id, { onDelete: "cascade" }).notNull(),
  timestamp: text("timestamp").notNull(),
  action: text("action").notNull(),
  operatorName: text("operator_name").notNull(),
  operatorRole: text("operator_role").notNull(),
  targetReference: text("target_reference").notNull(),
  details: text("details").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});
const reportHistory = pgTable("report_history", {
  id: text("id").primaryKey(),
  societyId: text("society_id").references(() => societies.id, { onDelete: "cascade" }).notNull(),
  generatedAt: text("generated_at").notNull(),
  reportType: text("report_type").notNull(),
  periodLabel: text("period_label").notNull(),
  generatedBy: text("generated_by").notNull(),
  format: text("format").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});
const exportHistory = pgTable("export_history", {
  id: text("id").primaryKey(),
  societyId: text("society_id").references(() => societies.id, { onDelete: "cascade" }).notNull(),
  exportedAt: text("exported_at").notNull(),
  module: text("module").notNull(),
  format: text("format").notNull(),
  recordCount: integer("record_count").notNull(),
  exportedBy: text("exported_by").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});
const inquiries = pgTable("inquiries", {
  id: text("id").primaryKey(),
  societyId: text("society_id").references(() => societies.id, { onDelete: "cascade" }).notNull(),
  flatNumber: text("flat_number").notNull(),
  residentName: text("resident_name").notNull(),
  subject: text("subject").notNull(),
  category: text("category").notNull(),
  message: text("message").notNull(),
  createdAt: text("created_at").notNull(),
  status: text("status").notNull(),
  response: text("response"),
  respondedBy: text("responded_by"),
  respondedAt: text("responded_at")
});
export {
  auditLogs,
  bankAccounts,
  budgetCategories,
  expenseRecords,
  exportHistory,
  incomeCategories,
  incomeRecords,
  inquiries,
  reportHistory,
  residents,
  societies,
  users
};

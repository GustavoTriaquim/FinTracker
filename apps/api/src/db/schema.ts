import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  bigint,
  boolean,
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { authUsers } from "drizzle-orm/supabase";

export const accountType = pgEnum("account_type", ["checking", "cash", "savings", "reserve"]);
export const categoryKind = pgEnum("category_kind", ["income", "expense"]);
export const transactionType = pgEnum("transaction_type", ["income", "expense", "transfer"]);
export const frequency = pgEnum("frequency", ["weekly", "monthly", "yearly"]);

// Colunas presentes em todas as tabelas.
const base = () => ({
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => authUsers.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

const cents = (name: string) => bigint(name, { mode: "number" });

export const accounts = pgTable("accounts", {
  ...base(),
  name: text("name").notNull(),
  type: accountType("type").notNull(),
  openingBalanceCents: cents("opening_balance_cents").notNull().default(0),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
}).enableRLS();

export const creditCards = pgTable(
  "credit_cards",
  {
    ...base(),
    name: text("name").notNull(),
    limitCents: cents("limit_cents").notNull(),
    closingDay: integer("closing_day").notNull(),
    dueDay: integer("due_day").notNull(),
    // "Remover" um cartão é arquivar: o histórico permanece.
    archivedAt: timestamp("archived_at", { withTimezone: true }),
  },
  (t) => [
    check("credit_cards_limit", sql`${t.limitCents} >= 0`),
    check("credit_cards_closing_day", sql`${t.closingDay} between 1 and 31`),
    check("credit_cards_due_day", sql`${t.dueDay} between 1 and 31`),
  ],
).enableRLS();

export const categories = pgTable(
  "categories",
  {
    ...base(),
    name: text("name").notNull(),
    kind: categoryKind("kind").notNull(),
    parentId: uuid("parent_id").references((): AnyPgColumn => categories.id),
    archived: boolean("archived").notNull().default(false),
  },
  (t) => [
    unique("categories_unique_name").on(t.userId, t.parentId, t.kind, t.name).nullsNotDistinct(),
  ],
).enableRLS();

export const recurrences = pgTable(
  "recurrences",
  {
    ...base(),
    description: text("description").notNull(),
    type: transactionType("type").notNull(),
    amountCents: cents("amount_cents").notNull(),
    accountId: uuid("account_id")
      .notNull()
      .references(() => accounts.id),
    categoryId: uuid("category_id").references(() => categories.id),
    frequency: frequency("frequency").notNull(),
    startDate: date("start_date").notNull(),
    endDate: date("end_date"),
  },
  (t) => [
    check("recurrences_amount", sql`${t.amountCents} > 0`),
    check("recurrences_type", sql`${t.type} <> 'transfer'`),
    check("recurrences_period", sql`${t.endDate} is null or ${t.endDate} >= ${t.startDate}`),
  ],
).enableRLS();

export const installmentPlans = pgTable(
  "installment_plans",
  {
    ...base(),
    description: text("description").notNull(),
    totalCents: cents("total_cents").notNull(),
    count: integer("count").notNull(),
    firstDueDate: date("first_due_date").notNull(),
  },
  (t) => [
    check("installment_plans_total", sql`${t.totalCents} > 0`),
    check("installment_plans_count", sql`${t.count} >= 2`),
  ],
).enableRLS();

export const transactions = pgTable(
  "transactions",
  {
    ...base(),
    type: transactionType("type").notNull(),
    description: text("description").notNull(),
    amountCents: cents("amount_cents").notNull(),
    // Origem: uma conta OU um cartão.
    accountId: uuid("account_id").references(() => accounts.id),
    creditCardId: uuid("credit_card_id").references(() => creditCards.id),
    // Destino de transferências: outra conta OU pagamento de fatura.
    transferAccountId: uuid("transfer_account_id").references(() => accounts.id),
    paidCardId: uuid("paid_card_id").references(() => creditCards.id),
    categoryId: uuid("category_id").references(() => categories.id),
    dueDate: date("due_date").notNull(),
    // Vazio = pendente.
    paidDate: date("paid_date"),
    recurrenceId: uuid("recurrence_id").references(() => recurrences.id),
    installmentPlanId: uuid("installment_plan_id").references(() => installmentPlans.id),
    installmentNumber: integer("installment_number"),
    notes: text("notes"),
  },
  (t) => [
    check("transactions_amount", sql`${t.amountCents} > 0`),
    check("transactions_source", sql`num_nonnulls(${t.accountId}, ${t.creditCardId}) = 1`),
    check("transactions_card_only_expense", sql`${t.creditCardId} is null or ${t.type} = 'expense'`),
    check(
      "transactions_destination",
      sql`num_nonnulls(${t.transferAccountId}, ${t.paidCardId}) = case when ${t.type} = 'transfer' then 1 else 0 end`,
    ),
    check("transactions_distinct_accounts", sql`${t.transferAccountId} <> ${t.accountId}`),
    check(
      "transactions_installment",
      sql`num_nonnulls(${t.installmentPlanId}, ${t.installmentNumber}) in (0, 2) and ${t.installmentNumber} >= 1`,
    ),
    unique("transactions_recurrence_date").on(t.recurrenceId, t.dueDate),
    unique("transactions_installment_unique").on(t.installmentPlanId, t.installmentNumber),
    index("transactions_user_due").on(t.userId, t.dueDate),
  ],
).enableRLS();
-- CreateEnum
CREATE TYPE "AuditAction" AS ENUM ('CREATE', 'UPDATE', 'DELETE');

-- AlterTable
ALTER TABLE "Bowl" ALTER COLUMN "id" SET DEFAULT concat('bwl_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Brkt" ALTER COLUMN "id" SET DEFAULT concat('brk_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Brkt_Entry" ALTER COLUMN "id" SET DEFAULT concat('bre_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Div" ALTER COLUMN "id" SET DEFAULT concat('div_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Div_Entry" ALTER COLUMN "id" SET DEFAULT concat('den_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Div_PF" ALTER COLUMN "id" SET DEFAULT concat('dpf_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Elim" ALTER COLUMN "id" SET DEFAULT concat('elm_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Elim_Entry" ALTER COLUMN "id" SET DEFAULT concat('ele_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Elim_PF" ALTER COLUMN "id" SET DEFAULT concat('epf_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Event" ALTER COLUMN "id" SET DEFAULT concat('evt_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Game" ALTER COLUMN "id" SET DEFAULT concat('gam_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Lane" ALTER COLUMN "id" SET DEFAULT concat('lan_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Money" ALTER COLUMN "id" SET DEFAULT concat('pri_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "One_Brkt" ALTER COLUMN "id" SET DEFAULT concat('obk_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Payout" ALTER COLUMN "id" SET DEFAULT concat('pay_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Player" ALTER COLUMN "id" SET DEFAULT concat('ply_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Pot" ALTER COLUMN "id" SET DEFAULT concat('pot_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Pot_Entry" ALTER COLUMN "id" SET DEFAULT concat('pen_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Pot_PF" ALTER COLUMN "id" SET DEFAULT concat('ppf_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Squad" ALTER COLUMN "id" SET DEFAULT concat('sqd_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Stage" ALTER COLUMN "id" SET DEFAULT concat('stg_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "Tmnt" ALTER COLUMN "id" SET DEFAULT concat('tmt_', replace(cast(gen_random_uuid() as text), '-', ''));

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "id" SET DEFAULT concat('usr_', replace(cast(gen_random_uuid() as text), '-', ''));

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL DEFAULT concat('aud_', replace(cast(gen_random_uuid() as text), '-', '')),
    "table_name" TEXT NOT NULL,
    "row_id" TEXT NOT NULL,
    "action" "AuditAction" NOT NULL,
    "user_id" TEXT NOT NULL,
    "user_name" TEXT NOT NULL,
    "old_data" JSONB,
    "new_data" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AuditLog_table_name_row_id_created_at_idx" ON "AuditLog"("table_name", "row_id", "created_at");

-- CreateIndex
CREATE INDEX "AuditLog_user_id_created_at_idx" ON "AuditLog"("user_id", "created_at");

-- ---------------------------------------------------------------
-- Paste this at the END of the migration.sql that Prisma generates
-- ---------------------------------------------------------------

-- only valid audit rows can be inserted
ALTER TABLE "AuditLog"
  ADD CONSTRAINT "AuditLog_id_check"
    CHECK ("id" ~ '^aud_[a-f0-9]{32}$'),
  ADD CONSTRAINT "AuditLog_table_name_check"
    CHECK ("table_name" = 'Bowl'),
  ADD CONSTRAINT "AuditLog_row_id_check"
    CHECK ("row_id" ~ '^bwl_[a-f0-9]{32}$'),
  ADD CONSTRAINT "AuditLog_user_id_check"
    CHECK ("user_id" ~ '^usr_[a-f0-9]{32}$'),
  ADD CONSTRAINT "AuditLog_user_name_check"
    CHECK (length(btrim("user_name")) > 0 AND length("user_name") <= 200),
  ADD CONSTRAINT "AuditLog_old_data_check"
    CHECK (
      CASE WHEN "action" = 'CREATE' THEN "old_data" IS NULL
      ELSE COALESCE("old_data"->>'id' = "row_id", false) END
    ),
  ADD CONSTRAINT "AuditLog_new_data_check"
    CHECK (
      CASE WHEN "action" = 'DELETE' THEN "new_data" IS NULL
      ELSE COALESCE("new_data"->>'id' = "row_id", false) END
    );

-- audit rows can be added, but never changed or deleted
CREATE FUNCTION "audit_log_block_changes"() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'AuditLog rows cannot be changed or deleted';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "AuditLog_block_changes"
  BEFORE UPDATE OR DELETE ON "AuditLog"
  FOR EACH ROW EXECUTE FUNCTION "audit_log_block_changes"();

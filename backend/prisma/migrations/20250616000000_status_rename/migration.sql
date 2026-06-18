-- Rename pipeline status enum values (PostgreSQL)
ALTER TYPE "PipelineStatus" RENAME VALUE 'CONFIRMED' TO 'APPLIED';
ALTER TYPE "PipelineStatus" RENAME VALUE 'DROPPED' TO 'UNINTERESTED';

-- Optional: add university column for partial student records
ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "university" TEXT;
ALTER TABLE "Student" ALTER COLUMN "name" SET DEFAULT 'Unnamed Student';
ALTER TABLE "Student" ALTER COLUMN "phone" SET DEFAULT '';
ALTER TABLE "Student" ALTER COLUMN "program" SET DEFAULT '';

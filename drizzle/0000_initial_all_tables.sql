CREATE TABLE "certificates" (
	"id" serial PRIMARY KEY NOT NULL,
	"verify_id" text NOT NULL,
	"uid" text NOT NULL,
	"product_id" text NOT NULL,
	"display_name" text NOT NULL,
	"course_title" text NOT NULL,
	"issued_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"document_id" text NOT NULL,
	"book_id" text NOT NULL,
	"owner_uid" text,
	"filename" text NOT NULL,
	"mime_type" text DEFAULT 'application/pdf' NOT NULL,
	"byte_length" integer DEFAULT 0 NOT NULL,
	"sha256" text DEFAULT '' NOT NULL,
	"storage_backend" text DEFAULT 'local' NOT NULL,
	"storage_uri" text DEFAULT '' NOT NULL,
	"upload_status" text DEFAULT 'NOT_UPLOADED' NOT NULL,
	"indexing_status" text DEFAULT 'NOT_UPLOADED' NOT NULL,
	"file_search_store_id" text,
	"remote_document_name" text,
	"actual_page_count" integer,
	"last_retrieval_verification_at" timestamp,
	"error_message" text,
	"is_test_fixture" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "documents_document_id_unique" UNIQUE("document_id"),
	CONSTRAINT "documents_book_id_unique" UNIQUE("book_id")
);
--> statement-breakpoint
CREATE TABLE "entitlements" (
	"id" serial PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"product_id" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"provider" text DEFAULT 'manual' NOT NULL,
	"provider_payment_id" text,
	"granted_by" text,
	"granted_at" timestamp DEFAULT now() NOT NULL,
	"revoked_at" timestamp,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "paid_lesson_completions" (
	"id" serial PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"product_id" text NOT NULL,
	"lesson_id" text NOT NULL,
	"completed_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "paid_mock_attempts" (
	"id" text PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"product_id" text NOT NULL,
	"mock_id" text NOT NULL,
	"question_ids" text NOT NULL,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"score_pct" double precision,
	"correct_count" integer,
	"passed" boolean,
	"submitted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "paid_mock_results" (
	"id" serial PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"product_id" text NOT NULL,
	"mock_id" text NOT NULL,
	"score_pct" double precision NOT NULL,
	"pass_percent" double precision,
	"passed" boolean DEFAULT false NOT NULL,
	"recorded_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "paid_processed_webhook_events" (
	"event_id" text PRIMARY KEY NOT NULL,
	"event_type" text NOT NULL,
	"received_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "paid_sales" (
	"id" text PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"email" text,
	"product_id" text NOT NULL,
	"provider" text NOT NULL,
	"provider_order_id" text,
	"provider_payment_id" text,
	"provider_refund_id" text,
	"amount_paise" integer NOT NULL,
	"currency" text DEFAULT 'INR' NOT NULL,
	"status" text DEFAULT 'created' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"paid_at" timestamp,
	"refunded_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "user_study_state" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"uid" text NOT NULL,
	"completed_lessons_json" text DEFAULT '[]' NOT NULL,
	"bookmarks_json" text DEFAULT '{}' NOT NULL,
	"last_read_pages_json" text DEFAULT '{}' NOT NULL,
	"notes_json" text DEFAULT '{}' NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_study_state_uid_unique" UNIQUE("uid")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"email" text NOT NULL,
	"display_name" text,
	"role" text DEFAULT 'student' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_uid_unique" UNIQUE("uid")
);
--> statement-breakpoint
ALTER TABLE "user_study_state" ADD CONSTRAINT "user_study_state_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "certificates_verify_id_unique" ON "certificates" USING btree ("verify_id");--> statement-breakpoint
CREATE UNIQUE INDEX "certificates_uid_product_unique" ON "certificates" USING btree ("uid","product_id");--> statement-breakpoint
CREATE UNIQUE INDEX "entitlements_uid_product_unique" ON "entitlements" USING btree ("uid","product_id");--> statement-breakpoint
CREATE UNIQUE INDEX "paid_lesson_completions_uid_lesson_unique" ON "paid_lesson_completions" USING btree ("uid","product_id","lesson_id");--> statement-breakpoint
CREATE UNIQUE INDEX "paid_sales_provider_order_unique" ON "paid_sales" USING btree ("provider_order_id") WHERE "paid_sales"."provider_order_id" IS NOT NULL;
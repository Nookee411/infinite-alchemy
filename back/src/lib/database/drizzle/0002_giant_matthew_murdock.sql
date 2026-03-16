ALTER TABLE "combinations" RENAME COLUMN "user_id" TO "element_a_id";--> statement-breakpoint
ALTER TABLE "combinations" DROP CONSTRAINT "combinations_user_id_elements_id_fk";
--> statement-breakpoint
ALTER TABLE "combinations" ADD COLUMN "element_b_id" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "combinations" ADD CONSTRAINT "combinations_element_a_id_elements_id_fk" FOREIGN KEY ("element_a_id") REFERENCES "public"."elements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "combinations" ADD CONSTRAINT "combinations_element_b_id_elements_id_fk" FOREIGN KEY ("element_b_id") REFERENCES "public"."elements"("id") ON DELETE no action ON UPDATE no action;
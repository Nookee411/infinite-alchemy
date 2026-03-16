CREATE TABLE "combinations" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "elements" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"emoji" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "combinations" ADD CONSTRAINT "combinations_user_id_elements_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."elements"("id") ON DELETE no action ON UPDATE no action;
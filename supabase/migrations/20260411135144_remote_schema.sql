

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE EXTENSION IF NOT EXISTS "pg_graphql" WITH SCHEMA "graphql";






CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";






CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";






CREATE OR REPLACE FUNCTION "public"."get_user_role"() RETURNS "text"
    LANGUAGE "sql" STABLE SECURITY DEFINER
    AS $$
  -- Assumes public.admins has a column user_id (uuid). Returns 'admin' when present.
  SELECT 'admin' FROM public.admins WHERE user_id = auth.uid() LIMIT 1;
$$;


ALTER FUNCTION "public"."get_user_role"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."rls_auto_enable"() RETURNS "event_trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'pg_catalog'
    AS $$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        EXECUTE format('alter table if exists %s enable row level security', cmd.object_identity);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$$;


ALTER FUNCTION "public"."rls_auto_enable"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_updated_at_column"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_updated_at_column"() OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."admins" (
    "user_id" "uuid" NOT NULL
);


ALTER TABLE "public"."admins" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."dishes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone,
    "title" "text",
    "description" "text",
    "price" numeric,
    "section" "text",
    "image_url" "text",
    "video_url" "text",
    "disabled" boolean DEFAULT false,
    "display_order" integer DEFAULT 0,
    "title_i18n" "jsonb" DEFAULT '{"ca": "", "en": "", "es": ""}'::"jsonb",
    "description_i18n" "jsonb" DEFAULT '{"ca": "", "en": "", "es": ""}'::"jsonb",
    "allergens" "jsonb" DEFAULT '[]'::"jsonb",
    CONSTRAINT "allergens_is_array" CHECK (("jsonb_typeof"("allergens") = 'array'::"text"))
);


ALTER TABLE "public"."dishes" OWNER TO "postgres";


COMMENT ON TABLE "public"."dishes" IS 'Full information about dishes';



COMMENT ON COLUMN "public"."dishes"."allergens" IS 'Array of allergen IDs (EU 14 allergens): gluten, crustaceans, egg, fish, peanuts, soy, dairy, nuts, celery, mustard, sesame, sulfites, lupin, mollusks';



CREATE TABLE IF NOT EXISTS "public"."menu_settings" (
    "id" integer NOT NULL,
    "restaurant_name" "text",
    "show_prices" boolean DEFAULT true NOT NULL,
    "google_review_url" "text",
    "instagram_url" "text",
    "facebook_url" "text",
    "tiktok_url" "text",
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "menu_type" character varying(50) DEFAULT ''::character varying,
    "sections" "jsonb" DEFAULT '[]'::"jsonb"
);


ALTER TABLE "public"."menu_settings" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."user_uploads" (
    "user_id" "uuid" NOT NULL,
    "total_size" bigint DEFAULT 0 NOT NULL,
    "last_upload" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."user_uploads" OWNER TO "postgres";


ALTER TABLE ONLY "public"."admins"
    ADD CONSTRAINT "admins_pkey" PRIMARY KEY ("user_id");



ALTER TABLE ONLY "public"."dishes"
    ADD CONSTRAINT "dishes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."menu_settings"
    ADD CONSTRAINT "menu_settings_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."user_uploads"
    ADD CONSTRAINT "user_uploads_pkey" PRIMARY KEY ("user_id");



CREATE INDEX "idx_admins_user_id" ON "public"."admins" USING "btree" ("user_id");



CREATE INDEX "idx_dishes_description_i18n" ON "public"."dishes" USING "gin" ("description_i18n");



CREATE INDEX "idx_dishes_title_i18n" ON "public"."dishes" USING "gin" ("title_i18n");



CREATE OR REPLACE TRIGGER "update_dishes_updated_at" BEFORE UPDATE ON "public"."dishes" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



ALTER TABLE ONLY "public"."admins"
    ADD CONSTRAINT "admins_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."user_uploads"
    ADD CONSTRAINT "user_uploads_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id");



CREATE POLICY "Admin users can delete dishes" ON "public"."dishes" FOR DELETE TO "authenticated" USING ((((("auth"."jwt"() ->> 'user_metadata'::"text"))::"jsonb" ->> 'is_admin'::"text") = 'true'::"text"));



CREATE POLICY "Admin users can insert dishes" ON "public"."dishes" FOR INSERT TO "authenticated" WITH CHECK ((((("auth"."jwt"() ->> 'user_metadata'::"text"))::"jsonb" ->> 'is_admin'::"text") = 'true'::"text"));



CREATE POLICY "Admin users can update dishes" ON "public"."dishes" FOR UPDATE TO "authenticated" USING (((((("auth"."jwt"() ->> 'user_metadata'::"text"))::"jsonb" ->> 'is_admin'::"text") = 'true'::"text") OR (((("auth"."jwt"() ->> 'user_metadata'::"text"))::"jsonb" ->> 'is_client'::"text") = 'true'::"text"))) WITH CHECK (((((("auth"."jwt"() ->> 'user_metadata'::"text"))::"jsonb" ->> 'is_admin'::"text") = 'true'::"text") OR (((("auth"."jwt"() ->> 'user_metadata'::"text"))::"jsonb" ->> 'is_client'::"text") = 'true'::"text")));



CREATE POLICY "Admins can delete dishes" ON "public"."dishes" FOR DELETE TO "authenticated" USING ((("auth"."jwt"() ->> 'role'::"text") = 'admin'::"text"));



CREATE POLICY "Admins can view dishes" ON "public"."dishes" FOR SELECT TO "authenticated" USING (("public"."get_user_role"() = 'admin'::"text"));



CREATE POLICY "Allow anonymous read dishes" ON "public"."dishes" FOR SELECT USING (true);



CREATE POLICY "Authenticated can update menu settings" ON "public"."menu_settings" TO "authenticated" USING (true) WITH CHECK (true);



CREATE POLICY "Public can read menu settings" ON "public"."menu_settings" FOR SELECT TO "authenticated", "anon" USING (true);



CREATE POLICY "Users can manage their upload data" ON "public"."user_uploads" TO "authenticated" USING (("auth"."uid"() = "user_id")) WITH CHECK (("auth"."uid"() = "user_id"));



ALTER TABLE "public"."admins" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."dishes" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."menu_settings" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."user_uploads" ENABLE ROW LEVEL SECURITY;




ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";


GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";

























































































































































GRANT ALL ON FUNCTION "public"."get_user_role"() TO "service_role";



GRANT ALL ON FUNCTION "public"."rls_auto_enable"() TO "anon";
GRANT ALL ON FUNCTION "public"."rls_auto_enable"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."rls_auto_enable"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "service_role";


















GRANT ALL ON TABLE "public"."admins" TO "anon";
GRANT ALL ON TABLE "public"."admins" TO "authenticated";
GRANT ALL ON TABLE "public"."admins" TO "service_role";



GRANT ALL ON TABLE "public"."dishes" TO "anon";
GRANT ALL ON TABLE "public"."dishes" TO "authenticated";
GRANT ALL ON TABLE "public"."dishes" TO "service_role";



GRANT ALL ON TABLE "public"."menu_settings" TO "anon";
GRANT ALL ON TABLE "public"."menu_settings" TO "authenticated";
GRANT ALL ON TABLE "public"."menu_settings" TO "service_role";



GRANT ALL ON TABLE "public"."user_uploads" TO "anon";
GRANT ALL ON TABLE "public"."user_uploads" TO "authenticated";
GRANT ALL ON TABLE "public"."user_uploads" TO "service_role";









ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";



































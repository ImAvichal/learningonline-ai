-- LOCAL SANDBOX ONLY — schema-level reproduction of the eight learner/payment tables.
-- Derived 2026-12-24 from repository SQL and read-only PostgreSQL catalog metadata.
-- No copied rows, credentials, private records, or remote migrations. Never apply to production.

CREATE TABLE public."users_profile" (
  "id" uuid NOT NULL,
  "email" text NOT NULL,
  "full_name" text,
  "user_type" text DEFAULT 'parents'::text,
  "selected_tier" text DEFAULT 'parents'::text,
  "stripe_customer_id" text,
  "created_at" timestamp with time zone DEFAULT now(),
  "is_admin" boolean DEFAULT false NOT NULL,
  "journey_expires_at" timestamp with time zone,
  "journey_reminder_sent_at" timestamp with time zone
);
ALTER TABLE public."users_profile" ADD CONSTRAINT "users_profile_email_key" UNIQUE (email);
ALTER TABLE public."users_profile" ADD CONSTRAINT "users_profile_pkey" PRIMARY KEY (id);
CREATE INDEX idx_profile_stripe_customer ON public.users_profile USING btree (stripe_customer_id);
CREATE INDEX users_profile_journey_expiry_idx ON public.users_profile USING btree (journey_expires_at);
ALTER TABLE public."users_profile" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_profile_insert_own" ON public."users_profile" AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((auth.uid() = id) AND (COALESCE(is_admin, false) = false) AND (COALESCE(selected_tier, 'free'::text) = 'free'::text) AND (stripe_customer_id IS NULL) AND (journey_expires_at IS NULL) AND (journey_reminder_sent_at IS NULL)));
CREATE POLICY "users_profile_select_own" ON public."users_profile" AS PERMISSIVE FOR SELECT TO authenticated USING ((auth.uid() = id));
CREATE POLICY "users_profile_update_own" ON public."users_profile" AS PERMISSIVE FOR UPDATE TO authenticated USING ((auth.uid() = id)) WITH CHECK ((auth.uid() = id));
REVOKE ALL ON TABLE public."users_profile" FROM PUBLIC, anon, authenticated, service_role;
GRANT REFERENCES, SELECT, TRIGGER ON TABLE public."users_profile" TO anon;
GRANT INSERT, REFERENCES, SELECT, TRIGGER ON TABLE public."users_profile" TO authenticated;
GRANT UPDATE ("full_name", "user_type") ON TABLE public."users_profile" TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."users_profile" TO service_role;

CREATE TABLE public."purchases" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid,
  "tier" text NOT NULL,
  "amount" integer,
  "stripe_session_id" text,
  "payment_status" text DEFAULT 'pending'::text,
  "created_at" timestamp with time zone DEFAULT now(),
  "currency" text,
  "stripe_subscription_id" text,
  "billing_interval" text,
  "region" text
);
ALTER TABLE public."purchases" ADD CONSTRAINT "purchases_pkey" PRIMARY KEY (id);
ALTER TABLE public."purchases" ADD CONSTRAINT "purchases_stripe_session_id_key" UNIQUE (stripe_session_id);
ALTER TABLE public."purchases" ADD CONSTRAINT "purchases_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.users_profile(id) ON DELETE CASCADE;
CREATE INDEX idx_purchases_stripe_session ON public.purchases USING btree (stripe_session_id);
CREATE INDEX idx_purchases_stripe_subscription ON public.purchases USING btree (stripe_subscription_id);
CREATE INDEX idx_purchases_user_status ON public.purchases USING btree (user_id, payment_status);
ALTER TABLE public."purchases" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_own_purchases" ON public."purchases" AS PERMISSIVE FOR SELECT TO public USING ((auth.uid() = user_id));
REVOKE ALL ON TABLE public."purchases" FROM PUBLIC, anon, authenticated, service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."purchases" TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."purchases" TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."purchases" TO service_role;

CREATE TABLE public."course_progress" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid,
  "module_id" text NOT NULL,
  "lesson_id" text NOT NULL,
  "completed" boolean DEFAULT false,
  "created_at" timestamp with time zone DEFAULT now()
);
ALTER TABLE public."course_progress" ADD CONSTRAINT "course_progress_pkey" PRIMARY KEY (id);
ALTER TABLE public."course_progress" ADD CONSTRAINT "course_progress_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.users_profile(id) ON DELETE CASCADE;
ALTER TABLE public."course_progress" ADD CONSTRAINT "course_progress_user_id_lesson_id_key" UNIQUE (user_id, lesson_id);
ALTER TABLE public."course_progress" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_own_progress" ON public."course_progress" AS PERMISSIVE FOR ALL TO public USING ((auth.uid() = user_id));
REVOKE ALL ON TABLE public."course_progress" FROM PUBLIC, anon, authenticated, service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."course_progress" TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."course_progress" TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."course_progress" TO service_role;

CREATE TABLE public."assessment_scores" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid,
  "module_id" text NOT NULL,
  "score" integer,
  "score_category" text,
  "answers_json" text,
  "created_at" timestamp with time zone DEFAULT now()
);
ALTER TABLE public."assessment_scores" ADD CONSTRAINT "assessment_scores_pkey" PRIMARY KEY (id);
ALTER TABLE public."assessment_scores" ADD CONSTRAINT "assessment_scores_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.users_profile(id) ON DELETE CASCADE;
ALTER TABLE public."assessment_scores" ADD CONSTRAINT "assessment_scores_user_id_module_id_key" UNIQUE (user_id, module_id);
ALTER TABLE public."assessment_scores" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_own_scores" ON public."assessment_scores" AS PERMISSIVE FOR ALL TO public USING ((auth.uid() = user_id));
REVOKE ALL ON TABLE public."assessment_scores" FROM PUBLIC, anon, authenticated, service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."assessment_scores" TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."assessment_scores" TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."assessment_scores" TO service_role;

CREATE TABLE public."downloads" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid,
  "resource_id" text NOT NULL,
  "downloaded_at" timestamp with time zone DEFAULT now()
);
ALTER TABLE public."downloads" ADD CONSTRAINT "downloads_pkey" PRIMARY KEY (id);
ALTER TABLE public."downloads" ADD CONSTRAINT "downloads_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.users_profile(id) ON DELETE CASCADE;
CREATE INDEX downloads_user_id_idx ON public.downloads USING btree (user_id);
ALTER TABLE public."downloads" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_own_downloads" ON public."downloads" AS PERMISSIVE FOR ALL TO public USING ((auth.uid() = user_id));
REVOKE ALL ON TABLE public."downloads" FROM PUBLIC, anon, authenticated, service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."downloads" TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."downloads" TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."downloads" TO service_role;

CREATE TABLE public."feedback" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid,
  "course" text,
  "module" text,
  "rating" smallint,
  "feedback_type" text DEFAULT 'general'::text NOT NULL,
  "comments" text,
  "status" text DEFAULT 'new'::text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "lesson" text
);
ALTER TABLE public."feedback" ADD CONSTRAINT "feedback_feedback_type_check" CHECK ((feedback_type = ANY (ARRAY['general'::text, 'rating'::text, 'suggestion'::text, 'bug'::text, 'missing_topic'::text])));
ALTER TABLE public."feedback" ADD CONSTRAINT "feedback_pkey" PRIMARY KEY (id);
ALTER TABLE public."feedback" ADD CONSTRAINT "feedback_rating_check" CHECK (((rating IS NULL) OR ((rating >= 1) AND (rating <= 5))));
ALTER TABLE public."feedback" ADD CONSTRAINT "feedback_status_check" CHECK ((status = ANY (ARRAY['new'::text, 'reviewed'::text, 'actioned'::text, 'archived'::text])));
ALTER TABLE public."feedback" ADD CONSTRAINT "feedback_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE INDEX feedback_course_module_idx ON public.feedback USING btree (course, module, lesson);
CREATE INDEX feedback_created_at_idx ON public.feedback USING btree (created_at DESC);
CREATE INDEX feedback_status_idx ON public.feedback USING btree (status);
CREATE INDEX feedback_user_id_idx ON public.feedback USING btree (user_id);
ALTER TABLE public."feedback" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "feedback_insert_own" ON public."feedback" AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "feedback_select_own" ON public."feedback" AS PERMISSIVE FOR SELECT TO authenticated USING ((( SELECT auth.uid() AS uid) = user_id));
REVOKE ALL ON TABLE public."feedback" FROM PUBLIC, anon, authenticated, service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."feedback" TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."feedback" TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."feedback" TO service_role;

CREATE TABLE public."lesson_feedback" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid,
  "module_id" text NOT NULL,
  "lesson_id" text NOT NULL,
  "rating" text,
  "feedback" text,
  "created_at" timestamp with time zone DEFAULT now()
);
ALTER TABLE public."lesson_feedback" ADD CONSTRAINT "lesson_feedback_pkey" PRIMARY KEY (id);
ALTER TABLE public."lesson_feedback" ADD CONSTRAINT "lesson_feedback_rating_check" CHECK ((rating = ANY (ARRAY['positive'::text, 'negative'::text])));
ALTER TABLE public."lesson_feedback" ADD CONSTRAINT "lesson_feedback_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id);
CREATE INDEX lesson_feedback_user_id_idx ON public.lesson_feedback USING btree (user_id);
ALTER TABLE public."lesson_feedback" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can insert own feedback" ON public."lesson_feedback" AS PERMISSIVE FOR INSERT TO public WITH CHECK ((auth.uid() = user_id));
CREATE POLICY "Users can view own feedback" ON public."lesson_feedback" AS PERMISSIVE FOR SELECT TO public USING ((auth.uid() = user_id));
REVOKE ALL ON TABLE public."lesson_feedback" FROM PUBLIC, anon, authenticated, service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."lesson_feedback" TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."lesson_feedback" TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."lesson_feedback" TO service_role;

CREATE TABLE public."product_events" (
  "id" bigserial NOT NULL,
  "user_id" uuid,
  "event_name" text NOT NULL,
  "region" text,
  "session_id" text,
  "properties" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public."product_events" ADD CONSTRAINT "product_events_pkey" PRIMARY KEY (id);
ALTER TABLE public."product_events" ADD CONSTRAINT "product_events_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE INDEX product_events_created_at_idx ON public.product_events USING btree (created_at DESC);
CREATE INDEX product_events_event_idx ON public.product_events USING btree (event_name, created_at DESC);
CREATE INDEX product_events_region_idx ON public.product_events USING btree (region, created_at DESC);
ALTER TABLE public."product_events" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."product_events" FROM PUBLIC, anon, authenticated, service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."product_events" TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."product_events" TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public."product_events" TO service_role;

REVOKE ALL ON SEQUENCE public.product_events_id_seq FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT, UPDATE, USAGE ON SEQUENCE public.product_events_id_seq TO anon, authenticated, service_role;

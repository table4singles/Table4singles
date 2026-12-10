-- Esquema clonado de producción (generado por scripts/export-schema.py)
set check_function_bodies = false;

create extension if not exists "pgcrypto";

create extension if not exists "uuid-ossp";

create table public."ambassadors" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid not null,
  "status" text default 'active'::text,
  "commission_rate" numeric(4,2) default 5.00,
  "applied_at" timestamp with time zone default now(),
  "referral_code" text
);

create table public."analytics_events" (
  "id" uuid default gen_random_uuid() not null,
  "event_name" text not null,
  "user_id" uuid,
  "metadata" jsonb default '{}'::jsonb,
  "created_at" timestamp with time zone default now()
);

create table public."cities" (
  "id" uuid default extensions.uuid_generate_v4() not null,
  "name" text not null,
  "country" text not null,
  "latitude" double precision,
  "longitude" double precision,
  "active" boolean default true
);

create table public."demand_requests" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid not null,
  "city" text not null,
  "date_pref" date,
  "day_of_week" integer,
  "time_pref" text,
  "cuisine" text,
  "interests" text[] default '{}'::text[],
  "language" text,
  "status" text default 'active'::text not null,
  "created_at" timestamp with time zone default now()
);

create table public."diner_reviews" (
  "id" uuid default extensions.uuid_generate_v4() not null,
  "table_id" uuid not null,
  "reviewer_id" uuid not null,
  "reviewee_id" uuid not null,
  "rating" integer not null,
  "created_at" timestamp with time zone default now()
);

create table public."dining_tables" (
  "id" uuid default extensions.uuid_generate_v4() not null,
  "host_id" uuid not null,
  "restaurant_name" text not null,
  "restaurant_address" text,
  "restaurant_city" text not null,
  "restaurant_country" text default ''::text not null,
  "restaurant_image_url" text,
  "date" date not null,
  "time" time without time zone,
  "max_seats" integer default 6 not null,
  "available_seats" integer default 5 not null,
  "status" text default 'open'::text not null,
  "description" text,
  "cuisine_type" text,
  "languages" text[],
  "deposit_amount" numeric(10,2) default 7.00,
  "created_at" timestamp with time zone default now(),
  "host_reminder_sent" boolean default false,
  "is_active" boolean default true not null,
  "available_until" date,
  "is_special" boolean default false not null,
  "special_guest_name" text,
  "special_guest_bio" text,
  "special_guest_photo_url" text,
  "special_price_by" text default 'restaurant'::text not null
);

create table public."favorites" (
  "id" uuid default extensions.uuid_generate_v4() not null,
  "user_id" uuid not null,
  "restaurant_id" uuid not null,
  "created_at" timestamp with time zone default now()
);

create table public."invitations" (
  "id" uuid default extensions.uuid_generate_v4() not null,
  "table_id" uuid not null,
  "inviter_id" uuid not null,
  "invitee_id" uuid not null,
  "payment_covered" boolean default false,
  "status" text default 'pending'::text not null,
  "created_at" timestamp with time zone default now(),
  "updated_at" timestamp with time zone
);

create table public."messages" (
  "id" uuid default extensions.uuid_generate_v4() not null,
  "table_id" uuid not null,
  "sender_id" uuid not null,
  "content" text not null,
  "created_at" timestamp with time zone default now()
);

create table public."notifications" (
  "id" uuid default extensions.uuid_generate_v4() not null,
  "user_id" uuid not null,
  "type" text not null,
  "title" text not null,
  "body" text default ''::text not null,
  "metadata" jsonb,
  "read" boolean default false,
  "created_at" timestamp with time zone default now()
);

create table public."payments" (
  "id" uuid default extensions.uuid_generate_v4() not null,
  "table_id" uuid not null,
  "user_id" uuid not null,
  "amount" numeric(10,2) not null,
  "stripe_session_id" text,
  "status" text default 'pending'::text,
  "created_at" timestamp with time zone default now()
);

create table public."profiles" (
  "id" uuid not null,
  "display_name" text,
  "bio" text,
  "city" text,
  "country" text,
  "languages" text[] default '{}'::text[],
  "interests" text[] default '{}'::text[],
  "role" text default 'user'::text not null,
  "is_admin" boolean default false,
  "word_penalised" boolean default false,
  "restaurant_name" text,
  "restaurant_cuisine" text,
  "restaurant_description" text,
  "restaurant_website" text,
  "restaurant_phone" text,
  "restaurant_price_range" text default '$$'::text,
  "restaurant_photos" text[] default '{}'::text[],
  "created_at" timestamp with time zone default now(),
  "email" text,
  "full_name" text,
  "street_address" text,
  "province" text,
  "date_of_birth" date,
  "phone" text,
  "instagram" text,
  "onboarding_completed" boolean default false,
  "email_notifications" boolean default true,
  "push_notifications" boolean default true,
  "theme_preference" text default 'light'::text,
  "avatar_url" text,
  "latitude" double precision,
  "longitude" double precision,
  "referred_by" text,
  "restaurant_hours" text,
  "restaurant_total_tables" integer,
  "restaurant_menu_url" text,
  "restaurant_offers" text,
  "restaurant_specialties" text[],
  "restaurant_address" text,
  "stripe_customer_id" text,
  "subscription_status" text,
  "subscription_id" text,
  "show_city" boolean default false not null,
  "show_age" boolean default false not null
);

create table public."push_subscriptions" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid not null,
  "endpoint" text not null,
  "p256dh" text not null,
  "auth" text not null,
  "created_at" timestamp with time zone default now()
);

create table public."referrals" (
  "id" uuid default extensions.uuid_generate_v4() not null,
  "referrer_id" uuid not null,
  "referred_id" uuid,
  "code" text not null,
  "used" boolean default false,
  "created_at" timestamp with time zone default now()
);

create table public."refund_claims" (
  "id" uuid default extensions.uuid_generate_v4() not null,
  "table_id" uuid not null,
  "user_id" uuid,
  "reason" text not null,
  "status" text default 'pending'::text,
  "created_at" timestamp with time zone default now()
);

create table public."reports" (
  "id" uuid default gen_random_uuid() not null,
  "table_id" uuid not null,
  "reporter_id" uuid not null,
  "reported_id" uuid not null,
  "category" text not null,
  "details" text,
  "status" text default 'pending'::text not null,
  "admin_notes" text,
  "created_at" timestamp with time zone default now() not null,
  "reviewed_at" timestamp with time zone
);

create table public."reservation_payments" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid not null,
  "table_id" uuid not null,
  "stripe_session_id" text not null,
  "stripe_payment_intent_id" text,
  "amount" integer default 200 not null,
  "currency" text default 'eur'::text not null,
  "status" text default 'pending'::text not null,
  "created_at" timestamp with time zone default now(),
  "restaurant_amount" integer default 0 not null,
  "fee_amount" integer default 0 not null,
  "payout_status" text default 'none'::text not null,
  "paid_out_at" timestamp with time zone
);

create table public."restaurant_review_replies" (
  "id" uuid default gen_random_uuid() not null,
  "review_id" uuid not null,
  "restaurant_id" uuid not null,
  "reply" text not null,
  "created_at" timestamp with time zone default now()
);

create table public."restaurant_reviews" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid not null,
  "restaurant_id" uuid not null,
  "rating" smallint not null,
  "comment" text,
  "created_at" timestamp with time zone default now()
);

create table public."restaurant_terms_acceptance" (
  "id" uuid default extensions.uuid_generate_v4() not null,
  "restaurant_id" uuid not null,
  "accepted_at" timestamp with time zone default now(),
  "ip_address" text
);

create table public."review_replies" (
  "id" uuid default gen_random_uuid() not null,
  "review_id" uuid not null,
  "restaurant_id" uuid not null,
  "reply" text not null,
  "created_at" timestamp with time zone default now(),
  "updated_at" timestamp with time zone default now()
);

create table public."reviews" (
  "id" uuid default extensions.uuid_generate_v4() not null,
  "table_id" uuid not null,
  "host_id" uuid not null,
  "reviewer_id" uuid not null,
  "rating" integer not null,
  "comment" text,
  "ambiance_rating" integer,
  "food_rating" integer,
  "company_rating" integer,
  "created_at" timestamp with time zone default now()
);

create table public."table_participants" (
  "id" uuid default extensions.uuid_generate_v4() not null,
  "table_id" uuid not null,
  "user_id" uuid not null,
  "status" text default 'pending'::text not null,
  "join_type" text default 'word'::text not null,
  "deposit_paid" boolean default false,
  "created_at" timestamp with time zone default now(),
  "reminder_sent" boolean default false
);

create table public."table_waitlist" (
  "id" uuid default gen_random_uuid() not null,
  "table_id" uuid not null,
  "user_id" uuid not null,
  "status" text default 'waiting'::text not null,
  "created_at" timestamp with time zone default now(),
  "notified_at" timestamp with time zone
);

create table public."vip_cards" (
  "id" uuid default extensions.uuid_generate_v4() not null,
  "user_id" uuid not null,
  "code" text not null,
  "active" boolean default true,
  "created_at" timestamp with time zone default now()
);

alter table ambassadors add constraint "ambassadors_pkey" PRIMARY KEY (id);

alter table ambassadors add constraint "ambassadors_referral_code_key" UNIQUE (referral_code);

alter table ambassadors add constraint "ambassadors_status_check" CHECK ((status = ANY (ARRAY['active'::text, 'inactive'::text])));

alter table ambassadors add constraint "ambassadors_user_id_key" UNIQUE (user_id);

alter table analytics_events add constraint "analytics_events_pkey" PRIMARY KEY (id);

alter table cities add constraint "cities_pkey" PRIMARY KEY (id);

alter table demand_requests add constraint "demand_requests_day_of_week_check" CHECK (((day_of_week >= 0) AND (day_of_week <= 6)));

alter table demand_requests add constraint "demand_requests_pkey" PRIMARY KEY (id);

alter table demand_requests add constraint "demand_requests_status_check" CHECK ((status = ANY (ARRAY['active'::text, 'matched'::text, 'expired'::text, 'cancelled'::text])));

alter table demand_requests add constraint "demand_requests_time_pref_check" CHECK (((time_pref = ANY (ARRAY['midday'::text, 'evening'::text])) OR (time_pref IS NULL)));

alter table diner_reviews add constraint "diner_reviews_check" CHECK ((reviewer_id <> reviewee_id));

alter table diner_reviews add constraint "diner_reviews_pkey" PRIMARY KEY (id);

alter table diner_reviews add constraint "diner_reviews_rating_check" CHECK (((rating >= 1) AND (rating <= 5)));

alter table diner_reviews add constraint "diner_reviews_table_id_reviewer_id_reviewee_id_key" UNIQUE (table_id, reviewer_id, reviewee_id);

alter table dining_tables add constraint "dining_tables_pkey" PRIMARY KEY (id);

alter table dining_tables add constraint "dining_tables_special_price_by_check" CHECK ((special_price_by = ANY (ARRAY['restaurant'::text, 'admin'::text])));

alter table dining_tables add constraint "dining_tables_status_check" CHECK ((status = ANY (ARRAY['open'::text, 'full'::text, 'completed'::text, 'cancelled'::text])));

alter table favorites add constraint "favorites_pkey" PRIMARY KEY (id);

alter table favorites add constraint "favorites_user_id_restaurant_id_key" UNIQUE (user_id, restaurant_id);

alter table invitations add constraint "invitations_pkey" PRIMARY KEY (id);

alter table invitations add constraint "invitations_status_check" CHECK ((status = ANY (ARRAY['pending'::text, 'accepted'::text, 'declined'::text])));

alter table messages add constraint "messages_pkey" PRIMARY KEY (id);

alter table notifications add constraint "notifications_pkey" PRIMARY KEY (id);

alter table payments add constraint "payments_pkey" PRIMARY KEY (id);

alter table profiles add constraint "profiles_pkey" PRIMARY KEY (id);

alter table profiles add constraint "profiles_role_check" CHECK ((role = ANY (ARRAY['user'::text, 'restaurant'::text])));

alter table profiles add constraint "profiles_subscription_status_check" CHECK ((subscription_status = ANY (ARRAY['active'::text, 'trialing'::text, 'past_due'::text, 'canceled'::text, 'incomplete'::text, 'incomplete_expired'::text, 'unpaid'::text])));

alter table profiles add constraint "profiles_theme_preference_check" CHECK ((theme_preference = ANY (ARRAY['light'::text, 'dark'::text])));

alter table push_subscriptions add constraint "push_subscriptions_pkey" PRIMARY KEY (id);

alter table push_subscriptions add constraint "push_subscriptions_user_id_endpoint_key" UNIQUE (user_id, endpoint);

alter table referrals add constraint "referrals_code_key" UNIQUE (code);

alter table referrals add constraint "referrals_pkey" PRIMARY KEY (id);

alter table refund_claims add constraint "refund_claims_pkey" PRIMARY KEY (id);

alter table reports add constraint "reports_category_check" CHECK ((category = ANY (ARRAY['no_show'::text, 'inappropriate_behavior'::text, 'safety_concern'::text, 'other'::text])));

alter table reports add constraint "reports_pkey" PRIMARY KEY (id);

alter table reports add constraint "reports_status_check" CHECK ((status = ANY (ARRAY['pending'::text, 'reviewed'::text, 'dismissed'::text])));

alter table reservation_payments add constraint "reservation_payments_payout_status_check" CHECK ((payout_status = ANY (ARRAY['none'::text, 'pending'::text, 'paid'::text])));

alter table reservation_payments add constraint "reservation_payments_pkey" PRIMARY KEY (id);

alter table reservation_payments add constraint "reservation_payments_status_check" CHECK ((status = ANY (ARRAY['pending'::text, 'paid'::text, 'refunded'::text, 'failed'::text])));

alter table reservation_payments add constraint "reservation_payments_stripe_session_id_key" UNIQUE (stripe_session_id);

alter table restaurant_review_replies add constraint "restaurant_review_replies_pkey" PRIMARY KEY (id);

alter table restaurant_review_replies add constraint "restaurant_review_replies_review_id_key" UNIQUE (review_id);

alter table restaurant_reviews add constraint "restaurant_reviews_pkey" PRIMARY KEY (id);

alter table restaurant_reviews add constraint "restaurant_reviews_rating_check" CHECK (((rating >= 1) AND (rating <= 5)));

alter table restaurant_reviews add constraint "restaurant_reviews_user_id_restaurant_id_key" UNIQUE (user_id, restaurant_id);

alter table restaurant_terms_acceptance add constraint "restaurant_terms_acceptance_pkey" PRIMARY KEY (id);

alter table review_replies add constraint "review_replies_pkey" PRIMARY KEY (id);

alter table review_replies add constraint "review_replies_review_id_key" UNIQUE (review_id);

alter table reviews add constraint "reviews_ambiance_rating_check" CHECK (((ambiance_rating >= 1) AND (ambiance_rating <= 5)));

alter table reviews add constraint "reviews_company_rating_check" CHECK (((company_rating >= 1) AND (company_rating <= 5)));

alter table reviews add constraint "reviews_food_rating_check" CHECK (((food_rating >= 1) AND (food_rating <= 5)));

alter table reviews add constraint "reviews_pkey" PRIMARY KEY (id);

alter table reviews add constraint "reviews_rating_check" CHECK (((rating >= 1) AND (rating <= 5)));

alter table reviews add constraint "reviews_table_id_reviewer_id_key" UNIQUE (table_id, reviewer_id);

alter table table_participants add constraint "table_participants_join_type_check" CHECK ((join_type = ANY (ARRAY['word'::text, 'deposit'::text])));

alter table table_participants add constraint "table_participants_pkey" PRIMARY KEY (id);

alter table table_participants add constraint "table_participants_status_check" CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text])));

alter table table_participants add constraint "table_participants_table_id_user_id_key" UNIQUE (table_id, user_id);

alter table table_waitlist add constraint "table_waitlist_pkey" PRIMARY KEY (id);

alter table table_waitlist add constraint "table_waitlist_status_check" CHECK ((status = ANY (ARRAY['waiting'::text, 'notified'::text, 'joined'::text, 'cancelled'::text])));

alter table table_waitlist add constraint "table_waitlist_table_id_user_id_key" UNIQUE (table_id, user_id);

alter table vip_cards add constraint "vip_cards_code_key" UNIQUE (code);

alter table vip_cards add constraint "vip_cards_pkey" PRIMARY KEY (id);

alter table ambassadors add constraint "ambassadors_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table analytics_events add constraint "analytics_events_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE SET NULL;

alter table demand_requests add constraint "demand_requests_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table diner_reviews add constraint "diner_reviews_reviewee_id_fkey" FOREIGN KEY (reviewee_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table diner_reviews add constraint "diner_reviews_reviewer_id_fkey" FOREIGN KEY (reviewer_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table diner_reviews add constraint "diner_reviews_table_id_fkey" FOREIGN KEY (table_id) REFERENCES dining_tables(id) ON DELETE CASCADE;

alter table dining_tables add constraint "dining_tables_host_id_fkey" FOREIGN KEY (host_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table favorites add constraint "favorites_restaurant_id_fkey" FOREIGN KEY (restaurant_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table favorites add constraint "favorites_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table invitations add constraint "invitations_invitee_id_fkey" FOREIGN KEY (invitee_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table invitations add constraint "invitations_inviter_id_fkey" FOREIGN KEY (inviter_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table invitations add constraint "invitations_table_id_fkey" FOREIGN KEY (table_id) REFERENCES dining_tables(id) ON DELETE CASCADE;

alter table messages add constraint "messages_sender_id_fkey" FOREIGN KEY (sender_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table messages add constraint "messages_table_id_fkey" FOREIGN KEY (table_id) REFERENCES dining_tables(id) ON DELETE CASCADE;

alter table notifications add constraint "notifications_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table payments add constraint "payments_table_id_fkey" FOREIGN KEY (table_id) REFERENCES dining_tables(id) ON DELETE CASCADE;

alter table payments add constraint "payments_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table profiles add constraint "profiles_id_fkey" FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table push_subscriptions add constraint "push_subscriptions_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table referrals add constraint "referrals_referred_id_fkey" FOREIGN KEY (referred_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table referrals add constraint "referrals_referrer_id_fkey" FOREIGN KEY (referrer_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table refund_claims add constraint "refund_claims_table_id_fkey" FOREIGN KEY (table_id) REFERENCES dining_tables(id) ON DELETE CASCADE;

alter table refund_claims add constraint "refund_claims_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table reports add constraint "reports_reported_id_fkey" FOREIGN KEY (reported_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table reports add constraint "reports_reporter_id_fkey" FOREIGN KEY (reporter_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table reports add constraint "reports_table_id_fkey" FOREIGN KEY (table_id) REFERENCES dining_tables(id) ON DELETE CASCADE;

alter table reservation_payments add constraint "reservation_payments_table_id_fkey" FOREIGN KEY (table_id) REFERENCES dining_tables(id) ON DELETE CASCADE;

alter table reservation_payments add constraint "reservation_payments_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table restaurant_review_replies add constraint "restaurant_review_replies_restaurant_id_fkey" FOREIGN KEY (restaurant_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table restaurant_review_replies add constraint "restaurant_review_replies_review_id_fkey" FOREIGN KEY (review_id) REFERENCES restaurant_reviews(id) ON DELETE CASCADE;

alter table restaurant_reviews add constraint "restaurant_reviews_restaurant_id_fkey" FOREIGN KEY (restaurant_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table restaurant_reviews add constraint "restaurant_reviews_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table restaurant_terms_acceptance add constraint "restaurant_terms_acceptance_restaurant_id_fkey" FOREIGN KEY (restaurant_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table review_replies add constraint "review_replies_restaurant_id_fkey" FOREIGN KEY (restaurant_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table review_replies add constraint "review_replies_review_id_fkey" FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE;

alter table reviews add constraint "reviews_host_id_fkey" FOREIGN KEY (host_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table reviews add constraint "reviews_reviewer_id_fkey" FOREIGN KEY (reviewer_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table reviews add constraint "reviews_table_id_fkey" FOREIGN KEY (table_id) REFERENCES dining_tables(id) ON DELETE CASCADE;

alter table table_participants add constraint "table_participants_table_id_fkey" FOREIGN KEY (table_id) REFERENCES dining_tables(id) ON DELETE CASCADE;

alter table table_participants add constraint "table_participants_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table table_waitlist add constraint "table_waitlist_table_id_fkey" FOREIGN KEY (table_id) REFERENCES dining_tables(id) ON DELETE CASCADE;

alter table table_waitlist add constraint "table_waitlist_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table vip_cards add constraint "vip_cards_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

CREATE OR REPLACE FUNCTION public.admin_mark_restaurant_paid(p_restaurant uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_n integer;
begin
  if not coalesce((select is_admin from public.profiles where id = auth.uid()), false) then
    raise exception 'not authorized';
  end if;
  update public.reservation_payments p
     set payout_status = 'paid', paid_out_at = now()
   where p.payout_status = 'pending' and p.status = 'paid'
     and p.table_id in (select id from public.dining_tables
                         where host_id = p_restaurant and date < (now() at time zone 'Europe/Madrid')::date);
  get diagnostics v_n = row_count;
  return v_n;
end $function$;

CREATE OR REPLACE FUNCTION public.admin_refund_claims()
 RETURNS TABLE(id uuid, created_at timestamp with time zone, status text, reason text, diner_name text, restaurant_name text, table_date date, amount_cents integer, payment_status text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce((select pa.is_admin from public.profiles pa where pa.id = auth.uid()), false) then
    raise exception 'not authorized';
  end if;
  return query
    select c.id, c.created_at, coalesce(c.status, 'pending'), c.reason,
           coalesce(pr.full_name, pr.display_name, 'Comensal'),
           t.restaurant_name, t.date,
           p.amount, p.status
      from public.refund_claims c
      left join public.profiles pr on pr.id = c.user_id
      left join public.dining_tables t on t.id = c.table_id
      left join lateral (
        select rp.amount, rp.status from public.reservation_payments rp
         where rp.table_id = c.table_id and rp.user_id = c.user_id and rp.status in ('paid','refunded')
         order by rp.created_at desc limit 1
      ) p on true
     order by (coalesce(c.status, 'pending') = 'pending') desc, c.created_at desc;
end $function$;

CREATE OR REPLACE FUNCTION public.admin_resolve_refund_claim(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce((select is_admin from public.profiles where id = auth.uid()), false) then
    raise exception 'not authorized';
  end if;
  update public.refund_claims set status = 'resolved' where id = p_id;
end $function$;

CREATE OR REPLACE FUNCTION public.admin_restaurant_payouts()
 RETURNS TABLE(restaurant_id uuid, restaurant_name text, bookings bigint, upcoming_cents bigint, due_cents bigint, paid_cents bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce((select is_admin from public.profiles where id = auth.uid()), false) then
    raise exception 'not authorized';
  end if;
  return query
    select t.host_id, max(coalesce(pr.restaurant_name, pr.display_name, t.restaurant_name)), count(*),
           coalesce(sum(p.restaurant_amount) filter (where p.payout_status = 'pending' and t.date >= (now() at time zone 'Europe/Madrid')::date), 0)::bigint,
           coalesce(sum(p.restaurant_amount) filter (where p.payout_status = 'pending' and t.date <  (now() at time zone 'Europe/Madrid')::date), 0)::bigint,
           coalesce(sum(p.restaurant_amount) filter (where p.payout_status = 'paid'), 0)::bigint
    from public.reservation_payments p
    join public.dining_tables t on t.id = p.table_id
    left join public.profiles pr on pr.id = t.host_id
    where p.status = 'paid' and p.restaurant_amount > 0 and p.payout_status in ('pending','paid')
    group by t.host_id
    order by 5 desc;
end $function$;

CREATE OR REPLACE FUNCTION public.cancel_reservation(p_participant_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_participant public.table_participants;
  v_date date;
begin
  select * into v_participant from public.table_participants where id = p_participant_id and user_id = auth.uid();
  if v_participant is null then raise exception 'Reservation not found'; end if;

  select date into v_date from public.dining_tables where id = v_participant.table_id;
  if v_date is not null and v_date < ((now() at time zone 'Europe/Madrid')::date + 1) then
    raise exception 'CANCEL_TOO_LATE';
  end if;

  delete from public.table_participants where id = p_participant_id;

  update public.dining_tables
  set available_seats = least(max_seats, available_seats + 1),
      status = case when status = 'full' then 'open' else status end
  where id = v_participant.table_id;

  update public.reservation_payments
     set payout_status = 'none'
   where table_id = v_participant.table_id and user_id = auth.uid() and payout_status = 'pending';
end;
$function$;

CREATE OR REPLACE FUNCTION public.get_admin_ambassadors()
 RETURNS TABLE(ambassador_user_id uuid, display_name text, email text, commission_rate numeric, status text, restaurants_referred bigint, active_subscriptions bigint, monthly_commission_cts bigint, applied_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_is_admin boolean;
begin
  select is_admin into v_is_admin from profiles where id = auth.uid();
  if not coalesce(v_is_admin, false) then
    raise exception 'No autorizado';
  end if;

  return query
  select
    a.user_id,
    p.display_name,
    p.email,
    a.commission_rate,
    a.status,
    count(distinct r.id) as restaurants_referred,
    count(distinct r.id) filter (where r.subscription_status = 'active') as active_subscriptions,
    (count(distinct r.id) filter (where r.subscription_status = 'active') * 1000 * a.commission_rate / 100)::bigint as monthly_commission_cts,
    a.applied_at
  from ambassadors a
  join profiles p on p.id = a.user_id
  left join profiles r on r.referred_by = a.referral_code and r.role = 'restaurant'
  group by a.user_id, p.display_name, p.email, a.commission_rate, a.status, a.applied_at
  order by a.applied_at desc;
end;
$function$;

CREATE OR REPLACE FUNCTION public.get_admin_restaurants()
 RETURNS TABLE(restaurant_id uuid, restaurant_name text, email text, subscription_status text, active_tables bigint, total_reservations bigint, ambassador_name text, joined_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_is_admin boolean;
begin
  select is_admin into v_is_admin from profiles where id = auth.uid();
  if not coalesce(v_is_admin, false) then
    raise exception 'No autorizado';
  end if;

  return query
  select
    p.id,
    p.restaurant_name,
    p.email,
    p.subscription_status,
    count(distinct dt.id) filter (
      where dt.is_active = true and dt.status != 'cancelled'
    ) as active_tables,
    count(distinct tp.id) filter (
      where tp.status = 'approved'
    ) as total_reservations,
    ref.display_name as ambassador_name,
    p.created_at
  from profiles p
  left join dining_tables dt on dt.host_id = p.id
  left join table_participants tp on tp.table_id = dt.id
  left join ambassadors amb on amb.referral_code = p.referred_by
  left join profiles ref on ref.id = amb.user_id
  where p.role = 'restaurant'
  group by p.id, p.restaurant_name, p.email, p.subscription_status, p.created_at, ref.display_name
  order by p.created_at desc;
end;
$function$;

CREATE OR REPLACE FUNCTION public.get_admin_stats()
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_is_admin boolean;
  result     json;
begin
  select is_admin into v_is_admin from profiles where id = auth.uid();
  if not coalesce(v_is_admin, false) then
    raise exception 'No autorizado';
  end if;

  select json_build_object(
    'total_users',             (select count(*) from profiles where role = 'user'),
    'total_restaurants',       (select count(*) from profiles where role = 'restaurant'),
    'active_subscriptions',    (select count(*) from profiles where subscription_status = 'active'),
    'total_ambassadors',       (select count(*) from ambassadors where status = 'active'),
    'total_reservations',      (select count(*) from table_participants where status = 'approved'),
    'paid_reservations',       (select count(*) from reservation_payments where status = 'paid'),
    'reservation_revenue_cts', (select coalesce(sum(amount), 0) from reservation_payments where status = 'paid'),
    'mrr_cts',                 (select count(*) * 1000 from profiles where subscription_status = 'active')
  ) into result;

  return result;
end;
$function$;

CREATE OR REPLACE FUNCTION public.get_ambassador_by_code(code text)
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT user_id FROM public.ambassadors WHERE referral_code = upper(code) LIMIT 1;
$function$;

CREATE OR REPLACE FUNCTION public.get_ambassador_restaurants(p_ambassador_id uuid)
 RETURNS TABLE(restaurant_id uuid, restaurant_name text, subscription_status text, active_tables bigint, total_reservations bigint, joined_at timestamp with time zone)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_code text;
BEGIN
  -- Obtener el código de referido del embajador
  SELECT referral_code INTO v_code
  FROM public.ambassadors
  WHERE user_id = p_ambassador_id
  LIMIT 1;

  RETURN QUERY
  SELECT
    p.id,
    p.restaurant_name,
    p.subscription_status,
    count(DISTINCT dt.id) FILTER (
      WHERE dt.is_active = true AND dt.status != 'cancelled'
    ) AS active_tables,
    count(DISTINCT tp.id) FILTER (
      WHERE tp.status = 'approved'
    ) AS total_reservations,
    p.created_at
  FROM profiles p
  LEFT JOIN dining_tables dt ON dt.host_id = p.id
  LEFT JOIN table_participants tp ON tp.table_id = dt.id
  WHERE (
    -- Nuevo: código de texto
    (v_code IS NOT NULL AND p.referred_by = v_code)
    OR
    -- Retrocompatibilidad: UUID guardado como texto
    p.referred_by = p_ambassador_id::text
  )
  AND p.role = 'restaurant'
  GROUP BY p.id, p.restaurant_name, p.subscription_status, p.created_at
  ORDER BY p.created_at DESC;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_diner_trust_score(p_user_id uuid)
 RETURNS TABLE(avg_rating numeric, review_count integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
AS $function$
  select coalesce(avg(rating), 0)::numeric(3,2), count(*)::integer
  from public.diner_reviews
  where reviewee_id = p_user_id;
$function$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_referred_by text;
BEGIN
  -- Obtener el código de referido (texto libre)
  v_referred_by := nullif(trim(new.raw_user_meta_data->>'referred_by'), '');

  -- Si se pasa un código que no existe en ambassadors, se ignora
  IF v_referred_by IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.ambassadors WHERE referral_code = upper(v_referred_by)
  ) THEN
    -- Intentar compatibilidad retroactiva: buscar por user_id UUID
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM public.ambassadors WHERE user_id = v_referred_by::uuid
      ) THEN
        v_referred_by := NULL;
      END IF;
    EXCEPTION WHEN others THEN
      v_referred_by := NULL;
    END;
  ELSE
    -- Normalizar a mayúsculas
    v_referred_by := upper(v_referred_by);
  END IF;

  INSERT INTO public.profiles (id, display_name, role, email, referred_by)
  VALUES (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'role', 'user'),
    new.email,
    v_referred_by
  );
  RETURN new;
END;
$function$;

CREATE OR REPLACE FUNCTION public.is_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select coalesce(
    (select is_admin from public.profiles where id = auth.uid() limit 1),
    false
  );
$function$;

CREATE OR REPLACE FUNCTION public.join_table(p_table_id uuid, p_join_type text DEFAULT 'word'::text)
 RETURNS table_participants
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_table public.dining_tables;
  v_participant public.table_participants;
begin
  select * into v_table from public.dining_tables where id = p_table_id for update;

  if v_table is null then
    raise exception 'Table not found';
  end if;
  if v_table.status <> 'open' then
    raise exception 'Table is not open';
  end if;
  if v_table.available_seats <= 0 then
    raise exception 'No seats available';
  end if;
  if v_table.host_id = auth.uid() then
    raise exception 'Host cannot join own table';
  end if;

  insert into public.table_participants (table_id, user_id, status, join_type, deposit_paid)
  values (p_table_id, auth.uid(), 'approved', p_join_type, false)
  returning * into v_participant;

  update public.dining_tables
  set available_seats = available_seats - 1,
      status = case when available_seats - 1 <= 0 then 'full' else 'open' end
  where id = p_table_id;

  return v_participant;
end;
$function$;

CREATE OR REPLACE FUNCTION public.notify_demand_matches()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_match record;
  v_dow int;
begin
  if new.status <> 'open' or new.is_active is distinct from true then
    return new;
  end if;

  v_dow := extract(dow from new.date);

  for v_match in
    select * from public.demand_requests
    where status = 'active'
      and lower(city) = lower(new.restaurant_city)
      and (cuisine is null or new.cuisine_type is null or lower(cuisine) = lower(new.cuisine_type))
      and (date_pref is null or date_pref = new.date)
      and (day_of_week is null or day_of_week = v_dow)
      and (
        time_pref is null
        or (time_pref = 'midday' and new.time >= '12:00:00' and new.time < '17:00:00')
        or (time_pref = 'evening' and new.time >= '17:00:00')
      )
      and (language is null or new.languages is null or language = any(new.languages))
  loop
    insert into public.notifications (user_id, type, title, body, metadata)
    values (
      v_match.user_id,
      'table_match',
      'Hay una mesa que encaja contigo',
      new.restaurant_name || ' · ' || to_char(new.date, 'DD/MM') || ' · ' || new.restaurant_city,
      jsonb_build_object('table_id', new.id, 'demand_request_id', v_match.id, 'restaurant', new.restaurant_name, 'date', new.date, 'city', new.restaurant_city)
    );

    update public.demand_requests set status = 'matched' where id = v_match.id;
  end loop;

  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.notify_invitation_received()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_table public.dining_tables;
  v_inviter_name text;
begin
  select * into v_table from public.dining_tables where id = new.table_id;
  select display_name into v_inviter_name from public.profiles where id = new.inviter_id;
  insert into public.notifications (user_id, type, title, body, metadata)
  values (
    new.invitee_id,
    'invitation',
    'Nueva invitación',
    coalesce(v_inviter_name, 'Alguien') || ' te ha invitado a una mesa en ' || coalesce(v_table.restaurant_name, ''),
    jsonb_build_object('table_id', new.table_id, 'invitation_id', new.id, 'name', v_inviter_name, 'restaurant', v_table.restaurant_name)
  );
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.notify_invitation_response()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_invitee_name text;
begin
  if old.status = 'pending' and new.status in ('accepted', 'declined') then
    select display_name into v_invitee_name from public.profiles where id = new.invitee_id;
    insert into public.notifications (user_id, type, title, body, metadata)
    values (
      new.inviter_id,
      case when new.status = 'accepted' then 'invitation_accepted' else 'invitation_declined' end,
      case when new.status = 'accepted' then 'Invitación aceptada' else 'Invitación rechazada' end,
      coalesce(v_invitee_name, 'Alguien') || case when new.status = 'accepted' then ' ha aceptado tu invitación' else ' ha rechazado tu invitación' end,
      jsonb_build_object('table_id', new.table_id, 'invitation_id', new.id, 'name', v_invitee_name)
    );
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.notify_new_participant()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_table public.dining_tables;
  v_guest_name text;
begin
  select * into v_table from public.dining_tables where id = new.table_id;
  select display_name into v_guest_name from public.profiles where id = new.user_id;
  if v_table.host_id is not null and v_table.host_id <> new.user_id then
    insert into public.notifications (user_id, type, title, body, metadata)
    values (
      v_table.host_id,
      'new_participant',
      'Nuevo comensal',
      coalesce(v_guest_name, 'Alguien') || ' se ha unido a tu mesa en ' || v_table.restaurant_name,
      jsonb_build_object('table_id', v_table.id, 'name', v_guest_name, 'restaurant', v_table.restaurant_name)
    );
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.notify_new_restaurant_review()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  reviewer_name text;
begin
  select nullif(trim(display_name), '') into reviewer_name from public.profiles where id = new.user_id;

  insert into public.notifications (user_id, type, title, body, metadata)
  values (
    new.restaurant_id,
    'new_restaurant_review',
    'Nueva reseña',
    coalesce(reviewer_name, 'Un usuario') || ' te ha valorado con ' || new.rating || ' estrellas',
    jsonb_build_object('restaurant_id', new.restaurant_id, 'review_id', new.id, 'rating', new.rating, 'name', reviewer_name)
  );
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.notify_new_review()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
begin
  insert into public.notifications (user_id, type, title, body, metadata)
  values (
    new.host_id,
    'new_review',
    'Nueva valoración',
    'Has recibido una valoración de ' || new.rating || ' estrellas',
    jsonb_build_object('table_id', new.table_id, 'rating', new.rating)
  );
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.notify_participant_left()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_table  public.dining_tables;
  v_name   text;
begin
  select * into v_table from public.dining_tables where id = old.table_id;
  select display_name into v_name from public.profiles where id = old.user_id;

  if v_table.host_id is not null and v_table.host_id <> old.user_id then
    insert into public.notifications (user_id, type, title, body, metadata)
    values (
      v_table.host_id,
      'participant_left',
      'Un comensal ha cancelado',
      coalesce(v_name, 'Un comensal') || ' ha cancelado su plaza en ' || v_table.restaurant_name,
      jsonb_build_object('table_id', v_table.id, 'name', v_name, 'restaurant', v_table.restaurant_name)
    );
  end if;
  return old;
end;
$function$;

CREATE OR REPLACE FUNCTION public.notify_review_reply()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_restaurant_name  text;
  v_reviewer_user_id uuid;
begin
  select user_id into v_reviewer_user_id from public.restaurant_reviews where id = new.review_id;
  select restaurant_name into v_restaurant_name from public.profiles where id = new.restaurant_id;

  if v_reviewer_user_id is not null and v_reviewer_user_id <> new.restaurant_id then
    insert into public.notifications (user_id, type, title, body, metadata)
    values (
      v_reviewer_user_id,
      'review_reply',
      'Respuesta a tu reseña',
      coalesce(v_restaurant_name, 'El restaurante') || ' ha respondido a tu reseña',
      jsonb_build_object('restaurant_id', new.restaurant_id, 'review_id', new.review_id, 'restaurant', v_restaurant_name)
    );
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.notify_special_guest_proposed()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if new.is_special = true
     and (old.is_special is distinct from new.is_special or old.special_guest_name is distinct from new.special_guest_name)
     and auth.uid() is distinct from new.host_id then
    insert into public.notifications (user_id, type, title, body, metadata)
    values (
      new.host_id,
      'special_guest_proposed',
      'Invitado especial propuesto',
      'Table4Singles ha propuesto un invitado especial para tu mesa' ||
        case when new.special_guest_name is not null then ': ' || new.special_guest_name else '' end,
      jsonb_build_object('table_id', new.id, 'name', new.special_guest_name)
    );
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.notify_table_cancelled()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
begin
  if old.status <> 'cancelled' and new.status = 'cancelled' then
    insert into public.notifications (user_id, type, title, body, metadata)
    select user_id, 'table_cancelled', 'Mesa cancelada',
           'La mesa en ' || new.restaurant_name || ' ha sido cancelada por el anfitrión',
           jsonb_build_object('table_id', new.id, 'restaurant', new.restaurant_name)
    from public.table_participants
    where table_id = new.id;
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.notify_updated_restaurant_review()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  reviewer_name text;
begin
  if old.rating is not distinct from new.rating
     and old.comment is not distinct from new.comment then
    return new;
  end if;

  select nullif(trim(display_name), '') into reviewer_name from public.profiles where id = new.user_id;

  insert into public.notifications (user_id, type, title, body, metadata)
  values (
    new.restaurant_id,
    'updated_restaurant_review',
    'Reseña actualizada',
    coalesce(reviewer_name, 'Un usuario') || ' ha actualizado su valoración a ' || new.rating || ' estrellas',
    jsonb_build_object('restaurant_id', new.restaurant_id, 'review_id', new.id, 'rating', new.rating, 'name', reviewer_name)
  );
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.notify_waitlist_on_seat_freed()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_next record;
begin
  if new.available_seats <= old.available_seats or new.status <> 'open' then
    return new;
  end if;

  select * into v_next
  from public.table_waitlist
  where table_id = new.id and status = 'waiting'
  order by created_at asc
  limit 1;

  if v_next.id is not null then
    update public.table_waitlist set status = 'notified', notified_at = now() where id = v_next.id;

    insert into public.notifications (user_id, type, title, body, metadata)
    values (
      v_next.user_id,
      'waitlist_spot_open',
      '¡Se ha liberado una plaza!',
      'Hay una plaza libre en ' || new.restaurant_name || ' · ' || to_char(new.date, 'DD/MM') || '. Resérvala antes de que se ocupe.',
      jsonb_build_object('table_id', new.id, 'restaurant', new.restaurant_name, 'date', new.date)
    );
  end if;

  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.prevent_role_change()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
  if NEW.role is distinct from OLD.role then
    raise exception 'No se puede cambiar el rol de una cuenta despues de crearla';
  end if;
  return NEW;
end;
$function$;

CREATE OR REPLACE FUNCTION public.remove_participant(p_participant_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_participant public.table_participants;
  v_table       public.dining_tables;
begin
  select * into v_participant from public.table_participants where id = p_participant_id;
  if v_participant is null then raise exception 'Participant not found'; end if;

  select * into v_table from public.dining_tables where id = v_participant.table_id;
  if v_table.host_id <> auth.uid() then raise exception 'Not authorized'; end if;

  delete from public.table_participants where id = p_participant_id;

  update public.dining_tables
  set available_seats = least(max_seats, available_seats + 1),
      status = case when status = 'full' then 'open' else status end
  where id = v_participant.table_id;

  update public.reservation_payments
     set payout_status = 'none'
   where table_id = v_participant.table_id and user_id = v_participant.user_id and payout_status = 'pending';

  insert into public.notifications (user_id, type, title, body, metadata)
  values (
    v_participant.user_id,
    'removed_from_table',
    'Plaza cancelada por el restaurante',
    'El restaurante ha cancelado tu plaza en ' || v_table.restaurant_name,
    jsonb_build_object('table_id', v_table.id, 'restaurant', v_table.restaurant_name)
  );
end;
$function$;

CREATE OR REPLACE FUNCTION public.restaurant_special_earnings()
 RETURNS TABLE(table_id uuid, table_date date, guest_name text, bookings bigint, upcoming_cents bigint, due_cents bigint, paid_cents bigint)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select t.id, t.date, t.special_guest_name, count(*),
         coalesce(sum(p.restaurant_amount) filter (where p.payout_status = 'pending' and t.date >= (now() at time zone 'Europe/Madrid')::date), 0)::bigint,
         coalesce(sum(p.restaurant_amount) filter (where p.payout_status = 'pending' and t.date <  (now() at time zone 'Europe/Madrid')::date), 0)::bigint,
         coalesce(sum(p.restaurant_amount) filter (where p.payout_status = 'paid'), 0)::bigint
  from public.dining_tables t
  join public.reservation_payments p on p.table_id = t.id and p.status = 'paid' and p.restaurant_amount > 0
  where t.host_id = auth.uid() and p.payout_status in ('pending','paid')
  group by t.id, t.date, t.special_guest_name
  order by t.date desc nulls last
$function$;

CREATE OR REPLACE FUNCTION public.rls_auto_enable()
 RETURNS event_trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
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
$function$;

CREATE OR REPLACE FUNCTION public.send_dinner_reminders()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_today date := (now() at time zone 'Europe/Madrid')::date;
  v_hour_ok boolean := (now() at time zone 'Europe/Madrid')::time >= time '10:00';
begin
  -- Comensales (mesas con hora)
  insert into public.notifications (user_id, type, title, body, metadata)
  select tp.user_id, 'reminder_guest', 'Tu cena es mañana',
         'Recuerda tu cena en ' || dt.restaurant_name || ' el ' || to_char(dt.date, 'DD/MM') || ' a las ' || to_char(dt.time, 'HH24:MI'),
         jsonb_build_object('table_id', dt.id, 'restaurant', dt.restaurant_name, 'date', dt.date, 'time', to_char(dt.time, 'HH24:MI'))
  from public.table_participants tp
  join public.dining_tables dt on dt.id = tp.table_id
  where dt.status in ('open', 'full') and dt.time is not null
    and not tp.reminder_sent
    and (dt.date + dt.time) between (now() + interval '23 hours') and (now() + interval '25 hours');

  -- Comensales (mesas sin hora)
  insert into public.notifications (user_id, type, title, body, metadata)
  select tp.user_id, 'reminder_guest', 'Tu cena es mañana',
         'Recuerda tu cena en ' || dt.restaurant_name || ' el ' || to_char(dt.date, 'DD/MM'),
         jsonb_build_object('table_id', dt.id, 'restaurant', dt.restaurant_name, 'date', dt.date)
  from public.table_participants tp
  join public.dining_tables dt on dt.id = tp.table_id
  where dt.status in ('open', 'full') and dt.time is null
    and not tp.reminder_sent
    and v_hour_ok and dt.date = v_today + 1;

  update public.table_participants tp
  set reminder_sent = true
  from public.dining_tables dt
  where dt.id = tp.table_id
    and dt.status in ('open', 'full')
    and not tp.reminder_sent
    and (
      (dt.time is not null and (dt.date + dt.time) between (now() + interval '23 hours') and (now() + interval '25 hours'))
      or (dt.time is null and v_hour_ok and dt.date = v_today + 1)
    );

  -- Restaurante (mesas con hora)
  insert into public.notifications (user_id, type, title, body, metadata)
  select dt.host_id, 'reminder_host', 'Tu mesa es mañana',
         'Mañana recibes comensales en ' || dt.restaurant_name || ' a las ' || to_char(dt.time, 'HH24:MI'),
         jsonb_build_object('table_id', dt.id, 'restaurant', dt.restaurant_name, 'time', to_char(dt.time, 'HH24:MI'))
  from public.dining_tables dt
  where dt.status in ('open', 'full') and dt.time is not null
    and not dt.host_reminder_sent
    and (dt.date + dt.time) between (now() + interval '23 hours') and (now() + interval '25 hours');

  -- Restaurante (mesas sin hora)
  insert into public.notifications (user_id, type, title, body, metadata)
  select dt.host_id, 'reminder_host', 'Tu mesa es mañana',
         'Mañana recibes comensales en ' || dt.restaurant_name,
         jsonb_build_object('table_id', dt.id, 'restaurant', dt.restaurant_name)
  from public.dining_tables dt
  where dt.status in ('open', 'full') and dt.time is null
    and not dt.host_reminder_sent
    and v_hour_ok and dt.date = v_today + 1
    and exists (select 1 from public.table_participants x where x.table_id = dt.id);

  update public.dining_tables dt
  set host_reminder_sent = true
  where dt.status in ('open', 'full')
    and not dt.host_reminder_sent
    and (
      (dt.time is not null and (dt.date + dt.time) between (now() + interval '23 hours') and (now() + interval '25 hours'))
      or (dt.time is null and v_hour_ok and dt.date = v_today + 1
          and exists (select 1 from public.table_participants x where x.table_id = dt.id))
    );
end;
$function$;

CREATE OR REPLACE FUNCTION public.set_review_reply_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
  new.updated_at = now();
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.tg_require_subscription_to_publish()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_role text;
  v_status text;
  v_admin boolean;
begin
  if auth.uid() is null then
    return new;
  end if;
  select role, subscription_status, coalesce(is_admin, false)
    into v_role, v_status, v_admin
    from public.profiles where id = new.host_id;
  if v_admin or v_role is distinct from 'restaurant' then
    return new;
  end if;
  if v_status is null or v_status not in ('active', 'trialing') then
    raise exception 'SUBSCRIPTION_REQUIRED';
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.tg_table_cancelled_refunds()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if new.status = 'cancelled' and old.status is distinct from 'cancelled' then
    insert into public.refund_claims (table_id, user_id, reason, status)
    select p.table_id, p.user_id, 'Mesa cancelada por el restaurante: devolver el pago completo', 'pending'
      from public.reservation_payments p
     where p.table_id = new.id and p.status = 'paid';

    update public.reservation_payments
       set payout_status = 'none'
     where table_id = new.id and payout_status = 'pending';
  end if;
  return new;
end $function$;

CREATE INDEX analytics_events_event_name_idx ON public.analytics_events USING btree (event_name, created_at DESC);

CREATE INDEX analytics_events_user_id_idx ON public.analytics_events USING btree (user_id, created_at DESC);

CREATE INDEX diner_reviews_reviewee_idx ON public.diner_reviews USING btree (reviewee_id);

CREATE INDEX diner_reviews_table_idx ON public.diner_reviews USING btree (table_id);

CREATE INDEX favorites_restaurant_id_idx ON public.favorites USING btree (restaurant_id);

CREATE INDEX favorites_user_id_idx ON public.favorites USING btree (user_id);

CREATE INDEX idx_ambassadors_referral_code ON public.ambassadors USING btree (referral_code);

CREATE INDEX profiles_display_name_idx ON public.profiles USING btree (display_name);

CREATE INDEX profiles_email_idx ON public.profiles USING btree (email);

CREATE INDEX profiles_lat_lng_idx ON public.profiles USING btree (latitude, longitude);

CREATE INDEX profiles_referred_by_idx ON public.profiles USING btree (referred_by);

CREATE INDEX reports_status_idx ON public.reports USING btree (status);

CREATE INDEX reports_table_id_idx ON public.reports USING btree (table_id);

alter table public."ambassadors" enable row level security;

alter table public."analytics_events" enable row level security;

alter table public."cities" enable row level security;

alter table public."demand_requests" enable row level security;

alter table public."diner_reviews" enable row level security;

alter table public."dining_tables" enable row level security;

alter table public."favorites" enable row level security;

alter table public."invitations" enable row level security;

alter table public."messages" enable row level security;

alter table public."notifications" enable row level security;

alter table public."payments" enable row level security;

alter table public."profiles" enable row level security;

alter table public."push_subscriptions" enable row level security;

alter table public."referrals" enable row level security;

alter table public."refund_claims" enable row level security;

alter table public."reports" enable row level security;

alter table public."reservation_payments" enable row level security;

alter table public."restaurant_review_replies" enable row level security;

alter table public."restaurant_reviews" enable row level security;

alter table public."restaurant_terms_acceptance" enable row level security;

alter table public."review_replies" enable row level security;

alter table public."reviews" enable row level security;

alter table public."table_participants" enable row level security;

alter table public."table_waitlist" enable row level security;

alter table public."vip_cards" enable row level security;

create policy "Admin ve todos los embajadores" on public."ambassadors" as permissive for select to public using (is_admin());

create policy "Embajador puede actualizar su propio registro" on public."ambassadors" as permissive for update to public using ((user_id = auth.uid()));

create policy "Embajador puede ver su propio registro" on public."ambassadors" as permissive for select to public using ((user_id = auth.uid()));

create policy "Usuario puede registrarse como embajador" on public."ambassadors" as permissive for insert to public with check ((user_id = auth.uid()));

create policy "Admin ve todos los eventos" on public."analytics_events" as permissive for select to public using (is_admin());

create policy "Cualquiera autenticado inserta sus propios eventos" on public."analytics_events" as permissive for insert to public with check (((auth.uid() = user_id) OR (user_id IS NULL)));

create policy "Restaurante ve sus propios escaneos QR" on public."analytics_events" as permissive for select to public using (((event_name = 'QR_SCAN'::text) AND ((metadata ->> 'restaurant_id'::text) = (auth.uid())::text)));

create policy "Cities are viewable by everyone" on public."cities" as permissive for select to public using (true);

create policy "Admin ve todas las peticiones de demanda" on public."demand_requests" as permissive for select to public using (is_admin());

create policy "Usuario actualiza/cancela sus propias peticiones de demanda" on public."demand_requests" as permissive for update to public using ((user_id = auth.uid()));

create policy "Usuario crea sus propias peticiones de demanda" on public."demand_requests" as permissive for insert to public with check ((user_id = auth.uid()));

create policy "Usuario ve sus propias peticiones de demanda" on public."demand_requests" as permissive for select to public using ((user_id = auth.uid()));

create policy "Co-diners can rate each other after the dinner" on public."diner_reviews" as permissive for insert to public with check (((auth.uid() = reviewer_id) AND (EXISTS ( SELECT 1
   FROM dining_tables dt
  WHERE ((dt.id = diner_reviews.table_id) AND (dt.date <= CURRENT_DATE)))) AND ((EXISTS ( SELECT 1
   FROM table_participants tp
  WHERE ((tp.table_id = diner_reviews.table_id) AND (tp.user_id = diner_reviews.reviewer_id)))) OR (EXISTS ( SELECT 1
   FROM dining_tables dt2
  WHERE ((dt2.id = diner_reviews.table_id) AND (dt2.host_id = diner_reviews.reviewer_id))))) AND ((EXISTS ( SELECT 1
   FROM table_participants tp3
  WHERE ((tp3.table_id = diner_reviews.table_id) AND (tp3.user_id = diner_reviews.reviewee_id)))) OR (EXISTS ( SELECT 1
   FROM dining_tables dt3
  WHERE ((dt3.id = diner_reviews.table_id) AND (dt3.host_id = diner_reviews.reviewee_id)))))));

create policy "Users can view own submitted diner reviews" on public."diner_reviews" as permissive for select to public using ((auth.uid() = reviewer_id));

create policy "Admin puede actualizar cualquier mesa" on public."dining_tables" as permissive for update to public using (is_admin());

create policy "Admin ve todas las mesas" on public."dining_tables" as permissive for select to public using (is_admin());

create policy "Authenticated users can create tables" on public."dining_tables" as permissive for insert to public with check ((auth.uid() = host_id));

create policy "Hosts can update their tables" on public."dining_tables" as permissive for update to public using ((auth.uid() = host_id));

create policy "Tables are viewable by everyone" on public."dining_tables" as permissive for select to public using (true);

create policy "Users can add own favorites" on public."favorites" as permissive for insert to public with check ((auth.uid() = user_id));

create policy "Users can remove own favorites" on public."favorites" as permissive for delete to public using ((auth.uid() = user_id));

create policy "Users can view own favorites" on public."favorites" as permissive for select to public using ((auth.uid() = user_id));

create policy "Hosts and participants can create invitations for their tables" on public."invitations" as permissive for insert to public with check (((auth.uid() = inviter_id) AND ((EXISTS ( SELECT 1
   FROM dining_tables dt
  WHERE ((dt.id = invitations.table_id) AND (dt.host_id = auth.uid())))) OR (EXISTS ( SELECT 1
   FROM table_participants tp
  WHERE ((tp.table_id = invitations.table_id) AND (tp.user_id = auth.uid()) AND (tp.status = 'approved'::text)))))));

create policy "Invitees can update invitations" on public."invitations" as permissive for update to public using ((auth.uid() = invitee_id));

create policy "Users can view their invitations" on public."invitations" as permissive for select to public using (((auth.uid() = inviter_id) OR (auth.uid() = invitee_id)));

create policy "Authenticated users can send messages" on public."messages" as permissive for insert to public with check ((auth.uid() = sender_id));

create policy "Messages are viewable by everyone" on public."messages" as permissive for select to public using (true);

create policy "Users can update own notifications" on public."notifications" as permissive for update to public using ((auth.uid() = user_id));

create policy "Users can view own notifications" on public."notifications" as permissive for select to public using ((auth.uid() = user_id));

create policy "Users can view own payments" on public."payments" as permissive for select to public using ((auth.uid() = user_id));

create policy "Embajador ve restaurantes referidos" on public."profiles" as permissive for select to public using ((referred_by = ( SELECT ambassadors.referral_code
   FROM ambassadors
  WHERE (ambassadors.user_id = auth.uid()))));

create policy "Profiles are viewable by everyone" on public."profiles" as permissive for select to public using (true);

create policy "Users can update own profile" on public."profiles" as permissive for update to public using ((auth.uid() = id));

create policy "Users manage own push subscriptions" on public."push_subscriptions" as permissive for all to public using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

create policy "Users can create refund claims" on public."refund_claims" as permissive for insert to public with check ((auth.uid() = user_id));

create policy "Users can view own refund claims" on public."refund_claims" as permissive for select to public using ((auth.uid() = user_id));

create policy "Admins can update reports" on public."reports" as permissive for update to public using (is_admin());

create policy "Admins can view all reports" on public."reports" as permissive for select to public using (is_admin());

create policy "Hosts can report their participants" on public."reports" as permissive for insert to public with check (((auth.uid() = reporter_id) AND (EXISTS ( SELECT 1
   FROM (dining_tables dt
     JOIN table_participants tp ON ((tp.table_id = dt.id)))
  WHERE ((dt.id = tp.table_id) AND (dt.host_id = auth.uid()) AND (tp.user_id = reports.reported_id))))));

create policy "Participants can report the table host" on public."reports" as permissive for insert to public with check (((auth.uid() = reporter_id) AND (EXISTS ( SELECT 1
   FROM (dining_tables dt
     JOIN table_participants tp ON ((tp.table_id = dt.id)))
  WHERE ((dt.id = tp.table_id) AND (dt.host_id = reports.reported_id) AND (tp.user_id = auth.uid()))))));

create policy "Admin ve todos los pagos" on public."reservation_payments" as permissive for select to public using (is_admin());

create policy "Usuario ve sus propios pagos" on public."reservation_payments" as permissive for select to public using ((user_id = auth.uid()));

create policy "Anyone can read review replies" on public."restaurant_review_replies" as permissive for select to public using (true);

create policy "Restaurant can delete its own reply" on public."restaurant_review_replies" as permissive for delete to public using ((auth.uid() = restaurant_id));

create policy "Restaurant can insert its own reply" on public."restaurant_review_replies" as permissive for insert to public with check ((auth.uid() = restaurant_id));

create policy "Restaurant can update its own reply" on public."restaurant_review_replies" as permissive for update to public using ((auth.uid() = restaurant_id));

create policy "Anyone can read restaurant reviews" on public."restaurant_reviews" as permissive for select to public using (true);

create policy "Authenticated users can insert their own review" on public."restaurant_reviews" as permissive for insert to public with check ((auth.uid() = user_id));

create policy "Users can delete their own review" on public."restaurant_reviews" as permissive for delete to public using ((auth.uid() = user_id));

create policy "Users can update their own review" on public."restaurant_reviews" as permissive for update to public using ((auth.uid() = user_id));

create policy "Public can read review replies" on public."review_replies" as permissive for select to public using (true);

create policy "Restaurant manages own replies" on public."review_replies" as permissive for all to public using ((restaurant_id = auth.uid())) with check ((restaurant_id = auth.uid()));

create policy "Authenticated users can create reviews" on public."reviews" as permissive for insert to public with check ((auth.uid() = reviewer_id));

create policy "Reviews are viewable by everyone" on public."reviews" as permissive for select to public using (true);

create policy "Admin ve todos los participantes" on public."table_participants" as permissive for select to public using (is_admin());

create policy "Authenticated users can join tables" on public."table_participants" as permissive for insert to public with check ((auth.uid() = user_id));

create policy "Participants are viewable by everyone" on public."table_participants" as permissive for select to public using (true);

create policy "Admin ve todas las listas de espera" on public."table_waitlist" as permissive for select to public using (is_admin());

create policy "Anfitrión ve la lista de espera de sus mesas" on public."table_waitlist" as permissive for select to public using ((EXISTS ( SELECT 1
   FROM dining_tables dt
  WHERE ((dt.id = table_waitlist.table_id) AND (dt.host_id = auth.uid())))));

create policy "Usuario cancela su propia entrada en la lista de espera" on public."table_waitlist" as permissive for update to public using ((user_id = auth.uid()));

create policy "Usuario elimina su propia entrada en la lista de espera" on public."table_waitlist" as permissive for delete to public using ((user_id = auth.uid()));

create policy "Usuario se une a la lista de espera" on public."table_waitlist" as permissive for insert to public with check ((user_id = auth.uid()));

create policy "Usuario ve su propia lista de espera" on public."table_waitlist" as permissive for select to public using ((user_id = auth.uid()));

create policy "Anyone can view restaurant photos" on storage."objects" as permissive for select to public using ((bucket_id = 'restaurant-photos'::text));

create policy "Authenticated users can upload restaurant photos" on storage."objects" as permissive for insert to public with check (((bucket_id = 'restaurant-photos'::text) AND (auth.role() = 'authenticated'::text)));

create policy "Users can delete own restaurant photos" on storage."objects" as permissive for delete to public using (((bucket_id = 'restaurant-photos'::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();

CREATE TRIGGER on_dining_table_created_match_demand AFTER INSERT ON public.dining_tables FOR EACH ROW EXECUTE FUNCTION notify_demand_matches();

CREATE TRIGGER on_dining_table_seat_freed AFTER UPDATE ON public.dining_tables FOR EACH ROW EXECUTE FUNCTION notify_waitlist_on_seat_freed();

CREATE TRIGGER on_invitation_created AFTER INSERT ON public.invitations FOR EACH ROW EXECUTE FUNCTION notify_invitation_received();

CREATE TRIGGER on_invitation_updated AFTER UPDATE ON public.invitations FOR EACH ROW EXECUTE FUNCTION notify_invitation_response();

CREATE TRIGGER on_restaurant_review_created AFTER INSERT ON public.restaurant_reviews FOR EACH ROW EXECUTE FUNCTION notify_new_restaurant_review();

CREATE TRIGGER on_restaurant_review_updated AFTER UPDATE ON public.restaurant_reviews FOR EACH ROW EXECUTE FUNCTION notify_updated_restaurant_review();

CREATE TRIGGER on_review_created AFTER INSERT ON public.reviews FOR EACH ROW EXECUTE FUNCTION notify_new_review();

CREATE TRIGGER on_review_reply_created AFTER INSERT ON public.restaurant_review_replies FOR EACH ROW EXECUTE FUNCTION notify_review_reply();

CREATE TRIGGER on_review_reply_updated AFTER UPDATE ON public.restaurant_review_replies FOR EACH ROW WHEN ((old.reply IS DISTINCT FROM new.reply)) EXECUTE FUNCTION notify_review_reply();

CREATE TRIGGER on_table_cancelled AFTER UPDATE ON public.dining_tables FOR EACH ROW EXECUTE FUNCTION notify_table_cancelled();

CREATE TRIGGER on_table_participant_created AFTER INSERT ON public.table_participants FOR EACH ROW EXECUTE FUNCTION notify_new_participant();

CREATE TRIGGER on_table_participant_deleted AFTER DELETE ON public.table_participants FOR EACH ROW EXECUTE FUNCTION notify_participant_left();

CREATE TRIGGER require_subscription_to_publish BEFORE INSERT ON public.dining_tables FOR EACH ROW EXECUTE FUNCTION tg_require_subscription_to_publish();

CREATE TRIGGER review_replies_updated_at BEFORE UPDATE ON public.review_replies FOR EACH ROW EXECUTE FUNCTION set_review_reply_updated_at();

CREATE TRIGGER table_cancelled_refunds AFTER UPDATE OF status ON public.dining_tables FOR EACH ROW EXECUTE FUNCTION tg_table_cancelled_refunds();

CREATE TRIGGER trg_notify_special_guest_proposed AFTER UPDATE ON public.dining_tables FOR EACH ROW EXECUTE FUNCTION notify_special_guest_proposed();

CREATE TRIGGER trg_prevent_role_change BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION prevent_role_change();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('restaurant-photos','restaurant-photos',true,null,null) on conflict (id) do nothing;

alter publication supabase_realtime add table public."dining_tables";

alter publication supabase_realtime add table public."messages";

alter publication supabase_realtime add table public."notifications";

alter publication supabase_realtime add table public."table_participants";

alter publication supabase_realtime add table public."table_waitlist";

create extension if not exists pg_cron;

select cron.schedule('send_dinner_reminders_hourly', '0 * * * *', 'select public.send_dinner_reminders();');

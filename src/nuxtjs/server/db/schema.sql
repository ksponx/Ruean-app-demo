-- Ruean — PostgreSQL schema (spec §5).
-- The running app uses an in-memory store (server/utils/store.ts) seeded with the
-- same shape; this file is the production schema. Amounts are integers in satang.

create extension if not exists "pgcrypto";

-- ---------- enums ----------
create type unit_role          as enum ('owner', 'tenant', 'member');
create type relationship_status as enum ('pending', 'active', 'ended', 'rejected');
create type staff_role_name    as enum ('admin', 'staff');
create type parcel_status      as enum ('pending', 'received');
create type bill_type          as enum ('common_fee', 'water', 'electricity', 'other');
create type bill_status        as enum ('unpaid', 'under_review', 'paid', 'overdue', 'void');
create type payment_method     as enum ('promptpay_qr', 'bank_slip', 'cash');
create type payment_status     as enum ('submitted', 'verified', 'rejected');
create type ticket_location    as enum ('in_unit', 'common_area');
create type ticket_status      as enum ('open', 'assigned', 'in_progress', 'done', 'closed', 'cancelled');
create type paid_by            as enum ('resident', 'juristic');

-- ---------- helpers ----------
create or replace function set_updated_at() returns trigger as $$
begin new.updated_at = now(); return new; end; $$ language plpgsql;

-- ---------- project ----------
create table project (
  id                  uuid primary key default gen_random_uuid(),
  name                text not null,
  address_text        text,
  line_oa_channel_id  text not null,
  liff_id             text not null,
  promptpay_id        text,
  settings            jsonb,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ---------- profile ----------
create table profile (
  id            uuid primary key default gen_random_uuid(),
  line_user_id  text not null unique,
  name          text not null,
  email         text,
  phone         text,
  picture_url   text,
  notify_optout boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------- address (unit) ----------
create table address (
  id             uuid primary key default gen_random_uuid(),
  project_id     uuid not null references project(id) on delete restrict,
  building       text,
  floor          text,
  room_number    text not null,
  address_detail text,
  area_sqm       numeric(10,2),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (project_id, building, room_number)
);

-- ---------- relationship (membership) ----------
create table relationship (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references profile(id) on delete restrict,
  address_id  uuid not null references address(id) on delete restrict,
  role        unit_role not null,
  status      relationship_status not null default 'pending',
  approved_by uuid references profile(id),
  started_at  timestamptz,
  ended_at    timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
-- one live claim per (profile, address)
create unique index relationship_live_uq on relationship (profile_id, address_id)
  where status in ('pending', 'active');

-- ---------- staff_role ----------
create table staff_role (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references project(id) on delete restrict,
  profile_id uuid not null references profile(id) on delete restrict,
  role       staff_role_name not null,
  active     boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, profile_id)
);

-- ---------- parcel ----------
create table parcel (
  id          uuid primary key default gen_random_uuid(),
  address_id  uuid not null references address(id) on delete restrict,
  carrier     text,
  tracking_no text,
  note        text,
  photo_url   text,
  status      parcel_status not null default 'pending',
  arrived_at  timestamptz not null default now(),
  received_at timestamptz,
  received_by uuid references profile(id),
  logged_by   uuid not null references profile(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------- bill ----------
create table bill (
  id         uuid primary key default gen_random_uuid(),
  address_id uuid not null references address(id) on delete restrict,
  type       bill_type not null,
  name       text not null,
  amount     integer not null check (amount >= 0),
  period     date not null,
  due_date   date not null,
  status     bill_status not null default 'unpaid',
  paid_at    timestamptz,
  issued_by  uuid not null references profile(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- one recurring bill per unit/type/month
create unique index bill_recurring_uq on bill (address_id, type, period)
  where type in ('common_fee', 'water', 'electricity');

-- ---------- payment ----------
create table payment (
  id            uuid primary key default gen_random_uuid(),
  bill_id       uuid not null references bill(id) on delete restrict,
  profile_id    uuid not null references profile(id) on delete restrict,
  method        payment_method not null,
  amount        integer not null check (amount >= 0),
  slip_url      text,
  status        payment_status not null default 'submitted',
  reject_reason text,
  paid_at       timestamptz,
  verified_by   uuid references profile(id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------- contractor ----------
create table contractor (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references project(id) on delete restrict,
  name       text not null,
  type       text not null,
  detail     text,
  phone      text not null,
  rating_avg numeric(3,2),
  active     boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- maintenance_ticket ----------
create table maintenance_ticket (
  id              uuid primary key default gen_random_uuid(),
  relationship_id uuid not null references relationship(id) on delete restrict,
  contractor_id   uuid references contractor(id),
  title           text not null,
  detail          text not null,
  photo_urls      text[],
  location        ticket_location not null default 'in_unit',
  status          ticket_status not null default 'open',
  amount          integer,
  paid_by         paid_by,
  scheduled_at    timestamptz,
  rating          integer check (rating between 1 and 5),
  assigned_by     uuid references profile(id),
  closed_by       uuid references profile(id),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ---------- announcement ----------
create table announcement (
  id           uuid primary key default gen_random_uuid(),
  project_id   uuid not null references project(id) on delete restrict,
  title        text not null,
  body         text not null,
  pinned       boolean not null default false,
  published_at timestamptz,
  created_by   uuid not null references profile(id),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------- notification_log ----------
create table notification_log (
  id         uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profile(id) on delete restrict,
  kind       text not null,
  ref_type   text,
  ref_id     uuid,
  sent_at    timestamptz not null default now(),
  ok         boolean not null default true
);

-- ---------- updated_at triggers ----------
do $$ declare t text;
begin
  foreach t in array array['project','profile','address','relationship','staff_role',
    'parcel','bill','payment','contractor','maintenance_ticket','announcement']
  loop
    execute format('create trigger %I_updated before update on %I
      for each row execute function set_updated_at()', t||'_ua', t);
  end loop;
end $$;

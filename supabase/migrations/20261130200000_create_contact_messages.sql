create table public.contact_messages (
  id bigint generated always as identity primary key,
  email text not null check (char_length(email) between 1 and 254),
  first_name text not null check (char_length(first_name) between 1 and 100),
  last_name text not null check (char_length(last_name) between 1 and 100),
  phone text not null check (char_length(phone) between 1 and 30),
  subject text not null check (subject in ('credito', 'informacion', 'otro')),
  message text not null check (char_length(message) between 1 and 5000),
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

revoke all on table public.contact_messages from public, anon, authenticated;
grant insert on table public.contact_messages to service_role;
grant usage, select on sequence public.contact_messages_id_seq to service_role;

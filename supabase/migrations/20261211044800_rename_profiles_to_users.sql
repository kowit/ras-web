-- One row per auth user is called "users", not "profiles".
alter table public.profiles rename to users;
alter index public.profiles_username_key rename to users_username_key;
alter table public.users rename constraint profiles_pkey to users_pkey;
alter table public.users rename constraint profiles_id_fkey to users_id_fkey;

alter policy "Users read their own profile" on public.users rename to "Users read their own row";
alter policy "Users update their own profile" on public.users rename to "Users update their own row";

alter trigger profiles_set_updated_at on public.users rename to users_set_updated_at;

-- The sign-up trigger now writes to public.users.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, username)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'username', ''));
  return new;
end;
$$;

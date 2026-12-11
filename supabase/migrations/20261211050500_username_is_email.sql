-- People register and sign in with their email address.
-- The username is kept and always equals that email; both follow auth.users.email.

update public.users as u
set email = coalesce(a.email, ''),
    username = coalesce(a.email, '')
from auth.users as a
where a.id = u.id;

-- Username and email follow auth.users, so the app cannot write them directly.
drop policy "Users update their own row" on public.users;
revoke update (email) on public.users from authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, username, email)
  values (new.id, coalesce(new.email, ''), coalesce(new.email, ''));
  return new;
end;
$$;

create function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.users
  set username = coalesce(new.email, ''),
      email = coalesce(new.email, '')
  where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

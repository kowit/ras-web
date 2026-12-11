-- Only the app's server may write review results.
--
-- PUSH THIS ONLY AFTER SUPABASE_SECRET_KEY is set wherever the app runs
-- (.env.local and Vercel). With the key set, the server saves through
-- public.save_review with the secret key (src/lib/supabase/admin.ts); without
-- it, the server uses the signed-in user's session, which this migration
-- stops from writing, and saving a module would fail.
--
-- After this, the browser can still create a project (its id and name) and
-- rename it. Status, scores, decisions and answers come only from the server,
-- which recomputes them from the decision trees.

revoke insert, update on public.projects from authenticated;
grant insert (id, name) on public.projects to authenticated;
grant update (name) on public.projects to authenticated;

revoke insert, update, delete on public.project_modules from authenticated;
revoke insert, update, delete on public.module_answers from authenticated;

revoke execute on function public.save_review(uuid, uuid, text, integer, jsonb) from authenticated;
grant execute on function public.save_review(uuid, uuid, text, integer, jsonb) to service_role;

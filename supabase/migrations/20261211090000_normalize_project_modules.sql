-- Normalized review results.
-- A project has one row per review module it has reached (public.project_modules),
-- and each module has one row per answered question (public.module_answers).
-- This replaces the projects.modules and projects.draft JSON columns: their
-- contents are moved into the new tables below, then the columns are dropped.
--
-- Scores and decisions are computed on the server (a Next.js server action that
-- walks the same decision trees as the screen) and saved through
-- public.save_review. 20261211090100_lock_down_review_writes.sql later takes
-- these writes away from the browser's role entirely.

-- ---------------------------------------------------------------------------
-- Projects: the parent row.
-- ---------------------------------------------------------------------------

alter table public.projects
  add column completed_at timestamptz,
  add constraint projects_completed_has_score
    check (status <> 'completed' or score is not null);

update public.projects
set completed_at = updated_at
where status = 'completed';

create index projects_owner_id_updated_at_idx
  on public.projects (owner_id, updated_at desc);

comment on table public.projects is
  'One project under review. Owned by one user; row level security keeps it theirs.';
comment on column public.projects.id is 'The project id.';
comment on column public.projects.owner_id is 'The user who owns the project (auth.users).';
comment on column public.projects.name is 'The project name shown in Projects (1 to 200 characters).';
comment on column public.projects.status is
  'in_progress while modules remain or the review is not completed; completed once the reviewer completes the review.';
comment on column public.projects.score is
  'Preliminary PCR Score: the plain sum of the saved module scores, set when the review is completed. Null before that.';
comment on column public.projects.completed_at is 'When the review was completed.';
comment on column public.projects.created_at is 'When the project was created; Projects lists newest first.';
comment on column public.projects.updated_at is
  'When the project or any of its modules last changed. Every save through public.save_review touches it, so live updates can watch this one table.';

-- ---------------------------------------------------------------------------
-- Project modules: one row per review module per project.
-- ---------------------------------------------------------------------------

create table public.project_modules (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  module_key text not null check (
    module_key in (
      'permits', 'budget', 'geotech', 'environmental', 'construction_docs',
      'contract', 'schedule', 'development_team', 'project_characteristics'
    )
  ),
  position smallint not null,
  status text not null check (status in ('in_progress', 'completed', 'failed')),
  score integer,
  outcome_id text,
  outcome_sentiment text check (outcome_sentiment in ('positive', 'negative')),
  tree_id text not null,
  tree_version text,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint project_modules_project_id_module_key_key unique (project_id, module_key),
  -- The master sequence is locked: each module always sits at the same place.
  constraint project_modules_position_matches_key check (
    position = array_position(
      array[
        'permits', 'budget', 'geotech', 'environmental', 'construction_docs',
        'contract', 'schedule', 'development_team', 'project_characteristics'
      ]::text[],
      module_key
    )
  ),
  -- A draft is not submitted; a saved or failed module is.
  constraint project_modules_submitted_matches_status
    check ((status = 'in_progress') = (submitted_at is null)),
  constraint project_modules_saved_has_score
    check (status = 'in_progress' or score is not null),
  constraint project_modules_failed_has_negative_outcome
    check (status <> 'failed' or (outcome_id is not null and outcome_sentiment = 'negative'))
);

-- At most one unfinished module (the draft) per project.
create unique index project_modules_one_draft_per_project
  on public.project_modules (project_id)
  where status <> 'completed';

-- project_id is indexed by project_modules_project_id_module_key_key (its leading column).

comment on table public.project_modules is
  'One review module of a project: saved, failed, or the draft in progress.';
comment on column public.project_modules.id is 'The module row id.';
comment on column public.project_modules.project_id is 'The project this module belongs to.';
comment on column public.project_modules.module_key is
  'Which review module: permits, budget, geotech, environmental, construction_docs, contract, schedule, development_team or project_characteristics.';
comment on column public.project_modules.position is
  'The module''s place in the locked master sequence, 1 (Permits Review) to 9 (Project Characteristics).';
comment on column public.project_modules.status is
  'in_progress: a draft (Save and exit). completed: submitted and saved. failed: submitted with a negative decision (Module Not Acceptable); its answers stay so the reviewer can resume.';
comment on column public.project_modules.score is
  'The module score: the plain sum of the chosen answers'' scores. The decision''s own score is not added. Null for a draft.';
comment on column public.project_modules.outcome_id is
  'The decision the answers reached (the tree''s final node id). Null for a draft that has not reached one, and for modules moved from the old JSON columns.';
comment on column public.project_modules.outcome_sentiment is
  'The decision''s sentiment from the tree. negative stops the master flow.';
comment on column public.project_modules.tree_id is
  'The decision tree used (its flow_id). Contract Review uses the Construction Documents tree.';
comment on column public.project_modules.tree_version is
  'A fingerprint of the tree''s content when the answers were saved, so they stay readable after the tree changes.';
comment on column public.project_modules.submitted_at is 'When the module was submitted. Null for a draft.';
comment on column public.project_modules.created_at is 'When the module was first saved.';
comment on column public.project_modules.updated_at is 'When the module last changed.';

-- ---------------------------------------------------------------------------
-- Module answers: one row per answered question.
-- ---------------------------------------------------------------------------

create table public.module_answers (
  id uuid primary key default gen_random_uuid(),
  project_module_id uuid not null references public.project_modules (id) on delete cascade,
  position smallint not null check (position >= 1),
  node_id text not null,
  value text not null,
  label text not null,
  score integer not null,
  answered_at timestamptz not null default now(),
  constraint module_answers_project_module_id_position_key unique (project_module_id, position),
  constraint module_answers_project_module_id_node_id_key unique (project_module_id, node_id)
);

-- project_module_id is indexed by module_answers_project_module_id_position_key.

comment on table public.module_answers is
  'One answered question of a module, in the order the reviewer answered along the path.';
comment on column public.module_answers.id is 'The answer row id.';
comment on column public.module_answers.project_module_id is 'The module this answer belongs to.';
comment on column public.module_answers.position is 'The question''s number along the reviewer''s path, from 1.';
comment on column public.module_answers.node_id is 'The question''s id in the decision tree.';
comment on column public.module_answers.value is 'The chosen option''s value in the decision tree.';
comment on column public.module_answers.label is 'The chosen option''s label, as shown to the reviewer.';
comment on column public.module_answers.score is 'The chosen option''s score.';
comment on column public.module_answers.answered_at is 'When this answer was first saved.';

-- ---------------------------------------------------------------------------
-- Row level security: owners only, through the parent project.
-- ---------------------------------------------------------------------------

alter table public.project_modules enable row level security;
alter table public.module_answers enable row level security;

create policy "Users read their own project modules"
  on public.project_modules for select to authenticated
  using (exists (
    select 1 from public.projects p
    where p.id = project_id and p.owner_id = (select auth.uid())
  ));

create policy "Users add their own project modules"
  on public.project_modules for insert to authenticated
  with check (exists (
    select 1 from public.projects p
    where p.id = project_id and p.owner_id = (select auth.uid())
  ));

create policy "Users update their own project modules"
  on public.project_modules for update to authenticated
  using (exists (
    select 1 from public.projects p
    where p.id = project_id and p.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.projects p
    where p.id = project_id and p.owner_id = (select auth.uid())
  ));

create policy "Users delete their own project modules"
  on public.project_modules for delete to authenticated
  using (exists (
    select 1 from public.projects p
    where p.id = project_id and p.owner_id = (select auth.uid())
  ));

create policy "Users read their own module answers"
  on public.module_answers for select to authenticated
  using (exists (
    select 1 from public.project_modules pm
    join public.projects p on p.id = pm.project_id
    where pm.id = project_module_id and p.owner_id = (select auth.uid())
  ));

create policy "Users add their own module answers"
  on public.module_answers for insert to authenticated
  with check (exists (
    select 1 from public.project_modules pm
    join public.projects p on p.id = pm.project_id
    where pm.id = project_module_id and p.owner_id = (select auth.uid())
  ));

create policy "Users delete their own module answers"
  on public.module_answers for delete to authenticated
  using (exists (
    select 1 from public.project_modules pm
    join public.projects p on p.id = pm.project_id
    where pm.id = project_module_id and p.owner_id = (select auth.uid())
  ));

-- Answers are never edited in place: a changed answer is deleted and re-added.
revoke all on public.project_modules, public.module_answers from anon;
revoke update on public.module_answers from authenticated;

create trigger project_modules_set_updated_at
  before update on public.project_modules
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Move the old JSON columns into the new tables, then drop them.
-- ---------------------------------------------------------------------------

create temporary table review_trees (module_key text primary key, position smallint, tree_id text, tree_version text)
  on commit drop;

insert into review_trees values
  ('permits', 1, 'permits_review_v1', '54835178'),
  ('budget', 2, 'budget_review_v1', '3a5625f0'),
  ('geotech', 3, 'geotechnical_review_v1', 'e2cf6d15'),
  ('environmental', 4, 'environmental_review_v1', '1f5bbf6d'),
  ('construction_docs', 5, 'cd_review_v1', '61bc10e6'),
  ('contract', 6, 'cd_review_v1', '61bc10e6'),
  ('schedule', 7, 'schedule_review_v1', '80cdff8e'),
  ('development_team', 8, 'development_team_review_v1', '4c6269fb'),
  ('project_characteristics', 9, 'project_characteristics_v1', '158208a6');

-- Saved modules.
insert into public.project_modules
  (project_id, module_key, position, status, score, tree_id, tree_version, submitted_at, created_at, updated_at)
select p.id, t.module_key, t.position, 'completed', (m ->> 'score')::integer,
       t.tree_id, t.tree_version, p.updated_at, p.updated_at, p.updated_at
from public.projects p
cross join lateral jsonb_array_elements(p.modules) as m
join review_trees t on t.module_key = m ->> 'moduleKey'
on conflict (project_id, module_key) do nothing;

insert into public.module_answers
  (project_module_id, position, node_id, value, label, score, answered_at)
select pm.id, a.ordinality, a.answer ->> 'nodeId', a.answer ->> 'value',
       coalesce(a.answer ->> 'label', ''), coalesce((a.answer ->> 'score')::integer, 0), pm.submitted_at
from public.projects p
cross join lateral jsonb_array_elements(p.modules) as m
cross join lateral jsonb_array_elements(m -> 'answers') with ordinality as a (answer, ordinality)
join public.project_modules pm on pm.project_id = p.id and pm.module_key = m ->> 'moduleKey'
on conflict do nothing;

-- Drafts (only on projects still in progress, and only for modules not already saved).
insert into public.project_modules
  (project_id, module_key, position, status, tree_id, tree_version, created_at, updated_at)
select p.id, t.module_key, t.position, 'in_progress', t.tree_id, t.tree_version, p.updated_at, p.updated_at
from public.projects p
join review_trees t on t.module_key = p.draft ->> 'moduleKey'
where p.status = 'in_progress'
  and jsonb_array_length(coalesce(p.draft -> 'flow' -> 'history', '[]'::jsonb)) > 0
on conflict do nothing;

insert into public.module_answers
  (project_module_id, position, node_id, value, label, score, answered_at)
select pm.id, a.ordinality, a.answer ->> 'nodeId', a.answer ->> 'value',
       coalesce(a.answer ->> 'label', ''), coalesce((a.answer ->> 'score')::integer, 0), pm.updated_at
from public.projects p
cross join lateral jsonb_array_elements(p.draft -> 'flow' -> 'history') with ordinality as a (answer, ordinality)
join public.project_modules pm
  on pm.project_id = p.id and pm.module_key = p.draft ->> 'moduleKey' and pm.status = 'in_progress'
where p.draft is not null
on conflict do nothing;

alter table public.projects
  drop column modules,
  drop column draft;

-- ---------------------------------------------------------------------------
-- Saving a review: one call, one transaction.
-- ---------------------------------------------------------------------------

-- Saves the project's status and score and, when given, one module with its
-- answers. Called only by the app's server after it has checked the session
-- and recomputed every score from the decision trees. p_owner_id is the
-- verified user: the project must be theirs. Returns the project's new
-- updated_at.
create function public.save_review(
  p_owner_id uuid,
  p_project_id uuid,
  p_project_status text,
  p_project_score integer,
  p_module jsonb default null
)
returns timestamptz
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_module_id uuid;
  v_updated_at timestamptz;
begin
  update public.projects
  set status = p_project_status,
      score = p_project_score,
      completed_at = case when p_project_status = 'completed' then coalesce(completed_at, now()) end
  where id = p_project_id and owner_id = p_owner_id
  returning updated_at into v_updated_at;

  if not found then
    raise exception 'Project % not found', p_project_id using errcode = 'P0002';
  end if;

  -- One unfinished module per project; a completed review keeps none.
  delete from public.project_modules
  where project_id = p_project_id
    and status <> 'completed'
    and (p_project_status = 'completed'
         or module_key <> p_module ->> 'module_key');

  if p_module is null then
    return v_updated_at;
  end if;

  insert into public.project_modules
    (project_id, module_key, position, status, score, outcome_id, outcome_sentiment, tree_id, tree_version, submitted_at)
  values (
    p_project_id,
    p_module ->> 'module_key',
    (p_module ->> 'position')::smallint,
    p_module ->> 'status',
    (p_module ->> 'score')::integer,
    p_module ->> 'outcome_id',
    p_module ->> 'outcome_sentiment',
    p_module ->> 'tree_id',
    p_module ->> 'tree_version',
    case when p_module ->> 'status' = 'in_progress' then null else now() end
  )
  on conflict (project_id, module_key) do update
  set position = excluded.position,
      status = excluded.status,
      score = excluded.score,
      outcome_id = excluded.outcome_id,
      outcome_sentiment = excluded.outcome_sentiment,
      tree_id = excluded.tree_id,
      tree_version = excluded.tree_version,
      submitted_at = excluded.submitted_at
  returning id into v_module_id;

  -- Unchanged answers keep their rows (and answered_at); the rest are replaced.
  delete from public.module_answers ma
  where ma.project_module_id = v_module_id
    and not exists (
      select 1
      from jsonb_to_recordset(p_module -> 'answers')
        as a (position smallint, node_id text, value text, label text, score integer)
      where a.position = ma.position and a.node_id = ma.node_id and a.value = ma.value
        and a.label = ma.label and a.score = ma.score
    );

  insert into public.module_answers (project_module_id, position, node_id, value, label, score)
  select v_module_id, a.position, a.node_id, a.value, a.label, a.score
  from jsonb_to_recordset(p_module -> 'answers')
    as a (position smallint, node_id text, value text, label text, score integer)
  on conflict (project_module_id, position) do nothing;

  return v_updated_at;
end;
$$;

comment on function public.save_review(uuid, uuid, text, integer, jsonb) is
  'Saves a project''s status and score and optionally one module with its answers, in one transaction. Called only by the app''s server.';

revoke execute on function public.save_review(uuid, uuid, text, integer, jsonb) from public, anon;
grant execute on function public.save_review(uuid, uuid, text, integer, jsonb) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Live updates: other tabs and devices follow these tables.
-- ---------------------------------------------------------------------------

alter publication supabase_realtime add table public.projects, public.project_modules, public.module_answers;

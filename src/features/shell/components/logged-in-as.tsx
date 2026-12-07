export function LoggedInAs({ username }: { username: string | null }) {
  return (
    <span className="whitespace-nowrap text-[13px] text-ink-muted">
      Logged in as:&nbsp;<b className="font-semibold text-ink">{username}</b>
    </span>
  );
}

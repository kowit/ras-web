export function LoggedInAs({ email }: { email: string }) {
  return (
    <span className="whitespace-nowrap text-[13px] text-ink-muted">
      Logged in as:&nbsp;<b className="font-semibold text-ink">{email}</b>
    </span>
  );
}

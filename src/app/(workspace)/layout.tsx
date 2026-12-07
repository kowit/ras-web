import { Suspense } from "react";
import { SessionGate } from "@/features/auth/components/session-gate";

/** Pages that need a signed-in user: My Projects, a project's review, My Account. */
export default function WorkspaceLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense>
      <SessionGate>{children}</SessionGate>
    </Suspense>
  );
}

import type { Metadata } from "next";
import { Page } from "@/components/ui/page";
import { AccountHeading } from "@/features/account/components/account-heading";
import { AccountSettings } from "@/features/account/components/account-settings";
import { verifySession } from "@/lib/supabase/dal";

export const metadata: Metadata = { title: "My Account" };

export default async function AccountPage() {
  await verifySession();
  return (
    <Page>
      <AccountHeading />
      <AccountSettings />
    </Page>
  );
}

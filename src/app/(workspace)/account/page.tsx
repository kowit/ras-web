import type { Metadata } from "next";
import { Page } from "@/components/ui/page";
import { AccountHeading } from "@/features/account/components/account-heading";
import { AccountSettings } from "@/features/account/components/account-settings";

export const metadata: Metadata = { title: "My Account" };

export default function AccountPage() {
  return (
    <Page>
      <AccountHeading />
      <AccountSettings />
    </Page>
  );
}

import type { Metadata } from "next";
import { Page } from "@/components/ui/page";
import { RegisterForm } from "@/features/auth/components/register-form";

export const metadata: Metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <Page>
      <RegisterForm />
    </Page>
  );
}

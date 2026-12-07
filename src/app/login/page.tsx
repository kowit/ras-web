import type { Metadata } from "next";
import { Suspense } from "react";
import { Page } from "@/components/ui/page";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <Page>
      <Suspense>
        <LoginForm />
      </Suspense>
    </Page>
  );
}

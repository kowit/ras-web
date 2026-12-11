import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import { SiteFooter } from "@/features/shell/components/site-footer";
import { SiteHeader } from "@/features/shell/components/site-header";
import { MAIN_ID, SkipLink } from "@/features/shell/components/skip-link";
import { StoreHydration } from "@/features/shell/components/store-hydration";
import { Toaster } from "@/features/shell/components/toaster";
import { loadInitialSession } from "@/lib/supabase/dal";
import { AppStoreProvider } from "@/stores/app-store-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "RAS", template: "%s · RAS" },
  description:
    "Risk Assessment and Scoring (RAS): Preliminary Plan & Cost Review for construction loans.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const initial = await loadInitialSession();
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <AppStoreProvider initial={initial}>
          <StoreHydration />
          <SkipLink />
          <SiteHeader />
          <main id={MAIN_ID}>{children}</main>
          <SiteFooter />
          <Toaster />
        </AppStoreProvider>
      </body>
    </html>
  );
}

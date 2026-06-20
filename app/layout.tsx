import type { Metadata } from "next";
import { Suspense } from "react";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { AuthShell } from "@/components/auth-shell";
import { LoadingState } from "@/components/status-state";
import "./globals.css";

export const metadata: Metadata = {
  title: "MyLifeOS",
  description: "AI personal dashboard for tasks, finance, habits, notes, and portfolio."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Suspense fallback={<div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-5 sm:py-6 lg:px-8"><LoadingState /></div>}>
          <AuthShell>
            <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-canvas lg:flex">
              <Sidebar />
              <div className="min-w-0 flex-1">
                <Topbar />
                <main className="min-w-0 max-w-full overflow-x-hidden">{children}</main>
              </div>
            </div>
          </AuthShell>
        </Suspense>
      </body>
    </html>
  );
}

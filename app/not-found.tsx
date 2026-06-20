import Link from "next/link";
import { ErrorState } from "@/components/status-state";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-6 lg:px-8">
      <ErrorState
        title="Page not found"
        message="This part of MyLifeOS does not exist yet. Go back to the dashboard and keep moving."
        action={
          <Link href="/dashboard" className="inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm font-semibold text-panel">
            Open dashboard
          </Link>
        }
      />
    </div>
  );
}

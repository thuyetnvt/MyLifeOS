import { LoadingState } from "@/components/status-state";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-6 lg:px-8">
      <LoadingState />
    </div>
  );
}

import type { LucideIcon } from "lucide-react";
import { AlertCircle, Inbox, LoaderCircle } from "lucide-react";

type StatusStateProps = {
  title: string;
  message: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
};

export function LoadingState({ title = "Loading workspace", message = "Preparing your command center." }: Partial<StatusStateProps>) {
  return (
    <div className="grid min-h-[320px] place-items-center rounded-lg border border-line bg-panel p-8 text-center shadow-soft">
      <div>
        <LoaderCircle className="mx-auto h-8 w-8 animate-spin text-brand" />
        <h2 className="mt-4 text-lg font-semibold text-ink">{title}</h2>
        <p className="mt-2 text-sm text-muted">{message}</p>
      </div>
    </div>
  );
}

export function EmptyState({ title, message, icon: Icon = Inbox, action }: StatusStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-panel p-8 text-center">
      <Icon className="mx-auto h-8 w-8 text-muted" />
      <h2 className="mt-4 text-lg font-semibold text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{message}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ title, message, action }: Omit<StatusStateProps, "icon">) {
  return (
    <div className="rounded-lg border border-coral/30 bg-panel p-8 text-center shadow-soft">
      <AlertCircle className="mx-auto h-8 w-8 text-coral" />
      <h2 className="mt-4 text-lg font-semibold text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{message}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

import type { LucideIcon } from "lucide-react";
import { AlertCircle, Inbox, LoaderCircle } from "lucide-react";

type StatusStateProps = {
  title: string;
  message: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
};

export function LoadingState({ title = "Đang tải không gian làm việc", message = "Đang chuẩn bị trung tâm cá nhân của bạn." }: Partial<StatusStateProps>) {
  return (
    <div className="relative grid min-h-[320px] place-items-center overflow-hidden rounded-lg border border-line/80 bg-panel p-8 text-center shadow-soft">
      <div className="absolute inset-x-0 top-0 h-px animate-shimmer bg-gradient-to-r from-transparent via-brand/60 to-transparent" />
      <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-brand/10 blur-3xl" />
      <div className="relative">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-lg border border-line bg-canvas shadow-sm">
          <LoaderCircle className="h-7 w-7 animate-spin text-brand" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{message}</p>
      </div>
    </div>
  );
}

export function EmptyState({ title, message, icon: Icon = Inbox, action }: StatusStateProps) {
  return (
    <div className="relative overflow-hidden rounded-lg border border-dashed border-line bg-panel p-8 text-center shadow-sm">
      <div className="absolute -right-16 -top-16 h-36 w-36 rounded-full bg-mint/10 blur-3xl" />
      <div className="relative mx-auto grid h-14 w-14 place-items-center rounded-lg border border-line bg-canvas text-muted shadow-sm">
        <Icon className="h-7 w-7" />
      </div>
      <h2 className="relative mt-4 text-lg font-semibold text-ink">{title}</h2>
      <p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{message}</p>
      {action ? <div className="relative mt-5">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ title, message, action }: Omit<StatusStateProps, "icon">) {
  return (
    <div className="relative overflow-hidden rounded-lg border border-coral/30 bg-panel p-8 text-center shadow-soft">
      <div className="absolute -right-16 -top-16 h-36 w-36 rounded-full bg-coral/10 blur-3xl" />
      <div className="relative mx-auto grid h-14 w-14 place-items-center rounded-lg border border-coral/20 bg-coral/10 text-coral shadow-sm">
        <AlertCircle className="h-7 w-7" />
      </div>
      <h2 className="relative mt-4 text-lg font-semibold text-ink">{title}</h2>
      <p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{message}</p>
      {action ? <div className="relative mt-5">{action}</div> : null}
    </div>
  );
}
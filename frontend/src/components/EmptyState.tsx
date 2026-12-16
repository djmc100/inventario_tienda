import type { ReactNode } from "react";
import { Button } from "./ui/Button";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50/50 py-12 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
        {icon}
      </div>
      <h3 className="mb-1 text-sm font-medium text-slate-900">{title}</h3>
      <p className="mb-4 max-w-sm text-xs text-slate-500">{description}</p>
      {action ? <div>{action}</div> : null}
    </div>
  );
}
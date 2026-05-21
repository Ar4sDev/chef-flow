import { Loader2, FileText, Inbox } from 'lucide-react';

interface LoadingFallbackProps {
  message?: string;
}

interface EmptyStateProps {
  title: string;
  description: string;
}

export function LoadingFallback({ message = 'Carregando...' }: LoadingFallbackProps) {
  return (
    <div className="min-h-[320px] flex flex-col items-center justify-center rounded-3xl border border-border bg-card p-8 text-center">
      <Loader2 className="mb-4 h-10 w-10 animate-spin text-orange-500" />
      <h2 className="text-xl font-black uppercase tracking-tight">Aguarde um momento</h2>
      <p className="mt-2 text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="min-h-[240px] flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-muted/40 p-8 text-center">
      <Inbox className="mb-4 h-12 w-12 text-muted-foreground" />
      <h2 className="text-lg font-black uppercase tracking-tight">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground max-w-sm">{description}</p>
    </div>
  );
}

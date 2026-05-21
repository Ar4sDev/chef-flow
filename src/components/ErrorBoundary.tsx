import { Component, ReactNode } from 'react';
import { Button } from './ui/button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: unknown) {
    console.error('Erro capturado pelo ErrorBoundary:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-6">
          <div className="max-w-xl w-full rounded-3xl border border-border bg-card p-10 text-center shadow-xl">
            <h1 className="text-3xl font-black uppercase tracking-tight text-destructive">Algo deu errado</h1>
            <p className="mt-4 text-sm text-muted-foreground">Um erro inesperado ocorreu. Recarregue a página para tentar novamente.</p>
            <div className="mt-8 flex justify-center gap-3">
              <Button onClick={this.handleReload} className="bg-orange-500 hover:bg-orange-600 text-white font-black uppercase">Recarregar</Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

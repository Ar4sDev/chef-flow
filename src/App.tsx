import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { AppLayout } from "@/components/AppLayout";
import { useEffect } from "react";
import { getCashSession } from "@/lib/store";
import ErrorBoundary from '@/components/ErrorBoundary';
import { SettingsProvider, useSettings } from '@/context/SettingsContext';
// Importação das suas páginas
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Sales from "./pages/Sales";
import Admin from "./pages/Admin";
import History from "./pages/History";
import Dashboard from "./pages/Dashboard";
import Cashier from "./pages/Cashier"; 
import Kitchen from "./pages/Kitchen";
import ImportCsv from "./pages/ImportCsv";
import NotFound from "./pages/NotFound";
import { ProfilePanel } from "./pages/auth/profile-screen"; 

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <SettingsProvider>
        <AuthProvider>
          <ErrorBoundary>
            <BrowserRouter>
              <AppContent />
            </BrowserRouter>
          </ErrorBoundary>
        </AuthProvider>
      </SettingsProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

// Aqui é onde a mágica acontece (o que seria o AppRoutes)
function AppContent() {
  const { isLoggedIn, cashOpened, openCash, isLoading, user } = useAuth();
  const { companySettings } = useSettings();

  useEffect(() => {
    if (isLoggedIn && !cashOpened && typeof openCash === 'function') {
      const session = getCashSession();
      if (session?.isOpen) {
        openCash(session.initialValue);
      }
    }
  }, [isLoggedIn, cashOpened, openCash]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground">
        <div className="space-y-2 text-center">
          <div className="h-3 w-24 rounded-full bg-muted animate-pulse mx-auto" />
          <p className="text-sm font-bold uppercase tracking-[0.3em]">Carregando sessão segura...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Register />} />
        <Route path="/recuperar-senha" element={<ForgotPassword />} />
        <Route path="/nova-senha" element={<ResetPassword />} />
        <Route path="/*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <AppLayout>
      <Routes>
        <Route path="/perfil" element={<ProfilePanel />} />
        <Route path="/cozinha" element={companySettings.useKitchen ? <Kitchen /> : <Navigate to="/dashboard" replace />} />
        <Route path="/caixa" element={<Cashier />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/import-csv" element={user?.role === 'ADMIN' ? <ImportCsv /> : <Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/historico" element={<History />} />
        <Route path="/nova-senha" element={<ResetPassword />} />
        <Route path="/" element={cashOpened ? <Sales /> : <Navigate to="/caixa" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppLayout>
  );
}

export default App;
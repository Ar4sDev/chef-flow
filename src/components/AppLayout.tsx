import { ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Utensils, 
  History, 
  Settings, 
  LogOut, 
  UserCircle, 
  ChevronRight,
  ChevronLeft,
  Sun,
  Moon,
  Banknote
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/context/SettingsContext';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './ThemeToggle'; 
import { useTheme } from '@/hooks/useTheme';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { logout, user } = useAuth();
  const { isDark, toggle } = useTheme(); 
  const location = useLocation();
  const navigate = useNavigate();
  
  const { companySettings } = useSettings();
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Lista de itens do menu
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: ShoppingCart, label: 'Vendas (PDV)', path: '/' },
    { icon: Utensils, label: 'Cozinha', path: '/cozinha' },
    { icon: Banknote, label: 'Caixa', path: '/caixa' },
    { icon: History, label: 'Histórico', path: '/historico' },
    { icon: UserCircle, label: 'Meu Perfil', path: '/perfil' },
  ].filter(item => item.path !== '/cozinha' || companySettings.useKitchen);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* SIDEBAR */}
      <aside className={cn(
        "border-r border-border bg-card flex flex-col shadow-lg transition-all duration-300 ease-in-out shrink-0",
        isCollapsed ? "w-20" : "w-64"
      )}>
        
        {/* LOGO + TOGGLE */}
        <div className={cn(
          "p-6 flex items-center justify-between",
          isCollapsed && "flex-col gap-4 px-2"
        )}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl shadow-lg shrink-0" style={{ backgroundColor: companySettings.primaryColor, color: '#fff' }}>
              {companySettings.logoUrl ? (
                <img src={companySettings.logoUrl} alt="Logo" className="h-full w-full object-cover rounded-xl" />
              ) : (
                '👨‍🍳'
              )}
            </div>
            {!isCollapsed && (
              <div className="animate-in fade-in duration-500">
                <h2 className="font-black italic uppercase text-sm leading-none tracking-tighter text-foreground">{companySettings.companyName}</h2>
                <p className="text-[10px] text-muted-foreground font-bold tracking-widest">Powered by ChefFlow</p>
              </div>
            )}
          </div>

          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="h-8 w-8 hover:bg-orange-500/10 text-orange-500 rounded-full"
          >
            {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </Button>
        </div>

        {/* MENU PRINCIPAL */}
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto mt-4 scrollbar-none">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}>
                <span className={cn(
                  "flex items-center p-3 rounded-xl transition-all duration-200 group mb-1",
                  isCollapsed ? "justify-center" : "justify-between",
                  isActive 
                    ? "bg-orange-500 text-white shadow-md shadow-orange-500/30" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}>
                  <div className="flex items-center gap-3">
                    <item.icon className={cn(
                      "h-5 w-5 shrink-0", 
                      isActive ? "text-white" : "text-muted-foreground group-hover:text-orange-500 transition-colors"
                    )} />
                    {!isCollapsed && (
                      <span className="text-xs font-black uppercase italic tracking-wide animate-in slide-in-from-left-2">
                        {item.label}
                      </span>
                    )}
                  </div>
                  {(!isCollapsed && isActive) && <ChevronRight className="h-4 w-4 animate-in slide-in-from-left-1" />}
                </span>
              </Link>
            );
          })}

          {/* BOTÃO ADMIN - SÓ APARECE PARA VOCÊ (SARA) */}
          {user?.role === 'ADMIN' && (
            <Link to="/admin">
              <span className={cn(
                "flex items-center p-3 rounded-xl transition-all duration-200 group mb-1 mt-6 border border-orange-500/20",
                isCollapsed ? "justify-center" : "justify-between",
                location.pathname === '/admin' 
                  ? "bg-zinc-800 text-white" 
                  : "text-orange-500 hover:bg-orange-500/10"
              )}>
                <div className="flex items-center gap-3">
                  <Settings className="h-5 w-5 shrink-0" />
                  {!isCollapsed && (
                    <span className="text-xs font-black uppercase italic tracking-wide">Painel Admin</span>
                  )}
                </div>
              </span>
            </Link>
          )}
        </nav>

        {/* FOOTER */}
        <div className="p-4 border-t border-border bg-muted/20 space-y-4">
          {!isCollapsed && (
            <div className="flex items-center justify-between px-3 py-2 bg-card rounded-2xl border border-border/50 shadow-sm animate-in fade-in">
              <div className="flex items-center gap-2 text-muted-foreground">
                {isDark ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                <span className="text-[10px] font-black uppercase italic">Tema</span>
              </div>
              <ThemeToggle isDark={isDark} toggle={toggle} />
            </div>
          )}

          {/* PERFIL */}
          <div className={cn("flex items-center gap-3 px-2", isCollapsed && "justify-center px-0")}>
            <div className="w-9 h-9 rounded-full bg-orange-500/10 flex items-center justify-center border border-orange-500/20 shrink-0 overflow-hidden shadow-sm">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt="User" className="h-full w-full object-cover" />
              ) : (
                <UserCircle className="h-5 w-5 text-orange-500" />
              )}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0 animate-in fade-in">
                <p className="text-[10px] font-black uppercase italic truncate text-foreground">
                  {user?.name || "Linda Sara"} 
                </p>
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  <p className="text-[9px] text-muted-foreground font-bold uppercase">Online</p>
                </div>
              </div>
            )}
          </div>
          
          <Button 
            onClick={handleLogout}
            variant="ghost" 
            className={cn(
              "w-full justify-start gap-3 text-destructive hover:bg-destructive/10 hover:text-destructive h-11 rounded-xl font-black text-[10px] italic uppercase transition-all active:scale-95",
              isCollapsed && "justify-center px-0"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span>Sair</span>}
          </Button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto bg-muted/10 p-6">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
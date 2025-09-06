'use client';

import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '@/contexts/AuthContext';
import { useFinanceStore } from '@/store/finance-store';
import { seedDatabase } from '@/utils/seed-data';
import { indexedDBStorage } from '@/storage/indexeddb';
import { CompetenciaSelector } from './CompetenciaSelector';
import { ThemeToggle } from '@/components/ThemeToggle';
import { formatMesAno } from '@/utils/formatters';
import {
  Home,
  TrendingUp,
  TrendingDown,
  Target,
  Settings,
  User,
  LogOut,
  Menu,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LayoutProps {
  children: React.ReactNode;
}

const menuItems = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: Home,
    current: true,
  },
  {
    name: 'Receitas',
    href: '/dashboard/receitas',
    icon: TrendingUp,
    current: false,
  },
  {
    name: 'Despesas',
    href: '/dashboard/despesas',
    icon: TrendingDown,
    current: false,
  },
  {
    name: 'Metas',
    href: '/dashboard/metas',
    icon: Target,
    current: false,
  },
  {
    name: 'Configurações',
    href: '/dashboard/configuracoes',
    icon: Settings,
    current: false,
  },
];

export function DashboardLayout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  const { 
    initializeApp, 
    competenciaAtiva, 
    isLoading, 
    error,
    resumoAtivo 
  } = useFinanceStore();

  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  useEffect(() => {
    const initApp = async () => {
      try {
        // Popula dados iniciais se necessário
        await seedDatabase(indexedDBStorage);
        
        // Inicializa a aplicação
        await initializeApp();
      } catch (error) {
        console.error('Erro ao inicializar aplicação:', error);
      }
    };

    initApp();
  }, [initializeApp]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
        <motion.div
          initial={{ x: -300 }}
          animate={{ x: 0 }}
          exit={{ x: -300 }}
          className="fixed inset-y-0 left-0 w-64 bg-card border-r"
        >
          <Sidebar onItemClick={() => setSidebarOpen(false)} />
        </motion.div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:block">
        <Sidebar />
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-between">
              <div className="flex items-center">
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  onClick={() => setSidebarOpen(true)}
                >
                  <Menu className="h-5 w-5" />
                </Button>
                <div className="ml-4 lg:ml-0">
                  <h1 className="text-lg font-semibold">
                    {competenciaAtiva ? (
                      formatMesAno(competenciaAtiva.mes, competenciaAtiva.ano)
                    ) : (
                      'WaveFin'
                    )}
                  </h1>
                  {resumoAtivo && resumoAtivo.totalPendencias > 0 && (
                    <p className="text-xs text-muted-foreground">
                      {resumoAtivo.totalPendencias} pendências
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <CompetenciaSelector />
                <ThemeToggle />
                
                <div className="flex items-center space-x-2">
                  <span className="hidden sm:block text-sm text-muted-foreground">
                    {user?.name}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={logout}
                    title="Sair"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="py-6">
          <div className="px-4 sm:px-6 lg:px-8">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg"
              >
                <p className="text-sm text-destructive">{error}</p>
              </motion.div>
            )}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function Sidebar({ onItemClick }: { onItemClick?: () => void }) {
  const { user } = useAuth();
  
  return (
    <div className="flex h-full flex-col bg-card border-r">
      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center px-4 border-b">
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="flex items-center space-x-2"
        >
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">W</span>
          </div>
          <span className="font-semibold text-lg">WaveFin</span>
        </motion.div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <motion.a
              key={item.name}
              href={item.href}
              onClick={onItemClick}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              className={`
                group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors
                ${item.current
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                }
              `}
            >
              <Icon className="mr-3 h-5 w-5" />
              {item.name}
            </motion.a>
          );
        })}
      </nav>

      {/* User info */}
      <div className="p-4 border-t">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
            <User className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

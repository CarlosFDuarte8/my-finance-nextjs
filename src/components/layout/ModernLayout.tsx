"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CompetenciaSelector } from "@/components/layout/CompetenciaSelector";
import { Button } from "@/components/ui/button";
import {
  sidebarVariants,
  overlayVariants,
  navItemVariants,
  AnimatedContainer,
} from "@/components/motion/variants";
import {
  Menu,
  X,
  Home,
  TrendingUp,
  CreditCard,
  Target,
  Users,
  User,
  LogOut,
  Bell,
  Search,
  Tag,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "Receitas", href: "/dashboard/receitas", icon: TrendingUp },
  { name: "Despesas", href: "/dashboard/despesas", icon: CreditCard },
  { name: "Categorias", href: "/dashboard/categorias", icon: Tag },
  { name: "Metas", href: "/dashboard/metas", icon: Target },
  { name: "Usuários", href: "/dashboard/users", icon: Users },
  { name: "Perfil", href: "/dashboard/profile", icon: User },
];

interface ModernLayoutProps {
  children: React.ReactNode;
}

export default function ModernLayout({ children }: ModernLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [systemLoading, setSystemLoading] = useState(true);
  const { user, logout } = useAuth();
  const pathname = usePathname();

  // Inicializar dados do sistema
  React.useEffect(() => {
    const initSystemData = async () => {
      try {
        setSystemLoading(true);
        console.log("Inicializando sistema...");
        const { seedDatabase } = await import("@/utils/seed-data");
        const { indexedDBStorage } = await import("@/storage/indexeddb");
        const { useFinanceStore } = await import("@/store/finance-store");

        // Seed do banco de dados
        await seedDatabase(indexedDBStorage);
        
        // Inicializar store
        const store = useFinanceStore.getState();
        await store.initializeApp();

        console.log("Sistema inicializado com sucesso!");
        setSystemLoading(false);
      } catch (error) {
        console.error("Erro ao inicializar:", error);
        setSystemLoading(false);
      }
    };

    initSystemData();
  }, []);

  const handleLogout = async () => {
    await logout();
  };

  // Loading screen global durante inicialização
  if (systemLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <motion.div
            className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary mx-auto mb-4"
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 180, 360] 
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut" 
            }}
          >
            <Image
              src="/logo.png"
              alt="Logo"
              width={24}
              height={24}
              className="h-6 w-6"
            />
          </motion.div>
          <h2 className="text-lg font-semibold text-foreground mb-2">
            Fluxo Finance
          </h2>
          <p className="text-sm text-muted-foreground">
            Inicializando sistema...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial="closed"
            animate="open"
            exit="closed"
            variants={overlayVariants}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-50 lg:block lg:w-72 lg:overflow-y-auto lg:bg-card lg:shadow-xl">
        <div className="flex h-full flex-col">
          {/* Logo */}
          <AnimatedContainer
            className="flex h-16 shrink-0 items-center px-6"
            delay={0.1}
          >
            <div className="flex items-center space-x-3">
              <motion.div
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary"
                whileHover={{ scale: 1.1, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
              >
                <Image
                  src="/logo.png"
                  alt="Logo"
                  width={20}
                  height={20}
                  className="h-5 w-5 text-primary-foreground"
                />
              </motion.div>
              <span className="text-xl font-bold text-foreground">
                Fluxo Finance
              </span>
            </div>
          </AnimatedContainer>

          {/* Navigation */}
          <nav className="flex flex-1 flex-col px-4 py-6 space-y-1">
            <AnimatedContainer delay={0.2}>
              {navigation.map((item, index) => {
                const isActive = pathname === item.href;
                return (
                  <Link key={item.name} href={item.href}>
                    <motion.div
                      variants={navItemVariants}
                      initial="idle"
                      whileHover="hover"
                      animate={isActive ? "active" : "idle"}
                      className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                        isActive
                          ? "bg-primary text-primary-foreground shadow-lg"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                      style={{
                        transitionDelay: `${index * 50}ms`,
                      }}
                    >
                      <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                      {item.name}
                      {isActive && (
                        <motion.div
                          layoutId="activeIndicator"
                          className="ml-auto h-2 w-2 rounded-full bg-primary-foreground"
                          transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 30,
                          }}
                        />
                      )}
                    </motion.div>
                  </Link>
                );
              })}
            </AnimatedContainer>
          </nav>

          {/* User section */}
          <AnimatedContainer className="shrink-0 p-4" delay={0.4}>
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center min-w-0 flex-1">
                <motion.div
                  className="h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium"
                  whileHover={{ scale: 1.1 }}
                >
                  {user?.name.charAt(0).toUpperCase()}
                </motion.div>
                <div className="ml-3 min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground truncate">
                    {user?.name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {user?.email}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </AnimatedContainer>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial="closed"
            animate="open"
            exit="closed"
            variants={sidebarVariants}
            className="fixed inset-y-0 left-0 z-50 w-72 bg-card shadow-2xl lg:hidden"
          >
            <div className="flex h-full flex-col">
              {/* Header */}
              <div className="flex h-16 items-center justify-between px-6 border-b">
                <div className="flex items-center space-x-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                    <Image
                      src="/logo.png"
                      alt="Logo"
                      width={20}
                      height={20}
                      className="h-5 w-5"
                    />
                  </div>
                  <span className="text-xl font-bold">Fluxo Finance</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSidebarOpen(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {/* Navigation */}
              <nav className="flex-1 px-4 py-6 space-y-1">
                {navigation.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link key={item.name} href={item.href}>
                      <motion.div
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.98 }}
                        className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        }`}
                        onClick={() => setSidebarOpen(false)}
                      >
                        <item.icon className="mr-3 h-5 w-5" />
                        {item.name}
                      </motion.div>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="lg:pl-72">
        {/* Top Bar */}
        <AnimatedContainer className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-x-4 border-b bg-card/80 backdrop-blur-sm px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="-m-2.5 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">Abrir sidebar</span>
          </Button>

          {/* Separator */}
          <div className="h-6 w-px bg-border lg:hidden" />

          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
            {/* Search */}
            <div className="relative flex flex-1 items-center">
              <motion.div
                className="relative w-full max-w-md"
                whileFocus={{ scale: 1.02 }}
              >
                <Search className="pointer-events-none absolute inset-y-0 left-0 h-full w-5 text-muted-foreground pl-3" />
                <input
                  className="block h-full w-full border-0 py-0 pl-10 pr-0 bg-transparent text-foreground placeholder:text-muted-foreground focus:ring-0 sm:text-sm"
                  placeholder="Pesquisar..."
                  type="search"
                />
              </motion.div>
            </div>

            {/* Right section */}
            <div className="flex items-center gap-x-4 lg:gap-x-6">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                <motion.span
                  className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-xs text-destructive-foreground flex items-center justify-center"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                  3
                </motion.span>
              </Button>

              {/* Seletor de Competência */}
              <CompetenciaSelector />

              <ThemeToggle />

              {/* User menu */}
              <div className="hidden lg:block text-sm text-muted-foreground">
                Olá,{" "}
                <span className="font-medium text-foreground">
                  {user?.name}
                </span>
              </div>
            </div>
          </div>
        </AnimatedContainer>

        {/* Page Content */}
        <main className="flex-1">
          <AnimatedContainer className="py-8 px-4 sm:px-6 lg:px-8" delay={0.2}>
            <div className="mx-auto max-w-7xl">{children}</div>
          </AnimatedContainer>
        </main>
      </div>
    </div>
  );
}

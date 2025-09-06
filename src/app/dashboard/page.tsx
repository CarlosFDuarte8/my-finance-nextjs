'use client';

import { motion } from 'motion/react';
import { useAuth } from '@/contexts/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();

  const stats = [
    {
      name: 'Bem-vindo',
      value: user?.name || 'Usuário',
      icon: '👋',
      description: 'Painel de controle',
    },
    {
      name: 'Tipo de conta',
      value: user?.role === 'admin' ? 'Administrador' : 'Usuário',
      icon: user?.role === 'admin' ? '👑' : '👤',
      description: 'Nível de acesso',
    },
    {
      name: 'Status',
      value: 'Ativo',
      icon: '✅',
      description: 'Conta verificada',
    },
    {
      name: 'Último acesso',
      value: 'Agora',
      icon: '🕒',
      description: 'Sessão atual',
    },
  ];

  const quickActions = [
    {
      name: 'Gerenciar Usuários',
      description: 'Visualizar, criar e editar usuários do sistema',
      href: '/dashboard/users',
      icon: '👥',
      color: 'bg-blue-500',
    },
    {
      name: 'Alterar Senha',
      description: 'Redefinir sua senha de acesso',
      href: '/dashboard/profile',
      icon: '🔒',
      color: 'bg-green-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Bem-vindo ao Fluxo Finance, {user?.name}!
        </p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="bg-white dark:bg-gray-800 overflow-hidden shadow-lg rounded-lg"
          >
            <div className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <span className="text-2xl">{stat.icon}</span>
                </div>
                <div className="ml-4 w-0 flex-1">
                  <div className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    {stat.name}
                  </div>
                  <div className="text-lg font-semibold text-gray-900 dark:text-white">
                    {stat.value}
                  </div>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    {stat.description}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6"
      >
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          Ações Rápidas
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quickActions.map((action) => (
            <motion.a
              key={action.name}
              href={action.href}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="block p-6 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-300 dark:hover:border-blue-600 transition-colors"
            >
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 ${action.color} rounded-lg flex items-center justify-center`}>
                  <span className="text-white text-xl">{action.icon}</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {action.name}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {action.description}
                  </p>
                </div>
                <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </motion.a>
          ))}
        </div>
      </motion.div>

      {/* System Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="bg-gradient-to-r from-blue-500 to-purple-600 shadow-lg rounded-lg p-6 text-white"
      >
        <h2 className="text-lg font-semibold mb-4">Sistema</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <h3 className="text-sm opacity-75">Versão</h3>
            <p className="text-lg font-semibold">1.0.0</p>
          </div>
          <div>
            <h3 className="text-sm opacity-75">Ambiente</h3>
            <p className="text-lg font-semibold">Desenvolvimento</p>
          </div>
          <div>
            <h3 className="text-sm opacity-75">Uptime</h3>
            <p className="text-lg font-semibold">Ativo</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '@/contexts/AuthContext';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { containerVariants, itemVariants, scaleVariants, fadeVariants } from '@/components/motion/variants';
import { Eye, EyeOff, Mail, Lock, Zap, Shield, Sparkles, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const { login, isLoading } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await login({ email, password });
      router.push('/dashboard');
    } catch {
      setError('Email ou senha incorretos');
    }
  };

  const features = [
    { icon: Shield, title: 'Seguro', description: 'Dados protegidos' },
    { icon: Zap, title: 'Rápido', description: 'Interface fluida' },
    { icon: Sparkles, title: 'Moderno', description: 'Design atualizado' },
  ];

  const demoUsers = [
    { role: 'Admin', email: 'admin@duarte.app', password: 'Asdf@1357' },
    { role: 'Carlos', email: 'carlos@duarte.app', password: 'Kepchup@211221' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/5 to-primary/5 flex items-center justify-center p-4">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md space-y-8"
      >
        {/* Header com Theme Toggle */}
        <motion.div 
          variants={itemVariants}
          className="flex justify-end"
        >
          <ThemeToggle />
        </motion.div>

        {/* Logo Section */}
        <motion.div variants={itemVariants} className="text-center">
          <motion.div
            variants={scaleVariants}
            initial="hidden"
            animate="visible"
            className="relative mx-auto mb-6"
          >
            <motion.div
              className="w-16 h-16 mx-auto bg-gradient-to-br from-primary to-primary/60 rounded-2xl flex items-center justify-center shadow-2xl"
              animate={{
                boxShadow: [
                  "0 10px 40px rgba(59, 130, 246, 0.3)",
                  "0 20px 60px rgba(59, 130, 246, 0.4)",
                  "0 10px 40px rgba(59, 130, 246, 0.3)",
                ],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Zap className="h-8 w-8 text-primary-foreground" />
            </motion.div>
          </motion.div>

          <motion.h2
            variants={itemVariants}
            className="text-3xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent"
          >
            Minhas Finanças
          </motion.h2>
          <motion.p
            variants={itemVariants}
            className="mt-2 text-muted-foreground"
          >
            Entre na sua conta para continuar
          </motion.p>
        </motion.div>

        {/* Login Form */}
        <motion.div variants={itemVariants}>
          <Card className="shadow-2xl border-0 bg-card/80 backdrop-blur-sm">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-xl">Entrar</CardTitle>
              <CardDescription>
                Acesse sua conta para gerenciar suas finanças
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email Field */}
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium">
                    Email
                  </label>
                  <motion.div
                    className={`relative transition-all duration-200 ${
                      focusedField === 'email' ? 'scale-[1.02]' : ''
                    }`}
                  >
                    <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => setFocusedField(null)}
                      className="w-full pl-10 pr-4 py-3 border border-border rounded-lg bg-background/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                      placeholder="seu@email.com"
                    />
                    <AnimatePresence>
                      {focusedField === 'email' && (
                        <motion.div
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          className="absolute inset-0 border-2 border-primary/50 rounded-lg pointer-events-none"
                        />
                      )}
                    </AnimatePresence>
                  </motion.div>
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-medium">
                    Senha
                  </label>
                  <motion.div
                    className={`relative transition-all duration-200 ${
                      focusedField === 'password' ? 'scale-[1.02]' : ''
                    }`}
                  >
                    <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onFocus={() => setFocusedField('password')}
                      onBlur={() => setFocusedField(null)}
                      className="w-full pl-10 pr-12 py-3 border border-border rounded-lg bg-background/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                      placeholder="Sua senha"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1 h-8 w-8"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                    <AnimatePresence>
                      {focusedField === 'password' && (
                        <motion.div
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          className="absolute inset-0 border-2 border-primary/50 rounded-lg pointer-events-none"
                        />
                      )}
                    </AnimatePresence>
                  </motion.div>
                </div>

                {/* Error Message */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      variants={fadeVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="flex items-center space-x-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg"
                    >
                      <AlertCircle className="h-4 w-4" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit Button */}
                <Button
                  type="submit"
                  loading={isLoading}
                  className="w-full h-12 text-base font-semibold shadow-lg"
                  leftIcon={isLoading ? undefined : <Lock className="h-4 w-4" />}
                >
                  {isLoading ? 'Entrando...' : 'Entrar'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* Demo Users */}
        <motion.div variants={itemVariants}>
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-6">
              <h3 className="font-semibold text-sm mb-3 text-center">
                Usuários de Demonstração
              </h3>
              <div className="space-y-2">
                {demoUsers.map((user, index) => (
                  <motion.div
                    key={user.role}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className="text-xs bg-background/50 p-2 rounded border"
                  >
                    <p className="font-medium text-primary">{user.role}:</p>
                    <p className="text-muted-foreground">{user.email} / {user.password}</p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Features */}
        <motion.div variants={itemVariants}>
          <div className="grid grid-cols-3 gap-4">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                className="text-center p-3 rounded-lg bg-card/50 border"
              >
                <feature.icon className="h-6 w-6 mx-auto mb-2 text-primary" />
                <h4 className="font-medium text-sm">{feature.title}</h4>
                <p className="text-xs text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

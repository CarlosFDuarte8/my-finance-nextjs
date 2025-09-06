import { User, CreateUserData, UpdateUserData } from '@/types/auth';

const STORAGE_KEYS = {
  USERS: 'fluxo_users',
  CURRENT_USER: 'fluxo_current_user',
  TOKEN: 'fluxo_token',
  LAST_ACTIVITY: 'fluxo_last_activity',
} as const;

// Usuários padrão do sistema
const DEFAULT_USERS: User[] = [
  {
    id: '1',
    email: 'admin@duarte.app',
    name: 'Admin Duarte',
    role: 'admin',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    email: 'carlos@duarte.app',
    name: 'Carlos Duarte',
    role: 'admin',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// Hash simples para senhas (em produção, use bcrypt ou similar)
const hashPassword = (password: string): string => {
  return btoa(password + 'salt_fluxo_finance');
};

const verifyPassword = (password: string, hash: string): boolean => {
  return hashPassword(password) === hash;
};

// Inicializa usuários padrão se não existirem
export const initializeUsers = (): void => {
  if (typeof window === 'undefined') return;
  
  const existingUsers = localStorage.getItem(STORAGE_KEYS.USERS);
  if (!existingUsers) {
    const usersWithPasswords = DEFAULT_USERS.map(user => ({
      ...user,
      password: user.email === 'admin@duarte.app' 
        ? hashPassword('Asdf@1357')
        : hashPassword('Kepchup@211221')
    }));
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(usersWithPasswords));
  }
};

// Gerenciamento de usuários
export const getUsers = (): (User & { password: string })[] => {
  if (typeof window === 'undefined') return [];
  
  const users = localStorage.getItem(STORAGE_KEYS.USERS);
  return users ? JSON.parse(users) : [];
};

export const getUserByEmail = (email: string): (User & { password: string }) | null => {
  const users = getUsers();
  return users.find(user => user.email === email) || null;
};

export const getUserById = (id: string): (User & { password: string }) | null => {
  const users = getUsers();
  return users.find(user => user.id === id) || null;
};

export const createUser = (userData: CreateUserData): User => {
  const users = getUsers();
  const newUser = {
    id: Date.now().toString(),
    ...userData,
    password: hashPassword(userData.password),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  users.push(newUser);
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  
  // Retorna o usuário sem a senha
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...userWithoutPassword } = newUser;
  return userWithoutPassword;
};

export const updateUser = (id: string, userData: UpdateUserData): User | null => {
  const users = getUsers();
  const userIndex = users.findIndex(user => user.id === id);
  
  if (userIndex === -1) return null;
  
  users[userIndex] = {
    ...users[userIndex],
    ...userData,
    updatedAt: new Date().toISOString(),
  };
  
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...userWithoutPassword } = users[userIndex];
  return userWithoutPassword;
};

export const changeUserPassword = (id: string, newPassword: string): boolean => {
  const users = getUsers();
  const userIndex = users.findIndex(user => user.id === id);
  
  if (userIndex === -1) return false;
  
  users[userIndex] = {
    ...users[userIndex],
    password: hashPassword(newPassword),
    updatedAt: new Date().toISOString(),
  };
  
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  return true;
};

export const deleteUser = (id: string): boolean => {
  const users = getUsers();
  const filteredUsers = users.filter(user => user.id !== id);
  
  if (filteredUsers.length === users.length) return false;
  
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(filteredUsers));
  return true;
};

// Autenticação
export const authenticate = async (email: string, password: string): Promise<{ user: User; token: string } | null> => {
  // Simula delay de rede
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const user = getUserByEmail(email);
  if (!user || !verifyPassword(password, user.password)) {
    return null;
  }
  
  // Gera um token JWT simulado
  const token = btoa(JSON.stringify({
    userId: user.id,
    email: user.email,
    exp: Date.now() + (10 * 60 * 1000), // 10 minutos
  }));
  
  // Salva dados da sessão
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password: _, ...userWithoutPassword } = user;
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userWithoutPassword));
  localStorage.setItem(STORAGE_KEYS.TOKEN, token);
  localStorage.setItem(STORAGE_KEYS.LAST_ACTIVITY, Date.now().toString());
  
  return { user: userWithoutPassword, token };
};

export const getCurrentUser = (): User | null => {
  if (typeof window === 'undefined') return null;
  
  const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return user ? JSON.parse(user) : null;
};

export const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  
  return localStorage.getItem(STORAGE_KEYS.TOKEN);
};

export const isTokenValid = (): boolean => {
  const token = getToken();
  if (!token) return false;
  
  try {
    const payload = JSON.parse(atob(token));
    return Date.now() < payload.exp;
  } catch {
    return false;
  }
};

export const updateLastActivity = (): void => {
  if (typeof window === 'undefined') return;
  
  localStorage.setItem(STORAGE_KEYS.LAST_ACTIVITY, Date.now().toString());
};

export const getLastActivity = (): number => {
  if (typeof window === 'undefined') return 0;
  
  const lastActivity = localStorage.getItem(STORAGE_KEYS.LAST_ACTIVITY);
  return lastActivity ? parseInt(lastActivity) : 0;
};

export const isSessionExpired = (): boolean => {
  const lastActivity = getLastActivity();
  const now = Date.now();
  const sessionTimeout = 10 * 60 * 1000; // 10 minutos
  
  return (now - lastActivity) > sessionTimeout;
};

export const logout = (): void => {
  if (typeof window === 'undefined') return;
  
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.LAST_ACTIVITY);
};

export const changePassword = async (userId: string, currentPassword: string, newPassword: string): Promise<boolean> => {
  // Simula delay de rede
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const user = getUserById(userId);
  if (!user || !verifyPassword(currentPassword, user.password)) {
    return false;
  }
  
  return changeUserPassword(userId, newPassword);
};

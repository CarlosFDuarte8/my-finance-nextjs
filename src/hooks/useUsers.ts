'use client';

import { useState, useEffect } from 'react';
import { User, CreateUserData, UpdateUserData, ChangePasswordData } from '@/types/auth';
import { 
  getUsers, 
  createUser as createUserUtil, 
  updateUser as updateUserUtil,
  changeUserPassword,
  deleteUser as deleteUserUtil
} from '@/utils/auth';

export const useUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchUsers = () => {
    const allUsers = getUsers();
    // Remove a senha dos dados retornados
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const usersWithoutPasswords = allUsers.map(({ password, ...user }) => user);
    setUsers(usersWithoutPasswords);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const createUser = async (userData: CreateUserData): Promise<User> => {
    setIsLoading(true);
    try {
      // Simula delay de rede
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newUser = createUserUtil(userData);
      fetchUsers(); // Atualiza a lista
      return newUser;
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = async (id: string, userData: UpdateUserData): Promise<User | null> => {
    setIsLoading(true);
    try {
      // Simula delay de rede
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const updatedUser = updateUserUtil(id, userData);
      if (updatedUser) {
        fetchUsers(); // Atualiza a lista
      }
      return updatedUser;
    } finally {
      setIsLoading(false);
    }
  };

  const changePassword = async (data: ChangePasswordData): Promise<boolean> => {
    setIsLoading(true);
    try {
      // Simula delay de rede
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const success = changeUserPassword(data.userId, data.newPassword);
      return success;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteUser = async (id: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      // Simula delay de rede
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const success = deleteUserUtil(id);
      if (success) {
        fetchUsers(); // Atualiza a lista
      }
      return success;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    users,
    isLoading,
    createUser,
    updateUser,
    changePassword,
    deleteUser,
    refetch: fetchUsers,
  };
};

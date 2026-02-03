import { useState, useEffect, useCallback } from 'react';
import type { User } from '@/types';
import { 
  getCurrentUser, 
  getUsers, 
  setCurrentUser, 
  saveUsers
} from '@/data/sampleData';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    setIsLoading(false);
  }, []);

  const login = useCallback((username: string, password: string): boolean => {
    // For demo purposes, password is same as username
    const users = getUsers();
    const foundUser = users.find(u => u.username === username);
    
    if (foundUser && password === username) {
      setCurrentUser(foundUser);
      setUser(foundUser);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    setUser(null);
  }, []);

  const hasPermission = useCallback((module: string, action: 'view' | 'create' | 'edit' | 'delete'): boolean => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    
    const permission = user.permissions.find(p => p.module === module);
    return permission ? permission.actions.includes(action) : false;
  }, [user]);

  const isAdmin = user?.role === 'admin';

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    isAdmin,
    login,
    logout,
    hasPermission,
  };
}

export function useUserManagement() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    setUsers(getUsers());
  }, []);

  const addUser = useCallback((userData: Omit<User, 'id' | 'createdAt'>): User => {
    const newUser: User = {
      ...userData,
      id: `user-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updatedUsers = [...users, newUser];
    saveUsers(updatedUsers);
    setUsers(updatedUsers);
    return newUser;
  }, [users]);

  const updateUser = useCallback((id: string, updates: Partial<User>): User | null => {
    const index = users.findIndex(u => u.id === id);
    if (index === -1) return null;
    
    const updatedUser = { ...users[index], ...updates };
    const updatedUsers = [...users];
    updatedUsers[index] = updatedUser;
    saveUsers(updatedUsers);
    setUsers(updatedUsers);
    return updatedUser;
  }, [users]);

  const deleteUser = useCallback((id: string): boolean => {
    const updatedUsers = users.filter(u => u.id !== id);
    if (updatedUsers.length === users.length) return false;
    saveUsers(updatedUsers);
    setUsers(updatedUsers);
    return true;
  }, [users]);

  const getUserById = useCallback((id: string): User | undefined => {
    return users.find(u => u.id === id);
  }, [users]);

  return {
    users,
    addUser,
    updateUser,
    deleteUser,
    getUserById,
  };
}

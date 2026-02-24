import { useAuth as useAuthContext } from '@/components/auth-provider';

export type User = {
  id: string;
  email: string;
  fullName: string;
  role: 'customer' | 'farmer' | 'admin';
};

export function useAuth() {
  const auth = useAuthContext();
  
  return {
    user: auth.user,
    loading: auth.loading,
    login: auth.login,
    register: auth.register,
    logout: auth.logout,
    isAuthenticated: !!auth.user,
  };
}

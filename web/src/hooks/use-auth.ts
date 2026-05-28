'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

interface LoginInput { email: string; password: string; }
interface RegisterInput { email: string; username: string; password: string; display_name?: string; }
interface AuthResult { accessToken: string; refreshToken: string; user: Record<string, unknown>; }
interface RegisterResult { data: Record<string, unknown>; }

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => api.post<AuthResult>('/api/v1/auth/login', input),
    onSuccess: (data) => {
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      queryClient.setQueryData(['me'], data.user);
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (input: RegisterInput) => api.post<RegisterResult>('/api/v1/auth/register', input),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => {
      const refreshToken = localStorage.getItem('refreshToken');
      return api.post('/api/v1/auth/logout', { refreshToken });
    },
    onSuccess: () => {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      queryClient.setQueryData(['me'], null);
    },
  });
}

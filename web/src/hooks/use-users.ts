'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

type ApiData = Record<string, unknown>;

export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: () => api.get<ApiData>('/api/v1/users/me'),
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { display_name?: string; avatar_url?: string }) =>
      api.patch('/api/v1/users/me', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profile'] }),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: { current_password: string; new_password: string }) =>
      api.post('/api/v1/users/me/change-password', data),
  });
}

export function useReadingHistory(page = 1) {
  return useQuery({
    queryKey: ['reading-history', page],
    queryFn: () => api.get<ApiData>(`/api/v1/users/me/history?page=${page}`),
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) =>
      api.post('/api/v1/auth/forgot-password', { email }),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (data: { token: string; new_password: string }) =>
      api.post('/api/v1/auth/reset-password', data),
  });
}

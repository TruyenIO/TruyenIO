'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

export function usePushSubscriptions() {
  return useQuery({
    queryKey: ['push-subscriptions'],
    queryFn: () => api.get('/api/v1/notifications'),
  });
}

export function useSubscribePush() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (subscription: { endpoint: string; p256dh: string; auth: string }) =>
      api.post('/api/v1/notifications/subscribe', subscription),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['push-subscriptions'] }),
  });
}

export function useUnsubscribePush() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (endpoint: string) =>
      api.post('/api/v1/notifications/unsubscribe', { endpoint }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['push-subscriptions'] }),
  });
}

export function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map(char => char.charCodeAt(0)));
}

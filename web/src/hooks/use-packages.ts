'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

export interface XuPackage {
  id: string;
  gold: number;
  price: number;
  label: string;
  popular: boolean;
}

export function usePackages() {
  return useQuery({
    queryKey: ['xu-packages'],
    queryFn: () => api.get<XuPackage[]>('/api/v1/shop/packages'),
    staleTime: 1000 * 60 * 5,
  });
}

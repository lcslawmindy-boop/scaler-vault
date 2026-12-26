import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

// Customers only ever see items an admin has approved.
const LIVE = { is_published: true, review_status: 'approved' };

export function useCourses() {
  return useQuery({
    queryKey: ['catalog', 'courses'],
    queryFn: async () => (await base44.entities.Course.filter(LIVE, { sort: 'title', limit: 100 })).items,
  });
}

export function useBuilds() {
  return useQuery({
    queryKey: ['catalog', 'builds'],
    queryFn: async () => (await base44.entities.Build.filter(LIVE, { sort: '-created_date', limit: 100 })).items,
  });
}

export function usePremiumContent(type, id) {
  return useQuery({
    queryKey: ['premium-content', type, id],
    queryFn: async () => (await base44.functions.invoke('getPremiumContent', { type, id })).data,
    enabled: !!id,
  });
}
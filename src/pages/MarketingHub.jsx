import React, { useState } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import AgentChat from '@/components/admin/AgentChat';
import PostCard from '@/components/admin/PostCard';

const FILTERS = [
  { key: 'draft', label: 'Drafts', statuses: ['draft', 'failed'] },
  { key: 'approved', label: 'Approved', statuses: ['approved', 'publishing'] },
  { key: 'published', label: 'Published', statuses: ['published'] },
];

export default function MarketingHub() {
  const [filter, setFilter] = useState(FILTERS[0]);
  const queryClient = useQueryClient();
  const { data, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['social-posts', filter.key],
    initialPageParam: undefined,
    queryFn: ({ pageParam }) => base44.entities.SocialPost.filter({ status: { $in: filter.statuses } }, { sort: '-created_date', limit: 20, cursor: pageParam }),
    getNextPageParam: (last) => (last.has_more ? last.next_cursor : undefined),
  });
  const posts = data?.pages.flatMap((p) => p.items) || [];
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['social-posts'] });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-black mb-2">Marketing</h1>
      <p className="text-muted-foreground max-w-2xl mb-6">The agent drafts, you approve. LinkedIn and Instagram can post from here once connected. For other platforms, copy the text and mark it as posted.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <AgentChat onActivity={refresh} />
        <section>
          <div className="flex gap-1 mb-4">
            {FILTERS.map((f) => (
              <Button key={f.key} size="sm" variant={filter.key === f.key ? 'secondary' : 'ghost'} onClick={() => setFilter(f)}>{f.label}</Button>
            ))}
          </div>
          {isLoading ? <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto my-16" /> : (
            <div className="space-y-3">
              {posts.map((post) => <PostCard key={`${post.id}-${post.updated_date}`} post={post} onChanged={refresh} />)}
              {!posts.length && <p className="text-center text-sm text-muted-foreground py-16">No posts here yet. Ask the agent to draft some.</p>}
              {hasNextPage && <Button variant="outline" className="w-full" disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>Load more</Button>}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
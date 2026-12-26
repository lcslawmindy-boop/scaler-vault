import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ContentRow from '@/components/admin/ContentRow';
import ReviewDialog from '@/components/admin/ReviewDialog';
import { statusOf } from '@/lib/contentReview';

const FILTERS = ['all', 'pending', 'approved', 'rejected'];

export default function ContentStudio() {
  const [type, setType] = useState('course');
  const [filter, setFilter] = useState('all');
  const [reviewId, setReviewId] = useState(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['content-studio', type],
    queryFn: async () => {
      const entity = type === 'course' ? base44.entities.Course : base44.entities.Build;
      const [items, lessons] = await Promise.all([
        entity.list('title', 200),
        base44.entities.ContentLesson.filter({ content_type: type }, 'number', 500),
      ]);
      return { items, lessons };
    },
  });

  const refresh = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ['content-studio', type] }),
    queryClient.invalidateQueries({ queryKey: ['catalog'] }),
    queryClient.invalidateQueries({ queryKey: ['premium-content'] }),
  ]);

  const items = data?.items || [];
  const lessonsFor = (id) => data.lessons.filter((l) => l.content_id === id);
  const visible = items.filter((i) => filter === 'all' || statusOf(i) === filter);
  const reviewing = items.find((i) => i.id === reviewId);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-black mb-2">Content approval</h1>
      <p className="text-muted-foreground max-w-2xl mb-6">Nothing is on sale until you approve it here. Write the full text with AI, review it, then approve.</p>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <Tabs value={type} onValueChange={setType}>
          <TabsList>
            <TabsTrigger value="course">Courses</TabsTrigger>
            <TabsTrigger value="build">Build plans</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-wrap gap-1">
          {FILTERS.map((f) => (
            <Button key={f} size="sm" variant={filter === f ? 'secondary' : 'ghost'} className="capitalize" onClick={() => setFilter(f)}>
              {f} {data && (f === 'all' ? items.length : items.filter((i) => statusOf(i) === f).length)}
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto my-16" /> : (
        <div className="space-y-2">
          {visible.map((item) => (
            <ContentRow key={item.id} type={type} item={item} lessons={lessonsFor(item.id)} onReview={() => setReviewId(item.id)} />
          ))}
          {!visible.length && <p className="text-center text-muted-foreground py-16">Nothing here yet.</p>}
        </div>
      )}

      {reviewing && (
        <ReviewDialog type={type} item={reviewing} lessons={lessonsFor(reviewing.id)} onChanged={refresh} onClose={() => setReviewId(null)} />
      )}
    </div>
  );
}
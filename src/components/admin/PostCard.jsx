import React, { useState } from 'react';
import { Check, Copy, Loader2, Send, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import moment from 'moment';

const AUTO = ['linkedin', 'instagram'];
const LABELS = { linkedin: 'LinkedIn', instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook', x: 'X', youtube: 'YouTube' };

export default function PostCard({ post, onChanged }) {
  const [caption, setCaption] = useState(post.caption);
  const [when, setWhen] = useState(post.scheduled_at ? moment(post.scheduled_at).format('YYYY-MM-DDTHH:mm') : '');
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  const auto = AUTO.includes(post.platform);
  const editable = ['draft', 'failed'].includes(post.status);

  const run = async (action) => {
    setBusy(true);
    try {
      await action();
      await onChanged();
    } catch (e) {
      toast({ variant: 'destructive', title: 'That did not work', description: e.response?.data?.error || e.message });
    } finally {
      setBusy(false);
    }
  };
  const update = (data) => base44.entities.SocialPost.update(post.id, data);
  const fields = () => ({ caption, scheduled_at: when ? new Date(when).toISOString() : null });

  const publish = () => run(async () => {
    const { data } = await base44.functions.invoke('publishSocialPosts', { post_id: post.id });
    const [result] = data.results;
    if (result.status === 'failed') throw new Error(result.error);
    toast({ title: `Published on ${LABELS[post.platform]}` });
  });

  const copy = async () => {
    await navigator.clipboard.writeText([caption, post.video_script].filter(Boolean).join('\n\n'));
    toast({ title: 'Copied' });
  };

  return (
    <Card className="p-4 border-border/50 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-sm">{LABELS[post.platform]}{post.campaign && <span className="font-normal text-muted-foreground"> · {post.campaign}</span>}</span>
        <Badge variant="outline" className="capitalize">{post.status}</Badge>
      </div>
      <div className="flex gap-3">
        {post.image_url && <img src={post.image_url} alt={`Artwork for the ${LABELS[post.platform]} post`} className="w-24 h-24 rounded-lg object-cover flex-shrink-0" />}
        {editable
          ? <Textarea aria-label="Post text" rows={5} value={caption} onChange={(e) => setCaption(e.target.value)} />
          : <p className="text-sm whitespace-pre-wrap break-words min-w-0">{post.caption}</p>}
      </div>
      {post.video_script && (
        <details className="text-sm"><summary className="cursor-pointer text-primary">Video script</summary><p className="whitespace-pre-wrap mt-2 text-muted-foreground">{post.video_script}</p></details>
      )}
      {post.error && <p role="alert" className="text-xs text-destructive">{post.error}</p>}
      {editable
        ? <Input aria-label="Publish time" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className="w-fit" />
        : post.status === 'approved' && <p className="text-xs text-muted-foreground">{post.scheduled_at ? `Planned for ${moment(post.scheduled_at).format('MMM D, h:mm A')}` : 'No time set'}</p>}
      <div className="flex flex-wrap gap-2">
        {editable && <Button size="sm" disabled={busy || !caption.trim()} onClick={() => run(() => update({ ...fields(), status: 'approved', error: '' }))}><Check />Approve</Button>}
        {editable && <Button size="sm" variant="outline" disabled={busy || !caption.trim()} onClick={() => run(() => update(fields()))}>Save</Button>}
        {post.status === 'approved' && auto && <Button size="sm" disabled={busy} onClick={publish}>{busy ? <Loader2 className="animate-spin" /> : <Send />}Post now</Button>}
        {post.status === 'approved' && !auto && <Button size="sm" disabled={busy} onClick={() => run(() => update({ status: 'published', published_at: new Date().toISOString() }))}><Check />Mark as posted</Button>}
        {['approved', 'publishing'].includes(post.status) && <Button size="sm" variant="outline" disabled={busy} onClick={() => run(() => update({ status: 'draft' }))}>Back to draft</Button>}
        <Button size="sm" variant="ghost" onClick={copy}><Copy />Copy</Button>
        <Button size="icon" variant="ghost" className="ml-auto h-8 w-8" aria-label="Delete post" disabled={busy} onClick={() => window.confirm('Delete this post?') && run(() => base44.entities.SocialPost.delete(post.id))}><Trash2 /></Button>
      </div>
    </Card>
  );
}
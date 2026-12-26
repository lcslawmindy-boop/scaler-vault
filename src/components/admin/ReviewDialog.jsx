import React, { useState } from 'react';
import { AlertTriangle, Check, Loader2, Sparkles, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { claimWarnings, missingNumbers, statusOf } from '@/lib/contentReview';
import LessonEditor from './LessonEditor';
import ListingEditor from './ListingEditor';

export default function ReviewDialog({ type, item, lessons, onClose, onChanged }) {
  const [writing, setWriting] = useState(null);
  const [error, setError] = useState('');
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);

  const sections = type === 'course' ? item.modules || [] : [{ number: 1, title: 'Complete build guide' }];
  const missing = missingNumbers(type, item, lessons);
  const warnings = [...claimWarnings(item), ...lessons.flatMap((l) => l.claim_flags || [])];
  const canApprove = !missing.length && sections.length > 0 && !writing && (!warnings.length || checked);

  const generate = async (numbers) => {
    setError('');
    setChecked(false);
    try {
      for (const number of numbers) {
        setWriting(number);
        await base44.functions.invoke('generateContent', { type, id: item.id, number });
        await onChanged();
      }
    } catch (e) {
      setError(e.response?.data?.error || 'Writing stopped. Please try again.');
    } finally {
      setWriting(null);
    }
  };

  const setStatus = async (review_status) => {
    setSaving(true);
    try {
      const entity = type === 'course' ? base44.entities.Course : base44.entities.Build;
      await entity.update(item.id, { review_status, is_published: review_status === 'approved' });
      await onChanged();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !writing && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="pr-6 leading-snug">{item.title}</DialogTitle>
          <DialogDescription>Read the text, fix what needs fixing, then approve it for sale.</DialogDescription>
        </DialogHeader>

        <ListingEditor type={type} item={item} onSaved={onChanged} />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-sm">{type === 'course' ? 'Lessons' : 'Guide'}</h3>
          {missing.length > 1 && (
            <Button size="sm" disabled={!!writing} onClick={() => generate(missing)}>
              <Sparkles />Write {missing.length} missing lessons
            </Button>
          )}
        </div>
        {writing && <p className="text-xs text-muted-foreground">Each piece can take a few minutes. Keep this window open.</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="space-y-2">
          {sections.map((s) => (
            <LessonEditor
              key={s.number}
              number={s.number}
              title={s.title}
              lesson={lessons.find((l) => l.number === s.number)}
              writing={writing === s.number}
              disabled={!!writing}
              onGenerate={() => generate([s.number])}
              onSaved={onChanged}
            />
          ))}
        </div>

        {warnings.length > 0 && (
          <div className="rounded-lg border border-chart-4/30 bg-chart-4/10 p-4 text-sm space-y-3">
            <p className="font-semibold flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-chart-4" />Check before approving</p>
            <ul className="list-disc pl-5 text-xs text-muted-foreground space-y-1">
              {[...new Set(warnings)].map((w) => <li key={w}>{w}</li>)}
            </ul>
            <label className="flex items-start gap-2 text-xs cursor-pointer">
              <Checkbox checked={checked} onCheckedChange={(v) => setChecked(v === true)} className="mt-0.5" />
              I checked these claims. The listing and text don't promise medical results or energy output that isn't proven.
            </label>
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-2 pt-2">
          {missing.length > 0 && <p className="text-xs text-muted-foreground mr-auto self-center">Write all the text to enable approval.</p>}
          <Button variant="outline" disabled={saving || !!writing} onClick={() => setStatus('rejected')}>
            <X />{statusOf(item) === 'approved' ? 'Take off sale' : 'Reject'}
          </Button>
          <Button disabled={!canApprove || saving || statusOf(item) === 'approved'} onClick={() => setStatus('approved')}>
            {saving ? <Loader2 className="animate-spin" /> : <Check />}
            {statusOf(item) === 'approved' ? 'Approved' : 'Approve for sale'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
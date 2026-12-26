import React, { useState } from 'react';
import { ChevronDown, Loader2, Sparkles } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import Markdown from '@/components/shared/Markdown';

export default function LessonEditor({ number, title, lesson, writing, disabled, onGenerate, onSaved }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await base44.entities.ContentLesson.update(lesson.id, { body: draft });
      await onSaved();
      setDraft(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-lg border border-border/50">
      <div className="flex items-center gap-2 p-3">
        <button
          type="button"
          disabled={!lesson}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex-1 min-w-0 flex items-center gap-2 text-left text-sm font-medium disabled:text-muted-foreground"
        >
          <ChevronDown className={`w-4 h-4 flex-shrink-0 transition-transform ${open ? '' : '-rotate-90'}`} />
          <span>{number}. {title}</span>
        </button>
        <Button size="sm" variant="ghost" disabled={disabled} onClick={onGenerate}>
          {writing ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {writing ? 'Writing' : lesson ? 'Rewrite' : 'Write'}
        </Button>
      </div>
      {open && lesson && (
        <div className="border-t border-border/50 p-4 space-y-4">
          {lesson.claim_flags?.length > 0 && (
            <ul className="list-disc pl-5 text-xs text-chart-4 space-y-1">
              {lesson.claim_flags.map((flag) => <li key={flag}>{flag}</li>)}
            </ul>
          )}
          {draft === null ? (
            <>
              <Button size="sm" variant="outline" disabled={disabled} onClick={() => setDraft(lesson.body)}>Edit text</Button>
              <Markdown>{lesson.body}</Markdown>
            </>
          ) : (
            <>
              <Textarea aria-label={`Text for ${title}`} rows={18} value={draft} onChange={(e) => setDraft(e.target.value)} className="font-mono text-xs" />
              <div className="flex gap-2">
                <Button size="sm" disabled={saving || !draft.trim()} onClick={save}>{saving ? 'Saving' : 'Save text'}</Button>
                <Button size="sm" variant="ghost" onClick={() => setDraft(null)}>Cancel</Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
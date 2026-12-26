import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Plus, Send } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import AgentMessage from './AgentMessage';

const AGENT = 'marketing_manager';
const STARTERS = [
  'Draft a week of LinkedIn and Instagram posts for my approved products',
  'Write 3 TikTok scripts I can edit in CapCut',
  'What is drafted, scheduled and published?',
];

export default function AgentChat({ onActivity }) {
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef(null);

  const open = async (existing) => {
    const next = existing
      ? await base44.agents.getConversation(existing.id)
      : await base44.agents.createConversation({ agent_name: AGENT, metadata: { name: 'Marketing' } });
    setConversation(next);
    setMessages(next.messages || []);
  };

  useEffect(() => {
    base44.agents.listConversations({ agent_name: AGENT }).then((list) => open(list?.[0]));
  }, []);

  useEffect(() => {
    if (!conversation?.id) return;
    return base44.agents.subscribeToConversation(conversation.id, (data) => setMessages(data.messages || []));
  }, [conversation?.id]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  const savedPosts = messages.flatMap((m) => m.tool_calls || []).filter((t) => ['completed', 'success'].includes(t.status)).length;
  useEffect(() => { if (savedPosts) onActivity(); }, [savedPosts]);

  const send = async (text) => {
    const content = text.trim();
    if (!content || !conversation || sending) return;
    setInput('');
    setError('');
    setSending(true);
    try {
      await base44.agents.addMessage(conversation, { role: 'user', content });
    } catch {
      setInput(content);
      setError('The message did not go through. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const waiting = sending || messages[messages.length - 1]?.role === 'user';

  return (
    <Card className="flex flex-col h-[640px] border-border/50">
      <div className="flex items-center justify-between p-4 border-b border-border/50">
        <h2 className="font-semibold">Marketing agent</h2>
        <Button size="sm" variant="ghost" onClick={() => open()}><Plus />New chat</Button>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {!messages.length && (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground mb-3">Ask for a campaign. Drafts land in the queue for your approval.</p>
            {STARTERS.map((s) => (
              <button key={s} type="button" disabled={!conversation} onClick={() => send(s)} className="block w-full text-left text-sm rounded-lg border border-border/50 p-3 hover:border-primary/40 transition-colors">{s}</button>
            ))}
          </div>
        )}
        {messages.map((m, i) => <AgentMessage key={m.id || i} message={m} />)}
        {waiting && <Loader2 aria-label="Working" className="w-4 h-4 animate-spin text-primary" />}
      </div>
      {error && <p role="alert" className="px-4 pb-2 text-xs text-destructive">{error}</p>}
      <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="p-3 border-t border-border/50 flex gap-2">
        <Textarea
          aria-label="Message the marketing agent"
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }}
          placeholder="Describe the campaign you want"
          className="resize-none"
        />
        <Button type="submit" size="icon" aria-label="Send" disabled={!input.trim() || !conversation || sending}><Send /></Button>
      </form>
    </Card>
  );
}
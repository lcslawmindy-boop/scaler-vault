import React from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import Markdown from '@/components/shared/Markdown';

const RUNNING = ['pending', 'running', 'in_progress'];

function ToolStatus({ call }) {
  const running = RUNNING.includes(call.status);
  const results = typeof call.results === 'string' ? call.results : JSON.stringify(call.results || '');
  const failed = ['failed', 'error'].includes(call.status) || /"error"|"success":\s*false/i.test(results);
  const drafting = call.name?.toLowerCase().includes('draftsocialpost');
  const projection = call.display_projection;
  const label = running
    ? projection?.active_label || (drafting ? 'Saving a draft' : 'Checking your data')
    : failed
      ? projection?.error_label || (drafting ? 'A draft could not be saved' : 'A lookup failed')
      : projection?.label || (drafting ? 'Draft saved' : 'Checked your data');
  const Icon = running ? Loader2 : failed ? AlertCircle : Check;
  return (
    <p className={`flex items-center gap-1.5 text-xs mt-1.5 ${failed ? 'text-destructive' : 'text-muted-foreground'}`}>
      <Icon className={`w-3 h-3 ${running ? 'animate-spin' : ''}`} />{label}
    </p>
  );
}

export default function AgentMessage({ message }) {
  if (message.role === 'user') {
    return <p className="ml-auto w-fit max-w-[85%] rounded-2xl bg-primary text-primary-foreground px-4 py-2 text-sm whitespace-pre-wrap">{message.content}</p>;
  }
  return (
    <div className="max-w-[95%]">
      {message.content && <Markdown>{message.content}</Markdown>}
      {message.tool_calls?.map((call, i) => <ToolStatus key={i} call={call} />)}
    </div>
  );
}
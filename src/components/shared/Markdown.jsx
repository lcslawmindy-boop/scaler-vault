import React from 'react';
import ReactMarkdown from 'react-markdown';

export default function Markdown({ children }) {
  return (
    <div className="text-sm leading-relaxed text-foreground/85 break-words space-y-3 [&_h1]:text-xl [&_h1]:font-bold [&_h1]:mt-6 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:mt-6 [&_h3]:font-semibold [&_h3]:mt-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1 [&_a]:text-primary [&_a]:underline [&_code]:font-mono [&_code]:text-primary [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-secondary [&_pre]:p-3 [&_blockquote]:border-l-2 [&_blockquote]:border-primary/40 [&_blockquote]:pl-3">
      <ReactMarkdown>{children}</ReactMarkdown>
    </div>
  );
}
import React from 'react';
import { FileText, Github, Loader2, Lock, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Markdown from '@/components/shared/Markdown';
import { usePremiumContent } from '@/hooks/useCatalog';
import { useCheckout } from '@/hooks/useCheckout';

export default function BuildContent({ build }) {
  const { data, isLoading, isError } = usePremiumContent('build', build.id);
  const checkout = useCheckout();

  if (isLoading) return <Loader2 className="w-6 h-6 animate-spin text-primary" />;
  if (isError) return <p role="alert" className="text-destructive">The build guide could not load. Please refresh the page.</p>;

  if (!data.access) {
    return (
      <Card className="p-6 border-primary/20 bg-primary/5 flex flex-col sm:flex-row sm:items-center gap-4">
        <Lock className="w-6 h-6 text-primary flex-shrink-0" />
        <div className="flex-1">
          <p className="font-semibold mb-1">Get the full build plan</p>
          <p className="text-sm text-muted-foreground">Parts list, assembly steps and the complete guide.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => checkout({ item_type: 'build', item_id: build.id })}><ShoppingCart />Buy for ${build.digital_product_price?.toLocaleString()}</Button>
          <Button asChild variant="outline"><Link to="/pricing">See plans</Link></Button>
        </div>
      </Card>
    );
  }

  const { steps, bom_summary, components, schematics_url, code_url } = data.resources;
  return (
    <div className="space-y-10">
      {(bom_summary || components.length > 0) && (
        <section>
          <h2 className="text-2xl font-bold mb-4">Parts</h2>
          {bom_summary && <p className="text-sm text-foreground/85 leading-relaxed">{bom_summary}</p>}
          {components.map((c, i) => <p key={i} className="text-sm py-2 border-b border-border/30">{c.quantity} × {c.name}{c.cost_estimate ? `, $${c.cost_estimate.toFixed(2)}` : ''}</p>)}
        </section>
      )}
      {data.lessons.map((l) => <section key={l.number}><Markdown>{l.body}</Markdown></section>)}
      {!data.lessons.length && steps.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-4">Assembly steps</h2>
          <ol className="space-y-5">
            {steps.map((s, i) => <li key={i}><h3 className="font-semibold">{i + 1}. {s.title}</h3><p className="text-sm text-muted-foreground mt-1">{s.description}</p></li>)}
          </ol>
        </section>
      )}
      <div className="flex flex-wrap gap-3">
        {schematics_url && <Button asChild variant="outline"><a href={schematics_url} target="_blank" rel="noopener noreferrer"><FileText />Schematics</a></Button>}
        {code_url && <Button asChild variant="outline"><a href={code_url} target="_blank" rel="noopener noreferrer"><Github />Code</a></Button>}
      </div>
    </div>
  );
}
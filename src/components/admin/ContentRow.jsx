import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { claimWarnings, expectedNumbers, missingNumbers, statusOf } from '@/lib/contentReview';

const STATUS = {
  pending: 'bg-chart-4/15 text-chart-4 border-chart-4/30',
  approved: 'bg-chart-3/15 text-chart-3 border-chart-3/30',
  rejected: 'bg-destructive/15 text-destructive border-destructive/30',
};

export default function ContentRow({ type, item, lessons, onReview }) {
  const total = expectedNumbers(type, item).length;
  const written = total - missingNumbers(type, item, lessons).length;
  const warned = claimWarnings(item).length > 0 || lessons.some((l) => l.claim_flags?.length);
  const price = type === 'course' ? item.price : item.digital_product_price;

  return (
    <Card className="p-4 border-border/50 flex flex-col sm:flex-row sm:items-center gap-3">
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-sm">{item.title}</h3>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-muted-foreground">
          <span>${price?.toLocaleString()}</span>
          <span>{type === 'course' ? `${written} of ${total} lessons written` : written ? 'Guide written' : `${item.steps?.length || 0} steps, no guide yet`}</span>
          {warned && <span className="flex items-center gap-1 text-chart-4"><AlertTriangle className="w-3 h-3" />Check claims</span>}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Badge variant="outline" className={`capitalize ${STATUS[statusOf(item)]}`}>{statusOf(item)}</Badge>
        <Button size="sm" variant="outline" onClick={onReview}>Review</Button>
      </div>
    </Card>
  );
}
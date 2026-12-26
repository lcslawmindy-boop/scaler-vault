import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PRODUCT_LADDER } from '@/lib/productLadder';
import { useCheckout } from '@/hooks/useCheckout';

const FEATURES = {
  starter: ['Every Starter build plan', 'Parts lists and assembly steps', 'Full build guides'],
  pro: ['Every build plan in the vault', 'Every course in the library', 'New releases as they are approved'],
  elite: ['Everything in Pro', 'Two 60-minute 1-on-1 sessions a month', 'Consultation on your own build'],
};

export default function Pricing() {
  const checkout = useCheckout();
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <h1 className="text-4xl sm:text-5xl font-black mb-3">Choose your access</h1>
      <p className="text-muted-foreground text-lg max-w-xl mb-10">Join monthly, or buy a single course or build plan once and keep it.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
        {['starter', 'pro', 'elite'].map((tier) => {
          const plan = PRODUCT_LADDER[tier];
          return (
            <Card key={tier} className={`p-6 flex flex-col ${plan.highlight ? 'border-primary/50 bg-primary/5' : 'border-border/50'}`}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg">{plan.name}</h2>
                {plan.highlight && <Badge>Full access</Badge>}
              </div>
              <p className="mb-6"><span className="text-4xl font-black">${plan.price}</span><span className="text-muted-foreground text-sm"> / month</span></p>
              <ul className="space-y-3 text-sm flex-1 mb-8">
                {FEATURES[tier].map((f) => <li key={f} className="flex gap-2"><Check className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />{f}</li>)}
              </ul>
              <Button size="lg" variant={plan.highlight ? 'default' : 'outline'} onClick={() => checkout({ item_type: 'plan', tier })}>Get {plan.name}</Button>
            </Card>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-3">
        <Button asChild variant="outline"><Link to="/courses">Browse single courses</Link></Button>
        <Button asChild variant="outline"><Link to="/marketplace">Browse single build plans</Link></Button>
      </div>
    </div>
  );
}
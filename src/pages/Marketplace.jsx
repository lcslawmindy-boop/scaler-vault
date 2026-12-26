import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingCart } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useBuilds } from '@/hooks/useCatalog';
import { useCheckout } from '@/hooks/useCheckout';

const CATEGORIES = {
  energy_systems: 'Energy Systems',
  bio_signal_systems: 'Bio/Signal',
  communication_systems: 'Communication',
  demonstration_builds: 'Demo Builds',
};

export default function Marketplace() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const { data: builds = [], isLoading } = useBuilds();
  const checkout = useCheckout();

  useEffect(() => { base44.analytics.track({ eventName: 'marketplace_view' }); }, []);

  const visible = builds.filter((b) =>
    (category === 'all' || b.category === category) &&
    `${b.title} ${b.short_description || ''}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-black mb-3">Build Marketplace</h1>
      <p className="text-muted-foreground text-lg max-w-2xl mb-8">Buy a single build plan: parts list, assembly steps and the full guide.</p>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-3.5 w-4 h-4 text-muted-foreground" />
        <Input aria-label="Search builds" placeholder="Search builds" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 h-11 bg-secondary/40" />
      </div>
      <div className="flex gap-2 flex-wrap mb-8">
        {[['all', 'All Categories'], ...Object.entries(CATEGORIES)].map(([key, label]) => (
          <Button key={key} size="sm" variant={category === key ? 'default' : 'secondary'} onClick={() => setCategory(key)}>{label}</Button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading && [0, 1, 2].map((i) => <div key={i} className="h-80 rounded-xl bg-secondary animate-pulse" />)}
        {visible.map((build) => (
          <Card key={build.id} className="overflow-hidden border-border/50 flex flex-col hover:border-primary/30 transition-colors">
            <Link to={`/build/${build.slug || build.id}`} className="block h-44 bg-secondary grid-pattern">
              {build.image_url && <img src={build.image_url} alt={build.title} className="w-full h-full object-cover" />}
            </Link>
            <div className="p-5 flex flex-col flex-1">
              <Badge variant="outline" className="w-fit mb-3">{CATEGORIES[build.category]}</Badge>
              <Link to={`/build/${build.slug || build.id}`} className="font-semibold mb-2 hover:text-primary">{build.title}</Link>
              <p className="text-sm text-muted-foreground mb-5 flex-1 line-clamp-3">{build.short_description}</p>
              <div className="flex items-center justify-between pt-4 border-t border-border/30">
                <span className="text-2xl font-bold">${build.digital_product_price?.toLocaleString()}</span>
                <Button size="sm" onClick={() => checkout({ item_type: 'build', item_id: build.id })}><ShoppingCart />Buy</Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
      {!isLoading && !visible.length && (
        <p className="text-center text-muted-foreground py-16">{builds.length ? 'No builds match your search.' : 'The first build plans are being reviewed. Check back soon.'}</p>
      )}
    </div>
  );
}
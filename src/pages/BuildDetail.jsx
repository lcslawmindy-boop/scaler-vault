import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Clock } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import BuildContent from '@/components/builds/BuildContent';

const CATEGORY_LABELS = {
  energy_systems: 'Energy Systems',
  bio_signal_systems: 'Bio/Signal',
  communication_systems: 'Communication',
  demonstration_builds: 'Demo Builds',
};

export default function BuildDetail() {
  const { id } = useParams();
  const { data: build, isLoading } = useQuery({
    queryKey: ['catalog', 'build', id],
    queryFn: () => base44.entities.Build.filter({ $or: [{ slug: id }, { id }] }).then((results) => results[0] || null),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!build) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-6">
        <p className="text-muted-foreground">This build isn't available.</p>
        <Button asChild><Link to="/vault"><ArrowLeft />Back to Vault</Link></Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/vault" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8">
        <ArrowLeft className="w-4 h-4" />Back to Vault
      </Link>
      {build.image_url && <img src={build.image_url} alt={build.title} className="w-full h-64 sm:h-96 object-cover rounded-2xl mb-8 border border-border/50" />}
      <div className="flex gap-2 mb-5 flex-wrap">
        <Badge>{CATEGORY_LABELS[build.category]}</Badge>
        {build.difficulty && <Badge variant="outline" className="capitalize">{build.difficulty}</Badge>}
        {build.estimated_hours && <Badge variant="outline" className="gap-1.5"><Clock className="w-3 h-3" />{build.estimated_hours}h</Badge>}
        {build.estimated_build_cost && <Badge variant="outline">Parts about ${build.estimated_build_cost.toLocaleString()}</Badge>}
      </div>
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{build.title}</h1>
      <p className="text-lg text-muted-foreground mb-8">{build.overview || build.description || build.short_description}</p>
      <BuildContent build={build} />
    </div>
  );
}
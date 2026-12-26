import React, { useState } from 'react';
import { BookOpen, Package, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import CourseCard from '@/components/courses/CourseCard';
import { CATEGORY_LABELS } from '@/lib/courseData';
import { useCourses } from '@/hooks/useCatalog';
import { useCheckout } from '@/hooks/useCheckout';

const BUNDLE_PRICE = 1497;

export default function Courses() {
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const { data: courses = [], isLoading } = useCourses();
  const checkout = useCheckout();

  const visible = courses.filter((c) =>
    (category === 'all' || c.category === category) &&
    `${c.title} ${c.short_description}`.toLowerCase().includes(search.toLowerCase()));
  const savings = courses.reduce((sum, c) => sum + c.price, 0) - BUNDLE_PRICE;

  return (
    <div className="min-h-screen">
      <div className="relative overflow-hidden border-b border-border/50">
        <div className="absolute inset-0 grid-pattern opacity-25" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-12">
          <Badge className="mb-5 bg-accent/15 text-accent border-accent/25"><BookOpen className="w-3 h-3 mr-1.5" />Research Library</Badge>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-4">Deep-Dive <span className="text-primary">Engineering Courses</span></h1>
          <p className="text-muted-foreground max-w-xl text-lg">Electromagnetic theory, energy systems, signal processing and physics frameworks. The first module of each course is free to read.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex flex-wrap gap-2">
            {[['all', 'All Topics'], ...Object.entries(CATEGORY_LABELS)].map(([key, label]) => (
              <Button key={key} size="sm" variant={category === key ? 'default' : 'outline'} onClick={() => setCategory(key)}>{label}</Button>
            ))}
          </div>
          <div className="relative w-full sm:w-56 flex-shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input aria-label="Search courses" placeholder="Search courses" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8 bg-secondary" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {isLoading && [0, 1, 2, 3].map((i) => <div key={i} className="h-64 rounded-xl bg-secondary animate-pulse" />)}
          {visible.map((course, i) => <CourseCard key={course.id} course={course} index={i} />)}
        </div>
        {!isLoading && !visible.length && (
          <p className="text-center text-muted-foreground py-16">{courses.length ? 'No courses match. Try a different filter.' : 'The first courses are being reviewed. Check back soon.'}</p>
        )}

        {savings > 0 && (
          <Card className="mt-14 p-8 border-accent/25 bg-accent/5 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-black mb-2">All {courses.length} courses, one price</h2>
              <p className="text-muted-foreground">${BUNDLE_PRICE.toLocaleString()} once. That is ${savings.toLocaleString()} less than buying them one by one.</p>
            </div>
            <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90" onClick={() => checkout({ item_type: 'bundle' })}><Package />Get the bundle</Button>
          </Card>
        )}
      </div>
    </div>
  );
}
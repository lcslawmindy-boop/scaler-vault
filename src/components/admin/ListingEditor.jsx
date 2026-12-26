import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function ListingEditor({ type, item, onSaved }) {
  const priceKey = type === 'course' ? 'price' : 'digital_product_price';
  const textKey = type === 'course' ? 'description' : 'overview';
  const initial = { title: item.title, [priceKey]: item[priceKey] ?? 0, short_description: item.short_description || '', [textKey]: item[textKey] || '' };
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const changed = Object.keys(form).some((k) => String(form[k]) !== String(initial[k]));
  const valid = form.title.trim() && Number(form[priceKey]) > 0;
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const save = async () => {
    setSaving(true);
    try {
      const entity = type === 'course' ? base44.entities.Course : base44.entities.Build;
      await entity.update(item.id, { ...form, [priceKey]: Number(form[priceKey]) });
      await onSaved();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
      <div className="sm:col-span-3 space-y-1.5">
        <Label htmlFor="listing-title">Title</Label>
        <Input id="listing-title" value={form.title} onChange={set('title')} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="listing-price">Price (USD)</Label>
        <Input id="listing-price" type="number" min="1" value={form[priceKey]} onChange={set(priceKey)} />
      </div>
      <div className="sm:col-span-4 space-y-1.5">
        <Label htmlFor="listing-short">Short description</Label>
        <Textarea id="listing-short" rows={2} value={form.short_description} onChange={set('short_description')} />
      </div>
      <div className="sm:col-span-4 space-y-1.5">
        <Label htmlFor="listing-text">Sales page text</Label>
        <Textarea id="listing-text" rows={4} value={form[textKey]} onChange={set(textKey)} />
      </div>
      {changed && (
        <Button size="sm" className="w-fit" disabled={saving || !valid} onClick={save}>{saving ? 'Saving' : 'Save listing'}</Button>
      )}
    </div>
  );
}
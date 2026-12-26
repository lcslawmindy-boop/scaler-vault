import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, FileText, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function MasterDocuments() {
  const [openingId, setOpeningId] = useState(null);
  const { data: docs = [], isLoading } = useQuery({
    queryKey: ['admin-documents'],
    queryFn: () => base44.entities.AdminDocument.list('sort_order', 100),
  });

  const openDocument = async (doc) => {
    // Opened before the request so the browser doesn't block the new tab.
    const tab = window.open('', '_blank');
    setOpeningId(doc.id);
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: doc.file_uri });
      if (tab) tab.location.href = signed_url;
      else window.location.href = signed_url;
    } catch (error) {
      tab?.close();
      throw error;
    } finally {
      setOpeningId(null);
    }
  };

  if (isLoading) return <Loader2 className="w-5 h-5 animate-spin text-primary" />;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {docs.map((doc) => (
        <Card key={doc.id} className="p-5 border-border/50 flex gap-4">
          <FileText className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm">{doc.title}</h3>
            <p className="text-xs text-muted-foreground mt-1 mb-3">{doc.description}</p>
            <div className="flex items-center justify-between gap-2">
              <Badge variant="outline">{doc.category}</Badge>
              <Button size="sm" variant="outline" disabled={openingId === doc.id} onClick={() => openDocument(doc)}>
                {openingId === doc.id ? <Loader2 className="animate-spin" /> : <Download />}
                Open PDF
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
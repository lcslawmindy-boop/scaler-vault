import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { getUser, getContentItem, hasAccess } from '../../shared/access.ts';

// Returns lesson text and build resources, withholding paid parts from non-buyers.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const { type, id } = await req.json().catch(() => ({}));
    if (!['course', 'build'].includes(type) || typeof id !== 'string' || !id) {
      return Response.json({ error: 'type and id are required' }, { status: 400 });
    }
    const user = await getUser(base44);
    const item = await getContentItem(base44, type, id);
    const visible = item && item.is_published && item.review_status === 'approved';
    if (!item || (!visible && user?.role !== 'admin')) {
      return Response.json({ error: 'Not found' }, { status: 404 });
    }

    const access = await hasAccess(base44, user, type, item);
    const { items } = await base44.asServiceRole.entities.ContentLesson.filter(
      { content_type: type, content_id: id },
      { sort: 'number', limit: 50 },
    );
    const lessons = items.map((l) => ({
      number: l.number,
      title: l.title,
      is_preview: !!l.is_preview,
      body: access || l.is_preview ? l.body : null,
    }));
    const resources = access && type === 'build'
      ? {
          steps: item.steps || [],
          bom_summary: item.bom_summary,
          components: item.components || [],
          schematics_url: item.schematics_url,
          code_url: item.code_url,
        }
      : null;
    return Response.json({ access, lessons, resources });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { requireAdmin } from '../../shared/access.ts';
import { publishPost, AUTO_PLATFORMS } from '../../shared/social.ts';

// With post_id: publishes that approved post now. Without: publishes approved posts that are due.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const denied = await requireAdmin(base44);
    if (denied) return denied;

    const { post_id } = await req.json().catch(() => ({}));
    const query = { status: 'approved', platform: { $in: AUTO_PLATFORMS } };
    if (post_id) query.id = post_id;
    else query.scheduled_at = { $lte: new Date().toISOString() };

    const { items } = await base44.asServiceRole.entities.SocialPost.filter(query, { sort: 'scheduled_at', limit: 5 });
    if (post_id && !items.length) {
      return Response.json({ error: 'Only approved LinkedIn and Instagram posts can be published from here' }, { status: 400 });
    }
    const results = [];
    for (const post of items) {
      const done = await publishPost(base44, post);
      results.push({ id: done.id, status: done.status, error: done.error });
    }
    return Response.json({ results });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
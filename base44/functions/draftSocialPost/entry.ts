import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { requireAdmin } from '../../shared/access.ts';

const PLATFORMS = ['linkedin', 'instagram', 'tiktok', 'facebook', 'x', 'youtube'];

// The marketing agent's only way to write posts: always saved as a draft for approval.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const denied = await requireAdmin(base44);
    if (denied) return denied;

    const { platform, caption, campaign, video_script, image_prompt, scheduled_at } = await req.json().catch(() => ({}));
    if (!PLATFORMS.includes(platform) || !caption) {
      return Response.json({ error: `caption and a platform (${PLATFORMS.join(', ')}) are required` }, { status: 400 });
    }
    const when = scheduled_at ? new Date(scheduled_at) : null;
    if (when && isNaN(when.getTime())) return Response.json({ error: 'scheduled_at must be an ISO date' }, { status: 400 });

    let image_url;
    if (image_prompt) {
      const image = await base44.asServiceRole.integrations.Core.GenerateImage({ prompt: image_prompt, aspect_ratio: '1:1' });
      image_url = image.url;
    }
    const post = await base44.asServiceRole.entities.SocialPost.create({
      platform,
      caption,
      campaign,
      video_script,
      image_url,
      scheduled_at: when ? when.toISOString() : undefined,
      status: 'draft',
    });
    return Response.json({ success: true, post_id: post.id, status: 'draft' });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
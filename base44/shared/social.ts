export const AUTO_PLATFORMS = ['linkedin', 'instagram'];

async function call(url, options = {}) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(30000) });
  const text = await res.text();
  let data = {};
  try { data = text ? JSON.parse(text) : {}; } catch { /* non-JSON reply */ }
  if (!res.ok) throw new Error(data.error?.message || data.message || `Platform replied ${res.status}`);
  return { data, headers: res.headers };
}

async function postToLinkedIn(post, token) {
  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    'X-Restli-Protocol-Version': '2.0.0',
  };
  const { data: me } = await call('https://api.linkedin.com/v2/userinfo', { headers });
  const author = `urn:li:person:${me.sub}`;

  let media;
  if (post.image_url) {
    const { data: upload } = await call('https://api.linkedin.com/v2/assets?action=registerUpload', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        registerUploadRequest: {
          recipes: ['urn:li:digitalmediaRecipe:feedshare-image'],
          owner: author,
          serviceRelationships: [{ relationshipType: 'OWNER', identifier: 'urn:li:userGeneratedContent' }],
        },
      }),
    });
    const image = await fetch(post.image_url, { signal: AbortSignal.timeout(30000) });
    if (!image.ok) throw new Error('Could not load the post image');
    const target = upload.value.uploadMechanism['com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'].uploadUrl;
    await call(target, { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: await image.arrayBuffer() });
    media = [{ status: 'READY', media: upload.value.asset }];
  }

  const { data, headers: resHeaders } = await call('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      author,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: { text: post.caption },
          shareMediaCategory: media ? 'IMAGE' : 'NONE',
          ...(media ? { media } : {}),
        },
      },
      visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' },
    }),
  });
  return data.id || resHeaders.get('x-restli-id');
}

async function postToInstagram(post, token) {
  if (!post.image_url) throw new Error('Instagram posts need an image');
  const base = 'https://graph.instagram.com';
  const auth = `access_token=${encodeURIComponent(token)}`;
  const { data: me } = await call(`${base}/me?fields=id,username&${auth}`);
  const { data: container } = await call(`${base}/${me.id}/media`, {
    method: 'POST',
    body: new URLSearchParams({ image_url: post.image_url, caption: post.caption, access_token: token }),
  });
  for (let i = 0; i < 12; i++) {
    const { data } = await call(`${base}/${container.id}?fields=status_code&${auth}`);
    if (data.status_code === 'FINISHED') break;
    if (data.status_code === 'ERROR') throw new Error('Instagram could not process the image');
    await new Promise((r) => setTimeout(r, 3000));
  }
  const { data } = await call(`${base}/${me.id}/media_publish`, {
    method: 'POST',
    body: new URLSearchParams({ creation_id: container.id, access_token: token }),
  });
  return data.id;
}

export async function publishPost(base44, post) {
  const posts = base44.asServiceRole.entities.SocialPost;
  await posts.update(post.id, { status: 'publishing', error: '' });
  try {
    const { accessToken } = await base44.asServiceRole.connectors.getConnection(post.platform)
      .catch(() => { throw new Error(`${post.platform === 'linkedin' ? 'LinkedIn' : 'Instagram'} isn't connected yet`); });
    const external_id = post.platform === 'linkedin'
      ? await postToLinkedIn(post, accessToken)
      : await postToInstagram(post, accessToken);
    return await posts.update(post.id, { status: 'published', external_id, published_at: new Date().toISOString() });
  } catch (error) {
    return await posts.update(post.id, { status: 'failed', error: error.message });
  }
}
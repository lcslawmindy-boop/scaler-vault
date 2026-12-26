export async function getUser(base44) {
  return await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
}

// Returns an error Response when the caller isn't an admin, otherwise null.
export async function requireAdmin(base44) {
  const user = await getUser(base44);
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'admin') return Response.json({ error: 'Admin access required' }, { status: 403 });
  return null;
}

export async function getContentItem(base44, type, id) {
  const entity = type === 'course' ? 'Course' : 'Build';
  return await base44.asServiceRole.entities[entity].get(id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
}

// Access comes only from completed Purchase records, which customers can't write.
export async function hasAccess(base44, user, type, item) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  const { items } = await base44.asServiceRole.entities.Purchase.filter(
    { user_email: user.email, status: 'completed' },
    { sort: '-created_date', limit: 200 },
  );
  return items.some((p) => {
    if (p.item_type === type && p.item_id === item.id) return true;
    if (p.item_type === 'bundle') return type === 'course';
    if (p.item_type !== 'plan') return false;
    if (p.tier === 'pro' || p.tier === 'elite') return true;
    return p.tier === 'starter' && type === 'build' && ['free', 'starter'].includes(item.tier_required);
  });
}
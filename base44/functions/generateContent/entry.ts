import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { requireAdmin, getContentItem } from '../../shared/access.ts';

const RULES = `Editorial rules (always follow):
- Teach clearly and in depth, in markdown, with headings, worked numbers and practical exercises. Use bullet lists instead of markdown tables, and plain-text formulas instead of LaTeX.
- Separate established physics from the source author's hypotheses. Attribute speculative ideas ("Bearden argued that...") and say where mainstream science disagrees or evidence is missing.
- Never state or imply that anything diagnoses, treats, cures or prevents a disease, or that a device produces more energy than it consumes. Discuss such claims only as history or as claims to test, with a fair measurement method.
- Never instruct anyone to use a device on people or animals. Bio-related builds are bench instruments for phantoms or test samples only.
- Give specific safety guidance for mains or high voltage, lasers, RF, strong magnets, heat and chemicals.
- Don't invent citations, patent numbers, test results or testimonials. If a detail is unknown, say so.`;

const SCHEMA = {
  type: 'object',
  properties: {
    body: { type: 'string', description: 'The complete text in markdown' },
    claim_flags: {
      type: 'array',
      items: { type: 'string' },
      description: 'Short notes on health, energy, safety or factual claims in the source material or text that a human must check. Empty if none.',
    },
  },
  required: ['body', 'claim_flags'],
};

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const denied = await requireAdmin(base44);
    if (denied) return denied;

    const { type, id, number = 1 } = await req.json().catch(() => ({}));
    if (!['course', 'build'].includes(type) || !id) {
      return Response.json({ error: 'type and id are required' }, { status: 400 });
    }
    const item = await getContentItem(base44, type, id);
    if (!item) return Response.json({ error: 'Not found' }, { status: 404 });

    let title;
    let task;
    if (type === 'course') {
      const module = (item.modules || []).find((m) => m.number === number);
      if (!module) return Response.json({ error: 'Module not found' }, { status: 404 });
      title = module.title;
      task = `Write the full lesson for module ${number} of the course "${item.title}".
Course description: ${item.description || item.short_description}
Learning outcomes: ${item.learning_outcomes || 'not given'}
Course outline: ${(item.modules || []).map((m) => `${m.number}. ${m.title}`).join('; ')}
This module: ${module.title}. ${module.description || ''}
Aim for 1,500 to 2,200 words: learning goals, explanation, a worked example, a hands-on or paper exercise, a 5-question quiz with answers, and a summary. Don't repeat other modules.`;
    } else {
      title = `${item.title}: build guide`;
      task = `Write the complete build guide for "${item.title}".
Overview: ${item.overview || item.short_description}
Parts notes: ${item.bom_summary || 'not given'}
Existing steps: ${JSON.stringify(item.steps || [])}
Cover: what it does and doesn't do, skills and tools, safety, a parts list, step-by-step assembly with a checkpoint per step, testing with a fair input/output measurement method, and troubleshooting. Keep the existing steps' technical values. Point out any that look inconsistent instead of silently changing them. Aim for 2,000 to 2,800 words.`;
    }

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are a senior electrical engineer and technical educator writing paid learning material.\n\n${RULES}\n\n${task}`,
      response_json_schema: SCHEMA,
      model: 'claude_opus_5_6',
    });
    if (!result?.body) return Response.json({ error: 'The AI returned no text. Please try again.' }, { status: 502 });

    const lessons = base44.asServiceRole.entities.ContentLesson;
    const data = {
      content_type: type,
      content_id: id,
      number,
      title,
      body: result.body,
      claim_flags: result.claim_flags || [],
      is_preview: type === 'course' && number === 1,
    };
    // New text always needs a fresh approval before customers can see it.
    if (item.review_status === 'approved') {
      const entity = type === 'course' ? 'Course' : 'Build';
      await base44.asServiceRole.entities[entity].update(id, { review_status: 'pending' });
    }
    const { items } = await lessons.filter({ content_type: type, content_id: id, number }, { limit: 1 });
    const lesson = items[0] ? await lessons.update(items[0].id, data) : await lessons.create(data);
    return Response.json({ lesson });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
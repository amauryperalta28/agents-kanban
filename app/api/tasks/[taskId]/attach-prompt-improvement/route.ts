import { NextRequest } from 'next/server';
import { z } from 'zod';
import * as taskService from '@/lib/services/taskService';
import { toHttpError } from '@/lib/errors';

type Ctx = { params: Promise<{ taskId: string }> };

const postSchema = z.object({ content: z.string() });

export async function POST(request: NextRequest, ctx: Ctx) {
  try {
    const { taskId } = await ctx.params;
    const body = await request.json();
    const { content } = postSchema.parse(body);
    const fileName = taskService.attachPromptImprovement(taskId, content);
    return Response.json({ ok: true, fileName }, { status: 201 });
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

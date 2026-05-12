import { NextRequest } from 'next/server';
import { z } from 'zod';
import * as taskService from '@/lib/services/taskService';
import { toHttpError } from '@/lib/errors';

type Ctx = { params: Promise<{ taskId: string }> };

export async function GET(_request: NextRequest, ctx: Ctx) {
  try {
    const { taskId } = await ctx.params;
    const task = taskService.getTask(taskId);
    return Response.json(task);
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

const patchSchema = z.object({ content: z.string() });

export async function PATCH(request: NextRequest, ctx: Ctx) {
  try {
    const { taskId } = await ctx.params;
    const body = await request.json();
    const { content } = patchSchema.parse(body);
    const task = taskService.updateTaskContent(taskId, content);
    return Response.json(task);
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

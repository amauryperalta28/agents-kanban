import { NextRequest } from 'next/server';
import { z } from 'zod';
import * as taskService from '@/lib/services/taskService';
import { toHttpError } from '@/lib/errors';

type Ctx = { params: Promise<{ taskId: string; fileName: string }> };

export async function GET(_request: NextRequest, ctx: Ctx) {
  try {
    const { taskId, fileName } = await ctx.params;
    const content = taskService.readTaskFile(taskId, fileName);
    return Response.json({ content });
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

const putSchema = z.object({ content: z.string() });

export async function PUT(request: NextRequest, ctx: Ctx) {
  try {
    const { taskId, fileName } = await ctx.params;
    const body = await request.json();
    const { content } = putSchema.parse(body);
    taskService.writeTaskFile(taskId, fileName, content);
    return Response.json({ ok: true });
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

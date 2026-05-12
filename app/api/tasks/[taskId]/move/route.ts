import { NextRequest } from 'next/server';
import { z } from 'zod';
import * as taskService from '@/lib/services/taskService';
import { toHttpError } from '@/lib/errors';

type Ctx = { params: Promise<{ taskId: string }> };

const moveSchema = z.object({ toColumnId: z.string().min(1) });

export async function POST(request: NextRequest, ctx: Ctx) {
  try {
    const { taskId } = await ctx.params;
    const body = await request.json();
    const { toColumnId } = moveSchema.parse(body);
    const task = taskService.moveTask(taskId, toColumnId);
    return Response.json(task);
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

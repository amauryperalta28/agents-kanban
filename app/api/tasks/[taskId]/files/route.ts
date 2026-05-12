import { NextRequest } from 'next/server';
import * as taskService from '@/lib/services/taskService';
import { toHttpError } from '@/lib/errors';

type Ctx = { params: Promise<{ taskId: string }> };

export async function GET(_request: NextRequest, ctx: Ctx) {
  try {
    const { taskId } = await ctx.params;
    const files = taskService.listTaskFiles(taskId);
    return Response.json(files);
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

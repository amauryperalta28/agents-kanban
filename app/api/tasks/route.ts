import { NextRequest } from 'next/server';
import { z } from 'zod';
import * as taskService from '@/lib/services/taskService';
import { toHttpError } from '@/lib/errors';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const columnId = searchParams.get('columnId');
    if (!columnId) {
      return Response.json({ error: 'columnId query param is required' }, { status: 400 });
    }
    const tasks = taskService.listTasks(columnId);
    return Response.json(tasks);
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

const createSchema = z.object({
  columnId: z.string().min(1),
  name: z.string().min(1),
  description: z.string().default(''),
  prompt: z.string().default(''),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { columnId, name, description, prompt } = createSchema.parse(body);
    const task = taskService.createTask(columnId, name, description, prompt);
    return Response.json(task, { status: 201 });
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

import { NextRequest } from 'next/server';
import { z } from 'zod';
import * as columnService from '@/lib/services/columnService';
import { toHttpError } from '@/lib/errors';

type Ctx = { params: Promise<{ boardId: string }> };

export async function GET(_request: NextRequest, ctx: Ctx) {
  try {
    const { boardId } = await ctx.params;
    const columns = columnService.listColumns(boardId);
    return Response.json(columns);
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

const createSchema = z.object({ name: z.string().min(1) });

export async function POST(request: NextRequest, ctx: Ctx) {
  try {
    const { boardId } = await ctx.params;
    const body = await request.json();
    const { name } = createSchema.parse(body);
    const column = columnService.createColumn(boardId, name);
    return Response.json(column, { status: 201 });
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

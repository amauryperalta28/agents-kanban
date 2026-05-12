import { NextRequest } from 'next/server';
import { z } from 'zod';
import * as boardService from '@/lib/services/boardService';
import { toHttpError } from '@/lib/errors';

type Ctx = { params: Promise<{ boardId: string }> };

const renameSchema = z.object({ name: z.string().min(1) });

export async function PATCH(request: NextRequest, ctx: Ctx) {
  try {
    const { boardId } = await ctx.params;
    const body = await request.json();
    const { name } = renameSchema.parse(body);
    const board = boardService.renameBoard(boardId, name);
    return Response.json(board);
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

export async function DELETE(_request: NextRequest, ctx: Ctx) {
  try {
    const { boardId } = await ctx.params;
    boardService.deleteBoard(boardId);
    return new Response(null, { status: 204 });
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

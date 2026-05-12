import { NextRequest } from 'next/server';
import { z } from 'zod';
import * as columnService from '@/lib/services/columnService';
import { toHttpError } from '@/lib/errors';

type Ctx = { params: Promise<{ columnId: string }> };

const patchSchema = z.object({
  name: z.string().min(1).optional(),
  orderedColumnIds: z.array(z.string()).optional(),
  boardId: z.string().optional(),
});

export async function PATCH(request: NextRequest, ctx: Ctx) {
  try {
    const { columnId } = await ctx.params;
    const body = await request.json();
    const parsed = patchSchema.parse(body);

    if (parsed.orderedColumnIds && parsed.boardId) {
      const columns = columnService.reorderColumns(parsed.boardId, parsed.orderedColumnIds);
      return Response.json(columns);
    }

    if (parsed.name) {
      const column = columnService.renameColumn(columnId, parsed.name);
      return Response.json(column);
    }

    return Response.json({ error: 'No valid update fields provided' }, { status: 400 });
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

export async function DELETE(_request: NextRequest, ctx: Ctx) {
  try {
    const { columnId } = await ctx.params;
    columnService.deleteColumn(columnId);
    return new Response(null, { status: 204 });
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

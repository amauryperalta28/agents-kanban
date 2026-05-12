import { NextRequest } from 'next/server';
import { z } from 'zod';
import * as boardService from '@/lib/services/boardService';
import { toHttpError } from '@/lib/errors';

export async function GET() {
  try {
    const boards = boardService.listBoards();
    return Response.json(boards);
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

const createSchema = z.object({ name: z.string().min(1) });

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name } = createSchema.parse(body);
    const board = boardService.createBoard(name);
    return Response.json(board, { status: 201 });
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

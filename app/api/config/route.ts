import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getWorkspaceConfig, saveWorkspaceConfig } from '@/lib/filesystem/pathResolver';
import { toHttpError } from '@/lib/errors';

export async function GET() {
  try {
    const config = getWorkspaceConfig();
    return Response.json({ workspacePath: config?.workspacePath ?? null });
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

const schema = z.object({ workspacePath: z.string().min(1) });

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { workspacePath } = schema.parse(body);
    saveWorkspaceConfig({ workspacePath });
    return Response.json({ workspacePath });
  } catch (error) {
    const { status, message } = toHttpError(error);
    return Response.json({ error: message }, { status });
  }
}

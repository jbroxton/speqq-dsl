import { NextRequest, NextResponse } from 'next/server'
import { applyOps, mapPromptToOps } from '@/lib/ops'
import { proposeOps } from '@/lib/chat_to_ops'

export async function POST(req: NextRequest) {
  try {
    const { prompt, spec } = await req.json()
    if (!prompt || !spec) {
      return NextResponse.json({ error: 'Missing prompt or spec' }, { status: 400 })
    }

    // For now, use local deterministic mapping. Later, attempt Ollama first, then fallback.
    const res = await proposeOps(prompt, spec)
    return NextResponse.json(res)
  } catch (e: any) {
    return NextResponse.json({ valid: false, errors: [e.message || 'Unknown error'], ops: [], source: 'fallback' }, { status: 500 })
  }
}


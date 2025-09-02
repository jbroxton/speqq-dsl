import { NextRequest, NextResponse } from 'next/server'
import { SYSTEM_PROMPT, USER_PROMPT_TEMPLATE } from '@/lib/ai-prompt'
import { generateSpeqqFromPrompt } from '@/lib/start-generator'

export async function POST(req: NextRequest) {
  try {
    const { prompt, currentPRD } = await req.json()
    
    // First, try Ollama if available; otherwise fall back to a local deterministic generator
    let prdYaml: string | null = null
    
    try {
      // Ping Ollama
      await fetch('http://localhost:11434/api/tags', { method: 'GET' })

      // Prepare the message
      const userPrompt = USER_PROMPT_TEMPLATE(prompt, currentPRD)
      
      // Call Ollama API
      const response = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama3.2',
          prompt: `${SYSTEM_PROMPT}\n\n${userPrompt}`,
          stream: false,
          options: { temperature: 0.7 }
        }),
      })
      
      if (response.ok) {
        const data = await response.json()
        const responseText = data.response || ''
        const yamlMatch = responseText.match(/```yaml\n([\s\S]*?)```/) || responseText.match(/```\n([\s\S]*?)```/)
        prdYaml = (yamlMatch ? yamlMatch[1] : responseText).trim()
      }
    } catch {
      // Ignore; will fall back below
    }

    if (!prdYaml) {
      // Local, offline-safe fallback (mocked AI)
      prdYaml = generateSpeqqFromPrompt(String(prompt || ''))
    }

    return NextResponse.json({ prd: prdYaml })
    
  } catch (error: any) {
    console.error('Generation error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate PRD' },
      { status: 500 }
    )
  }
}

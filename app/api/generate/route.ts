import { NextRequest, NextResponse } from 'next/server'
import { SYSTEM_PROMPT, USER_PROMPT_TEMPLATE } from '@/lib/ai-prompt'

export async function POST(req: NextRequest) {
  try {
    const { prompt, currentPRD } = await req.json()
    
    // Check if Ollama is running
    try {
      await fetch('http://localhost:11434/api/tags')
    } catch {
      return NextResponse.json(
        { error: 'Ollama is not running. Please start Ollama first.' },
        { status: 503 }
      )
    }
    
    // Prepare the message
    const userPrompt = USER_PROMPT_TEMPLATE(prompt, currentPRD)
    
    // Call Ollama API
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama3.2', // or 'mistral', 'codellama', etc.
        prompt: `${SYSTEM_PROMPT}\n\n${userPrompt}`,
        stream: false,
        options: {
          temperature: 0.7,
        }
      }),
    })
    
    if (!response.ok) {
      throw new Error('Failed to generate PRD')
    }
    
    const data = await response.json()
    
    // Extract YAML from response
    const responseText = data.response
    const yamlMatch = responseText.match(/```yaml\n([\s\S]*?)```/) || 
                       responseText.match(/```\n([\s\S]*?)```/)
    
    const yaml = yamlMatch ? yamlMatch[1] : responseText
    
    return NextResponse.json({ prd: yaml.trim() })
    
  } catch (error: any) {
    console.error('Generation error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate PRD' },
      { status: 500 }
    )
  }
}
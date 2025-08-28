"use client"
import { useState } from 'react'

export default function AIChat({ 
  currentPRD, 
  onGenerate 
}: { 
  currentPRD: string
  onGenerate: (prd: string) => void 
}) {
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const handleGenerate = async () => {
    if (!prompt.trim()) return
    
    setLoading(true)
    setError('')
    
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          currentPRD: currentPRD || undefined
        }),
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate')
      }
      
      onGenerate(data.prd)
      setPrompt('')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="border-t pt-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !loading && handleGenerate()}
          placeholder="Create a todo app with categories..."
          className="flex-1 px-3 py-1 border rounded text-sm"
          disabled={loading}
        />
        <button
          onClick={handleGenerate}
          disabled={loading || !prompt.trim()}
          className="px-4 py-1 bg-blue-500 text-white rounded text-sm disabled:opacity-50"
        >
          {loading ? 'Generating...' : 'Generate'}
        </button>
      </div>
      {error && (
        <div className="mt-2 text-red-500 text-xs">{error}</div>
      )}
      <div className="mt-2 text-xs text-gray-500">
        {currentPRD ? 'AI will modify your existing PRD' : 'AI will create a new PRD'}
      </div>
    </div>
  )
}
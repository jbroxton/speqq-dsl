"use client"
import React, { useState } from 'react'
import { generateSpeqqFromPrompt } from '@/lib/start-generator'
import { parseHierarchicalPRD } from '@/lib/hierarchical-parser'

export default function WelcomeStarter({
  onCreate,
  onSpec
}: {
  onCreate: (yaml: string) => void
  onSpec?: (spec: any) => void
}) {
  const [prompt, setPrompt] = useState('A video upload flow with Upload, Review (visibility: Public/Private), and Watch pages')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleGenerate = () => {
    if (!prompt.trim()) return
    setLoading(true)
    setError('')
    try {
      const yaml = generateSpeqqFromPrompt(prompt.trim())
      const spec = parseHierarchicalPRD(yaml)
      onCreate(yaml)
      onSpec?.(spec)
    } catch (e: any) {
      setError(e.message || 'Failed to generate')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 border border-gray-800 rounded bg-black text-white max-w-xl">
      <h2 className="text-lg font-semibold mb-2">Describe your product</h2>
      <p className="text-sm text-gray-400 mb-3">We’ll create a clickable prototype and a PRD scaffold.</p>
      <div className="flex gap-2">
        <input
          className="flex-1 px-3 py-2 border border-gray-700 rounded bg-black text-white text-sm"
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !loading && handleGenerate()}
          placeholder="e.g., A signup wizard with email/password and preferences"
          disabled={loading}
        />
        <button
          className="px-3 py-2 bg-blue-600 text-white rounded text-sm disabled:opacity-50"
          disabled={loading || !prompt.trim()}
          onClick={handleGenerate}
        >
          {loading ? 'Generating…' : 'Generate Prototype'}
        </button>
      </div>
      {error && <div className="mt-2 text-red-400 text-xs">{error}</div>}
      <div className="mt-3 text-xs text-gray-500">
        Try: “A task app with List, Detail, Create, and Settings.”
      </div>
    </div>
  )
}


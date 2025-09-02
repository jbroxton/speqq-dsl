"use client"
import { useState } from 'react'
import { applyOps } from '@/lib/ops'
import { applyOpsToYaml } from '@/lib/dsl-writer'
import { parseHierarchicalPRD } from '@/lib/hierarchical-parser'
import { parseSimplePRD } from '@/lib/simple-parser'
import { buildPrototypeFromFeature } from '@/lib/prototype-builder'

export default function AIChat({ 
  currentPRD,
  spec,
  onGenerate,
  onPreview,
  onApplyDsl
}: { 
  currentPRD: string
  spec: any
  onGenerate: (prd: string) => void
  onPreview: (previewSpec: any) => void
  onApplyDsl: (updatedYaml: string) => void
}) {
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [opsResult, setOpsResult] = useState<any>(null)
  const [mode, setMode] = useState<'tinker' | 'generate' | 'blueprint'>('tinker')
  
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

  const handleBlueprint = async () => {
    if (!prompt.trim()) return
    setLoading(true)
    setError('')
    try {
      // Local, deterministic blueprint + YAML for editor
      const { generateBlueprintSpec, generateScreensYamlFromPrompt } = await import('@/lib/blueprint-generator')
      const bpSpec = generateBlueprintSpec(prompt.trim())
      onPreview(bpSpec)
      const yaml = generateScreensYamlFromPrompt(prompt.trim())
      onGenerate(yaml)
      setPrompt('')
    } catch (e: any) {
      setError(e.message || 'Failed to generate blueprint')
    } finally {
      setLoading(false)
    }
  }

  const handleProposeOps = async () => {
    if (!prompt.trim()) return

    // Fallback: attempt to derive a spec from currentPRD if not provided
    let targetSpec = spec
    if (!targetSpec && currentPRD) {
      try {
        if (/\n\s*Screens:\s*\n/i.test(currentPRD)) {
          targetSpec = parseHierarchicalPRD(currentPRD)
        } else {
          const parsed = parseSimplePRD(currentPRD)
          if (parsed && parsed.feature) {
            targetSpec = buildPrototypeFromFeature(parsed)
          }
        }
      } catch (e) {
        // ignore; will surface the generic error below
      }
    }

    if (!targetSpec) {
      setError('No prototype to tinker with yet. Create or open a PRD first (Generate PRD or paste a Screens/Journeys file).')
      return
    }
    setLoading(true)
    setError('')
    setOpsResult(null)
    try {
      const response = await fetch('/api/chat-to-ops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim(), spec: targetSpec })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Failed to propose ops')
      setOpsResult(data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const handlePreviewOps = () => {
    if (!opsResult?.ops || !spec) return
    const { spec: preview } = applyOps(spec, opsResult.ops)
    onPreview(preview)
  }

  const handleApplyDsl = () => {
    if (!opsResult?.ops || !spec) return
    const { yaml, errors } = applyOpsToYaml(currentPRD, spec, opsResult.ops)
    if (errors && errors.length) {
      setError(errors.join('; '))
      return
    }
    onApplyDsl(yaml)
  }
  
  return (
    <div className="border-t pt-4">
      <div className="flex items-center gap-2 mb-2 text-xs text-gray-500">
        <label className="flex items-center gap-1">
          <input type="radio" checked={mode==='tinker'} onChange={() => setMode('tinker')} /> Tinker Prototype
        </label>
        <label className="flex items-center gap-1">
          <input type="radio" checked={mode==='generate'} onChange={() => setMode('generate')} /> Generate PRD
        </label>
        <label className="flex items-center gap-1">
          <input type="radio" checked={mode==='blueprint'} onChange={() => setMode('blueprint')} /> Blueprint
        </label>
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || loading) return
            if (mode==='generate') handleGenerate()
            else if (mode==='tinker') handleProposeOps()
            else handleBlueprint()
          }}
          placeholder={
            mode==='tinker' ? 'Rename Publish to Post; default visibility to Private'
            : mode==='generate' ? 'Create a todo app with categories...'
            : 'Make me a music app / notes app / travel app...'
          }
          className="flex-1 px-3 py-1 border rounded text-sm"
          disabled={loading}
        />
        {mode==='generate' ? (
          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="px-4 py-1 bg-blue-500 text-white rounded text-sm disabled:opacity-50"
          >
            {loading ? 'Generating...' : 'Generate'}
          </button>
        ) : mode==='tinker' ? (
          <button
            onClick={handleProposeOps}
            disabled={loading || !prompt.trim()}
            className="px-4 py-1 bg-purple-600 text-white rounded text-sm disabled:opacity-50"
          >
            {loading ? 'Thinking...' : 'Propose Ops'}
          </button>
        ) : (
          <button
            onClick={handleBlueprint}
            disabled={loading || !prompt.trim()}
            className="px-4 py-1 bg-gray-800 text-white rounded text-sm disabled:opacity-50"
          >
            {loading ? 'Building...' : 'Generate Blueprint'}
          </button>
        )}
      </div>
      {error && (
        <div className="mt-2 text-red-500 text-xs">{error}</div>
      )}
      {opsResult && mode==='tinker' && (
        <div className="mt-2 p-2 border rounded bg-gray-50">
          <div className="text-xs font-semibold mb-1">Proposed Ops ({opsResult.source})</div>
          <pre className="text-[11px] whitespace-pre-wrap">{JSON.stringify(opsResult, null, 2)}</pre>
          <div className="mt-2 flex gap-2">
            <button onClick={handlePreviewOps} className="px-3 py-1 bg-gray-800 text-white rounded text-xs">Preview</button>
            <button onClick={handleApplyDsl} className="px-3 py-1 bg-green-600 text-white rounded text-xs">Apply to DSL</button>
          </div>
        </div>
      )}
      {mode==='generate' && (
        <div className="mt-2 text-xs text-gray-500">
          {currentPRD ? 'AI will modify your existing PRD' : 'AI will create a new PRD'}
        </div>
      )}
      {mode==='blueprint' && (
        <div className="mt-2 text-xs text-gray-500">Generates a low-fidelity clickable blueprint and a Screens PRD in your editor.</div>
      )}
    </div>
  )
}

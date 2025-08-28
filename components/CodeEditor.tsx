"use client"
import CodeMirror from '@uiw/react-codemirror'
import { yaml } from '@codemirror/lang-yaml'
import { oneDark } from '@codemirror/theme-one-dark'
import { parseSimplePRD } from '@/lib/simple-parser'

export default function CodeEditor({ 
  value, 
  onChange,
  onParse 
}: {
  value: string
  onChange: (value: string) => void
  onParse: (spec: any, error?: string) => void
}) {
  
  const handleChange = (val: string) => {
    onChange(val)
    
    // Try to parse with the simple parser
    try {
      const parsed = parseSimplePRD(val)
      // For now, just pass the parsed data
      // We'll build this up to create a full spec
      onParse(parsed, undefined)
    } catch (e: any) {
      onParse(null, e.message)
    }
  }

  return (
    <CodeMirror
      value={value}
      height="100%"
      theme={oneDark}
      extensions={[yaml()]}
      onChange={handleChange}
    />
  )
}
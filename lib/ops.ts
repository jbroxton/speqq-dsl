import type { PrototypeSpec, Page, Component } from '@/lib/types'

export type RenameLabelOp = { op: 'renameLabel'; componentId: string; value: string }
export type AddOptionOp = { op: 'addOption'; componentId: string; value: string }
export type SetDefaultOp = { op: 'setDefault'; componentId: string; value: any }
export type SetLayoutOp = { op: 'setLayout'; pageId: string; value: 'single' | 'two-column' | 'three-column' }
export type AddComponentOp = { op: 'addComponent'; pageId: string; component: Component }

export type Op = RenameLabelOp | AddOptionOp | SetDefaultOp | SetLayoutOp | AddComponentOp

function cloneSpec(spec: any): any {
  return JSON.parse(JSON.stringify(spec))
}

export function applyOps(spec: any, ops: Op[]): { spec: any; errors: string[] } {
  const next = cloneSpec(spec)
  const errors: string[] = []

  const findComponent = (componentId: string): { page: any; comp: any } | null => {
    for (const page of next.pages || []) {
      const comp = (page.components || []).find((c: any) => c.id === componentId)
      if (comp) return { page, comp }
    }
    return null
  }

  const findPage = (pageId: string): any | null => (next.pages || []).find((p: any) => p.id === pageId) || null

  for (const op of ops) {
    switch (op.op) {
      case 'renameLabel': {
        const found = findComponent(op.componentId)
        if (!found) { errors.push(`Component not found: ${op.componentId}`); break }
        if ('label' in found.comp) found.comp.label = op.value
        else errors.push(`Component has no label: ${op.componentId}`)
        break
      }
      case 'addOption': {
        const found = findComponent(op.componentId)
        if (!found) { errors.push(`Component not found: ${op.componentId}`); break }
        if (found.comp.type !== 'dropdown') { errors.push(`addOption requires dropdown: ${op.componentId}`); break }
        found.comp.options = Array.from(new Set([...(found.comp.options || []), op.value]))
        break
      }
      case 'setDefault': {
        const found = findComponent(op.componentId)
        if (!found) { errors.push(`Component not found: ${op.componentId}`); break }
        if (found.comp.type === 'dropdown') {
          found.comp.options = Array.from(new Set([...(found.comp.options || []), op.value]))
          found.comp.default = op.value
        } else if (found.comp.type === 'toggle') {
          found.comp.default = Boolean(op.value)
        } else if ('placeholder' in found.comp) {
          // For text inputs, treat default as placeholder if provided
          found.comp.placeholder = String(op.value)
        } else {
          errors.push(`setDefault unsupported for component: ${op.componentId}`)
        }
        break
      }
      case 'setLayout': {
        const page = findPage(op.pageId)
        if (!page) { errors.push(`Page not found: ${op.pageId}`); break }
        if (!['single', 'two-column', 'three-column'].includes(op.value)) {
          errors.push(`Invalid layout: ${op.value}`)
          break
        }
        page.layout = op.value
        break
      }
      case 'addComponent': {
        const page = findPage(op.pageId)
        if (!page) { errors.push(`Page not found: ${op.pageId}`); break }
        page.components = page.components || []
        page.components.push(op.component)
        break
      }
    }
  }

  return { spec: next, errors }
}

// Simple, deterministic prompt→ops mapper for local tests (no network)
export function mapPromptToOps(prompt: string, spec: any): Op[] {
  const ops: Op[] = []
  const p = prompt.toLowerCase()

  // Find components by label heuristics
  const findByLabel = (label: string): any | null => {
    for (const page of spec.pages || []) {
      for (const c of page.components || []) {
        if (typeof c.label === 'string' && c.label.toLowerCase() === label.toLowerCase()) return c
      }
    }
    return null
  }
  const findDropdownByLabelIncludes = (label: string): any | null => {
    for (const page of spec.pages || []) {
      for (const c of page.components || []) {
        if (c.type === 'dropdown' && typeof c.label === 'string' && c.label.toLowerCase().includes(label.toLowerCase())) return c
      }
    }
    return null
  }

  // rename publish to post
  if (p.includes('rename') && p.includes('publish') && p.includes('post')) {
    const btn = findByLabel('Publish')
    if (btn) ops.push({ op: 'renameLabel', componentId: btn.id, value: 'Post' })
  }

  // default visibility to private
  if (p.includes('default') && p.includes('visibility') && p.includes('private')) {
    const dd = findDropdownByLabelIncludes('visibility')
    if (dd) ops.push({ op: 'setDefault', componentId: dd.id, value: 'Private' })
  }

  // add option "Unlisted"
  if (p.includes('add') && p.includes('unlisted')) {
    const dd = findDropdownByLabelIncludes('visibility')
    if (dd) ops.push({ op: 'addOption', componentId: dd.id, value: 'Unlisted' })
  }

  // set layout to two-column for review page
  if (p.includes('layout') && (p.includes('two column') || p.includes('two-column'))) {
    const review = (spec.pages || []).find((pg: any) => pg.title?.toLowerCase().includes('review'))
    if (review) ops.push({ op: 'setLayout', pageId: review.id, value: 'two-column' })
  }

  return ops
}


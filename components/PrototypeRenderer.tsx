"use client"
import { PrototypeSpec, Component as UIComponent, Page } from '@/lib/types'
import React, { useState } from 'react'

function TextInput({ label, placeholder, required }: { label: string; placeholder?: string; required?: boolean }) {
  return (
    <label className="block mb-3">
      <span className="block text-sm font-medium text-gray-700">{label}{required ? ' *' : ''}</span>
      <input className="mt-1 block w-full rounded border border-gray-300 px-3 py-2" placeholder={placeholder} />
    </label>
  )
}

function Dropdown({ label, options, defaultValue }: { label: string; options: string[]; defaultValue: string }) {
  return (
    <label className="block mb-3">
      <span className="block text-sm font-medium text-gray-700">{label}</span>
      <select defaultValue={defaultValue} className="mt-1 block w-full rounded border border-gray-300 px-3 py-2">
        {options.map(o => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </label>
  )
}

function Toggle({ label, defaultChecked }: { label: string; defaultChecked: boolean }) {
  return (
    <label className="flex items-center gap-2 mb-3">
      <input type="checkbox" defaultChecked={defaultChecked} className="h-4 w-4" />
      <span className="text-sm text-gray-700">{label}</span>
    </label>
  )
}

function Button({ label, navigateTo, onClick }: { label: string; navigateTo?: string; onClick?: () => void }) {
  return (
    <button 
      className="mt-2 rounded bg-black text-white px-4 py-2 text-sm hover:bg-gray-800"
      onClick={onClick}
    >
      {label} {navigateTo && <span className="opacity-60 text-xs">→ {navigateTo}</span>}
    </button>
  )
}

function Navigation({ style, items, currentScreenId }: { 
  style: 'sidebar' | 'tabs' | 'menu'; 
  items: { label: string; target?: string; onClick?: () => void }[];
  currentScreenId?: string;
}) {
  if (style === 'tabs') {
    return (
      <div className="flex gap-1 border-b mb-4">
        {items.map((item, i) => (
          <button 
            key={i} 
            className={`px-4 py-2 text-sm ${i === 0 ? 'border-b-2 border-blue-500' : ''}`}
            onClick={item.onClick}
          >
            {item.label}
          </button>
        ))}
      </div>
    )
  }
  
  if (style === 'sidebar') {
    return (
      <div className="border-r pr-4 mr-4">
        <nav className="space-y-1">
          {items.map((item, i) => {
            const isActive = currentScreenId === item.target || 
                           currentScreenId === item.label.toLowerCase().replace(/\s+/g, '_')
            return (
              <button 
                key={i} 
                className={`block w-full text-left px-3 py-2 text-sm rounded ${
                  isActive ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'
                }`}
                onClick={item.onClick}
              >
                {item.label}
              </button>
            )
          })}
        </nav>
      </div>
    )
  }
  
  // Menu style
  return (
    <div className="flex gap-4 mb-4 border-b pb-2">
      {items.map((item, i) => (
        <button 
          key={i} 
          className="text-sm hover:text-blue-600"
          onClick={item.onClick}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

function DisplayText({ content, style }: { content: string; style?: string }) {
  if (style === 'heading') {
    return <h3 className="text-lg font-semibold mb-2">{content}</h3>
  }
  return <p className="text-gray-700 mb-3">{content}</p>
}

function FileInput({ label, placeholder }: { label: string; placeholder?: string }) {
  return (
    <label className="block mb-3">
      <span className="block text-sm font-medium text-gray-700">{label}</span>
      <input type="file" className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-black file:text-white hover:file:bg-gray-800" />
    </label>
  )
}

function renderComponent(c: UIComponent & any) {
  switch (c.type) {
    case 'textInput':
    case 'input':
      return <TextInput key={c.id} label={c.label} placeholder={c.placeholder} required={c.required} />
    case 'file':
      return <FileInput key={c.id} label={c.label} placeholder={c.placeholder} />
    case 'dropdown':
      return <Dropdown key={c.id} label={c.label} options={c.options} defaultValue={c.default} />
    case 'toggle':
      return <Toggle key={c.id} label={c.label} defaultChecked={c.default} />
    case 'button':
      return <Button key={c.id} label={c.label} navigateTo={c.navigateTo} onClick={c.onClick} />
    case 'navigation':
      return <Navigation key={c.id} style={c.style} items={c.items} currentScreenId={c.currentScreenId} />
    case 'display':
      return <DisplayText key={c.id} content={c.content} style={c.style} />
  }
}

function PageView({ page }: { page: Page }) {
  // Render content based on layout
  const renderContent = () => {
    if (page.layout === 'single') {
      return <div className="grid grid-cols-1">{page.components.map(renderComponent)}</div>
    }
    
    // Split components between left/right columns
    const left: UIComponent[] = []
    const right: UIComponent[] = []
    page.components.forEach((c, i) => (i % 2 === 0 ? left.push(c) : right.push(c)))

    if (page.layout === 'two-column') {
      return (
        <div className="grid grid-cols-2 gap-6">
          <div>{left.map(renderComponent)}</div>
          <div>{right.map(renderComponent)}</div>
        </div>
      )
    }

    // three-column layout
    const middle: UIComponent[] = []
    const third: UIComponent[] = []
    page.components.forEach((c, i) => {
      if (i % 3 === 0) left.push(c)
      else if (i % 3 === 1) middle.push(c)
      else third.push(c)
    })
    return (
      <div className="grid grid-cols-3 gap-6">
        <div>{left.map(renderComponent)}</div>
        <div>{middle.map(renderComponent)}</div>
        <div>{third.map(renderComponent)}</div>
      </div>
    )
  }
  
  // Render the page with proper layout
  return (
    <div>
      {/* Menu always at the top if it exists */}
      {page.header && <Navigation style="menu" items={page.header.items} />}
      
      {/* Main content area with optional sidebar */}
      {page.sidebar ? (
        <div className="flex gap-4">
          <div className="w-48">
            <Navigation 
              style="sidebar" 
              items={page.sidebar.items}
            />
          </div>
          <div className="flex-1">
            {page.tabs && <Navigation style="tabs" items={page.tabs.items} />}
            {renderContent()}
          </div>
        </div>
      ) : (
        <div>
          {page.tabs && <Navigation style="tabs" items={page.tabs.items} />}
          {renderContent()}
        </div>
      )}
    </div>
  )
}

export default function PrototypeRenderer({ spec }: { spec: PrototypeSpec }) {
  // Handle undefined or empty pages
  if (!spec || !spec.pages || spec.pages.length === 0) {
    return <div className="text-gray-400">No prototype available</div>
  }

  const [currentScreenId, setCurrentScreenId] = useState<string>(spec.pages[0]?.id || '')
  const [navigationHistory, setNavigationHistory] = useState<string[]>([])
  
  // Find current page
  const currentPage = spec.pages.find(p => p.id === currentScreenId) || spec.pages[0]
  if (!currentPage) return <div>No screens defined</div>
  
  // Create context for navigation
  const navigationContext = {
    navigateTo: (screenId: string) => {
      const targetPage = spec.pages.find(p => 
        p.id === screenId || 
        p.id === screenId.toLowerCase().replace(/\s+/g, '_') ||
        p.title.toLowerCase() === screenId.toLowerCase()
      )
      if (targetPage) {
        // Add current page to history before navigating
        setNavigationHistory(prev => [...prev, currentScreenId])
        setCurrentScreenId(targetPage.id)
      }
    },
    navigateBack: () => {
      if (navigationHistory.length > 0) {
        const previousScreen = navigationHistory[navigationHistory.length - 1]
        setNavigationHistory(prev => prev.slice(0, -1))
        setCurrentScreenId(previousScreen)
      }
    },
    currentScreenId
  }
  
  // Clone page with navigation-aware components
  const pageWithNavigation = {
    ...currentPage,
    components: currentPage.components.map(comp => {
      // Add navigation to buttons
      if (comp.type === 'button') {
        if (comp.action === 'nav:back') {
          return {
            ...comp,
            onClick: () => navigationContext.navigateBack()
          }
        } else if (comp.navigateTo) {
          // All buttons with navigateTo should navigate, regardless of action type
          return {
            ...comp,
            onClick: () => {
              // For save/submit actions, you could add validation here
              if (comp.action === 'save' || comp.action === 'submit') {
                // In a real app, this would validate and save data
                console.log(`${comp.action} button clicked - navigating to ${comp.navigateTo}`)
              }
              navigationContext.navigateTo(comp.navigateTo!)
            }
          }
        } else if (comp.action === 'save' || comp.action === 'submit') {
          // Save/Submit without navigation - design-time only: log and safe alert (swallow jsdom)
          return {
            ...comp,
            onClick: () => {
              console.log(`${comp.action} button clicked - no navigation configured`)
              try {
                if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                  window.alert(`${comp.label} clicked - in a real app this would ${comp.action} the data`)
                }
              } catch {}
            }
          }
        }
      }
      return comp
    }),
    // Handle page-level navigation
    sidebar: currentPage.sidebar ? {
      ...currentPage.sidebar,
      items: currentPage.sidebar.items.map(item => ({
        ...item,
        onClick: () => navigationContext.navigateTo(item.label)
      })),
      currentScreenId
    } : undefined,
    tabs: currentPage.tabs ? {
      ...currentPage.tabs,
      items: currentPage.tabs.items.map(item => ({
        ...item,
        onClick: () => navigationContext.navigateTo(item.label)
      }))
    } : undefined,
    header: currentPage.header ? {
      ...currentPage.header,
      items: currentPage.header.items.map(item => ({
        ...item,
        onClick: () => navigationContext.navigateTo(item.label)
      }))
    } : undefined
  }
  
  return (
    <div>
      <div className="border rounded p-4">
        <h2 className="font-semibold mb-4">{currentPage.title}</h2>
        <PageView page={pageWithNavigation} />
      </div>
      
      {/* Debug: Show all available screens */}
      <div className="mt-4 text-xs text-gray-500">
        Available screens: {spec.pages.map(p => p.title).join(', ')}
      </div>
    </div>
  )
}

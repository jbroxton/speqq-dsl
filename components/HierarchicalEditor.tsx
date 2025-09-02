"use client"
import React, { useState, useEffect } from 'react'
import { PrototypeSpec } from '@/lib/types'
import PrototypeRenderer from '@/components/PrototypeRenderer'
import CodeEditor from '@/components/CodeEditor'
import AIChat from '@/components/AIChat'
import WelcomeStarter from '@/components/WelcomeStarter'
import { parseSimplePRD } from '@/lib/simple-parser'
import { productRegistry } from '@/lib/product-registry'
import { userRegistry } from '@/lib/user-registry'
import { componentLibrary } from '@/lib/component-library'
import { buildPrototypeFromFeature } from '@/lib/prototype-builder'
import { parseHierarchicalPRD } from '@/lib/hierarchical-parser'
import { Tree } from 'react-arborist'
import * as Icons from 'react-icons/fi'

// Initial empty file structure
const INITIAL_FILES = {}

// File type interface
interface FileData {
  content: string
  type: 'product' | 'feature' | 'user'
}

// Tree node interface
interface TreeNode {
  id: string
  name: string
  children?: TreeNode[]
}

export default function HierarchicalEditor() {
  const [files, setFiles] = useState<Record<string, FileData>>(INITIAL_FILES)
  const [activeFile, setActiveFile] = useState<string>('')
  const [openTabs, setOpenTabs] = useState<string[]>([])
  const [error, setError] = useState<string>('')
  const [spec, setSpec] = useState<any>(null)
  const [previewSpec, setPreviewSpec] = useState<any>(null)
  const [parsedData, setParsedData] = useState<any>(null)

  // Convert files to tree structure for react-arborist
  const getTreeData = (): TreeNode[] => {
    const structure: Record<string, TreeNode> = {
      'products': {
        id: 'products',
        name: 'products',
        children: []
      },
      'users': {
        id: 'users',
        name: 'users',
        children: []
      },
      'features': {
        id: 'features',
        name: 'features',
        children: []
      }
    }
    
    Object.keys(files).forEach(filePath => {
      const parts = filePath.split('/')
      const folder = parts[0]
      const fileName = parts[1]
      
      if (structure[folder] && fileName) {
        structure[folder].children!.push({
          id: filePath,
          name: fileName
        })
      }
    })
    
    return Object.values(structure)
  }

  // Handle file selection
  const handleFileSelect = (node: any) => {
    const nodeId = node.id
    if (files[nodeId]) {
      setActiveFile(nodeId)
      if (!openTabs.includes(nodeId)) {
        setOpenTabs([...openTabs, nodeId])
      }
    }
  }

  // Handle tab close
  const handleTabClose = (filePath: string) => {
    const newTabs = openTabs.filter(tab => tab !== filePath)
    setOpenTabs(newTabs)
    
    if (activeFile === filePath) {
      setActiveFile(newTabs.length > 0 ? newTabs[newTabs.length - 1] : '')
    }
  }

  // Handle code change for active file
  const handleCodeChange = (value: string) => {
    if (activeFile) {
      setFiles({
        ...files,
        [activeFile]: {
          ...files[activeFile],
          content: value
        }
      })
    }
    setError('')
  }

  // Parse all files on mount or file changes to build Product registry
  useEffect(() => {
    console.log('=== Product Registry Update Starting ===')
    console.log('Files being processed:', Object.keys(files))
    
    // Clear registries
    productRegistry.clear()
    userRegistry.clear()
    console.log('Registries cleared')
    
    // First pass: register all Products and Users
    Object.entries(files).forEach(([filePath, fileData]) => {
      console.log(`Processing file: ${filePath}, type: ${fileData.type}`)
      
      if (fileData.type === 'product') {
        try {
          console.log(`Parsing product file: ${filePath}`)
          console.log('File content:', fileData.content)
          
          const parsed = parseSimplePRD(fileData.content)
          console.log('Parsed result:', parsed)
          
          if (parsed.product) {
            console.log(`Registering product: ${parsed.product.name}`)
            productRegistry.register(parsed.product)
            console.log(`Successfully registered product: ${parsed.product.name}`)
          } else {
            console.log('No product found in parsed result')
          }
        } catch (e) {
          console.error(`Error parsing product file ${filePath}:`, e)
        }
      } else if (fileData.type === 'user') {
        try {
          console.log(`Parsing user file: ${filePath}`)
          const parsed = parseSimplePRD(fileData.content)
          console.log('Parsed user result:', parsed)
          
          if (parsed.user) {
            console.log(`Registering user: ${parsed.user.name}`)
            userRegistry.register(parsed.user)
            console.log(`Successfully registered user: ${parsed.user.name}`)
          }
        } catch (e) {
          console.error(`Error parsing user file ${filePath}:`, e)
        }
      }
    })
    
    console.log('All registered products:', productRegistry.getAll().map(p => p.name))
    console.log('All registered users:', userRegistry.getAll().map(u => u.name))
    
    // Second pass: parse active file with Product context
    if (activeFile && files[activeFile]) {
      try {
        const content = files[activeFile].content
        // If Screens DSL, parse directly to full spec and short-circuit
        if (/\n\s*Screens:\s*\n/i.test(content)) {
          const fullSpec = parseHierarchicalPRD(content)
          setParsedData(null)
          setSpec(fullSpec)
          setError('')
          return
        }

        const simpleParsed = parseSimplePRD(content)
        
        // If it's a Feature, validate against Product
        if (simpleParsed.feature && simpleParsed.productRef) {
          console.log(`Validating feature against product: ${simpleParsed.productRef}`)
          console.log('Current products in registry:', productRegistry.getAll().map(p => p.name))
          
          if (!productRegistry.has(simpleParsed.productRef)) {
            console.error(`Product "${simpleParsed.productRef}" not found in registry`)
            setError(`Product "${simpleParsed.productRef}" not found. Create it first.`)
            setParsedData(simpleParsed)
            return
          }
          
          // Validate user types if Journey is defined
          if (simpleParsed.journey?.userTypes) {
            // First check if user types exist in UserRegistry
            const invalidUserTypes = simpleParsed.journey.userTypes.filter(
              type => !userRegistry.has(type)
            )
            
            if (invalidUserTypes.length > 0) {
              // If not in UserRegistry, check if they're defined in Product.entities.User.types
              const productUserTypes = simpleParsed.journey.userTypes.filter(
                type => !productRegistry.validateUserType(simpleParsed.productRef!, type)
              )
              
              if (productUserTypes.length > 0 && invalidUserTypes.length > 0) {
                setError(`User types not found: ${invalidUserTypes.join(', ')}. Create them first or define in Product.entities.User.types`)
                setParsedData(simpleParsed)
                return
              }
            }
            
            // Check access permissions for the feature
            simpleParsed.journey.userTypes.forEach(userType => {
              if (!userRegistry.validateAccess(userType, simpleParsed.feature?.name || '')) {
                setError(`User "${userType}" does not have access to feature "${simpleParsed.feature?.name}"`)
              }
            })
          }
        }
        
        setParsedData(simpleParsed)
        setError('')
        
        // Build prototype spec from parsed data
        if (simpleParsed.feature) {
          const prototypeSpec = buildPrototypeFromFeature(simpleParsed)
          setSpec(prototypeSpec)
        }
      } catch (e: any) {
        setError(e.message)
        setParsedData(null)
        setSpec(null)
      }
    }
  }, [activeFile, files])


  // Create new file
  const createNewFile = (path: string, type: 'product' | 'feature' | 'user') => {
    const template = type === 'product' 
      ? `Product: NewProduct
Domain: task_management
Version: 1.0

Users:
  - Admin
  - Member
  - Guest

Entities:
  Task:
    Types: [Personal, Work, Shared]
    Attributes: [id, title, description, status, assignee]
  
  Project:
    Types: [Internal, Client]
    Attributes: [id, name, status, owner]

Components:
  - TaskList
  - TaskForm
  - UserProfile
  - Navigation

Constraints:
  Platforms: [Web, iOS, Android]
  Compliance: [GDPR, SOC2]`
      : type === 'user'
      ? `User: Admin
Description: System administrator with full access

Permissions:
  - create_all
  - read_all
  - update_all
  - delete_all
  - manage_users
  - manage_settings

Attributes:
  Email:
    Type: string
    Required: true
  Name:
    Type: string
    Required: true
  Department:
    Type: string
    Required: false
    Default: "IT"

Constraints:
  CanAccess: [all]
  DataAccess: all`
      : `Product: # Reference the Product name
Feature: NewFeature
Domain: # e.g., payments, messaging, analytics
Version: 1.0

About:
  # Brief overview of what this feature is

Problem:
  # What problem does this solve for users?

Solution:
  # How this feature solves the problem

User Journeys:
  - Name: Primary Journey
    User: # User type
    Goal: # What the user wants to achieve
    Steps:
      - User navigates to MainPage
      - User clicks Create button
      - User fills in details
      - User clicks Save
      - System shows success message
    Requirements:
      - User can create with CreateForm on MainPage
      - System shall validate required fields
      - System shall show confirmation
      
  - Name: Secondary Journey
    User: # User type  
    Goal: # Secondary goal
    Steps:
      - User navigates to ListView
      - User sees all items
      - User clicks on item
      - System shows details
    Requirements:
      - User can view items with ItemList on ListView
      - User can select items to see details`
    
    setFiles({
      ...files,
      [path]: { content: template, type }
    })
    
    setActiveFile(path)
    if (!openTabs.includes(path)) {
      setOpenTabs([...openTabs, path])
    }
  }

  const handleParse = (parsedSpec: any, parseError?: string) => {
    if (parsedSpec && !parseError) {
      setSpec(parsedSpec)
      setPreviewSpec(null)
    }
  }

  const handleAIGenerate = (generatedPRD: string) => {
    // For now, create a new feature file
    const fileName = `features/generated-${Date.now()}.sp`
    setFiles({
      ...files,
      [fileName]: { content: generatedPRD, type: 'feature' }
    })
    setActiveFile(fileName)
    if (!openTabs.includes(fileName)) {
      setOpenTabs([...openTabs, fileName])
    }
  }

  const handlePreview = (nextSpec: any) => {
    setPreviewSpec(nextSpec)
  }

  const handleApplyDsl = (updatedYaml: string) => {
    if (!activeFile) return
    setFiles({
      ...files,
      [activeFile]: { ...files[activeFile], content: updatedYaml }
    })
    setPreviewSpec(null)
  }

  const handleReset = () => {
    // Reset to empty state
    setFiles({})
    setActiveFile('')
    setOpenTabs([])
    setParsedData(null)
    setError('')
  }

  const handleClear = () => {
    if (activeFile) {
      setFiles({
        ...files,
        [activeFile]: {
          ...files[activeFile],
          content: ''
        }
      })
    }
  }

  return (
    <div className="h-screen flex bg-black">
      {/* Left: Chat & Commands */}
      <div className="w-96 border-r border-gray-800 bg-black p-3 flex flex-col">
        <div className="mb-2">
          <h3 className="text-sm font-semibold text-white">Chat & Commands</h3>
          <p className="text-[11px] text-gray-400">AI proposes PRD edits and prototype tweaks. Offline fallback is built-in.</p>
        </div>
        <div className="flex-1 overflow-auto">
          <AIChat 
            currentPRD={activeFile ? files[activeFile]?.content || '' : ''}
            spec={spec}
            onGenerate={handleAIGenerate}
            onPreview={handlePreview}
            onApplyDsl={handleApplyDsl}
          />
        </div>
        {/* Quick file actions for low-fi authoring */}
        <div className="mt-3 pt-3 border-t border-gray-800">
          <div className="flex items-center justify-between mb-1">
            <h4 className="text-xs font-semibold text-white">Quick Files</h4>
            <span className="text-[10px] text-gray-400">Optional</span>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => createNewFile(`products/new-${Date.now()}.sp`, 'product')}
              className="text-xs px-2 py-1 bg-gray-800 text-white rounded hover:bg-gray-700 border border-gray-600"
            >+ Product</button>
            <button
              onClick={() => createNewFile(`users/new-${Date.now()}.sp`, 'user')}
              className="text-xs px-2 py-1 bg-gray-800 text-white rounded hover:bg-gray-700 border border-gray-600"
            >+ User</button>
            <button
              onClick={() => createNewFile(`features/new-${Date.now()}.sp`, 'feature')}
              className="text-xs px-2 py-1 bg-gray-800 text-white rounded hover:bg-gray-700 border border-gray-600"
            >+ Feature</button>
          </div>
        </div>
      </div>

      {/* Center: Editor */}
      <div className="flex-1 flex flex-col bg-black">
        {/* Tabs */}
        <div className="border-b border-gray-800 bg-black flex">
          {openTabs.map(filePath => (
            <div
              key={filePath}
              className={`flex items-center px-3 py-2 border-r border-gray-800 cursor-pointer ${
                activeFile === filePath ? 'bg-gray-900 border-b-gray-900 text-white' : 'hover:bg-gray-800 text-gray-400'
              }`}
              onClick={() => setActiveFile(filePath)}
            >
              <span className="mr-2 text-sm">📄</span>
              <span className="text-sm">{filePath.split('/').pop()}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleTabClose(filePath)
                }}
                className="ml-2 text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        {/* Editor Content */}
        {activeFile ? (
          <div className="flex-1 flex flex-col bg-black">
            <div className="flex justify-between items-center p-2 bg-gray-900 border-b border-gray-800">
              <span className="text-sm text-gray-400">{activeFile}</span>
              <div className="flex gap-2">
                <button
                  onClick={handleClear}
                  className="px-3 py-1 text-sm border border-gray-700 rounded hover:bg-gray-800 text-white"
                >
                  Clear
                </button>
              </div>
            </div>
            <div className="flex-1">
              <CodeEditor 
                value={files[activeFile]?.content || ''}
                onChange={handleCodeChange}
                onParse={handleParse}
              />
            </div>
            {error && <div className="text-red-400 text-sm p-2 bg-gray-900">{error}</div>}
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400 bg-black">
            <div className="flex flex-col items-center gap-6">
              <WelcomeStarter
                onCreate={(yaml) => {
                  const fileName = `features/welcome-${Date.now()}.sp`
                  setFiles({
                    ...files,
                    [fileName]: { content: yaml, type: 'feature' }
                  })
                  setActiveFile(fileName)
                  if (!openTabs.includes(fileName)) setOpenTabs([...openTabs, fileName])
                }}
                onSpec={(s) => setSpec(s)}
              />
              <div className="text-center">
                <p className="mb-2">or</p>
                <button
                  onClick={() => createNewFile(`products/example.sp`, 'product')}
                  className="px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-700 border border-gray-600"
                >
                  Create Product File
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bottom spacer intentionally removed to keep three-pane layout clean */}
      </div>

      {/* Right: Prototype Preview */}
      <div className="w-96 border-l border-gray-800 bg-black p-4 overflow-auto">
        <h3 className="text-lg font-semibold mb-4 text-white">Prototype Preview</h3>
        <div className="border p-4">
            {previewSpec ? (
              <PrototypeRenderer spec={previewSpec} />
            ) : spec ? (
              <PrototypeRenderer spec={spec} />
            ) : parsedData ? (
              // Show simple container view when we only have parsed data
              <div className="space-y-4">
                {parsedData.product && (
                  <div className="border-2 border-blue-500 rounded-lg p-6 bg-blue-50">
                    <h2 className="text-xl font-bold text-blue-900 mb-2">
                      Product: {parsedData.product.name}
                    </h2>
                    {parsedData.product.description && (
                      <p className="text-gray-700 mb-4">{parsedData.product.description}</p>
                    )}
                    
                    {parsedData.feature && (
                      <div className="border-2 border-green-500 rounded-lg p-4 bg-green-50 mt-4">
                        <h3 className="text-lg font-semibold text-green-900 mb-2">
                          Feature: {parsedData.feature.name}
                        </h3>
                        {parsedData.feature.description && (
                          <p className="text-gray-600">{parsedData.feature.description}</p>
                        )}
                        
                        {parsedData.journey && (
                          <div className="border-2 border-purple-500 rounded-lg p-3 bg-purple-50 mt-3">
                            <h4 className="text-md font-semibold text-purple-900 mb-1">
                              Journey: {parsedData.journey.name}
                            </h4>
                            {parsedData.journey.description && (
                              <p className="text-sm text-gray-600">{parsedData.journey.description}</p>
                            )}
                            {parsedData.journey.userTypes && parsedData.journey.userTypes.length > 0 && (
                              <div className="mt-2">
                                <span className="text-xs font-semibold text-purple-700">User Types: </span>
                                {parsedData.journey.userTypes.map((type: string, i: number) => (
                                  <span key={i} className="text-xs bg-purple-200 px-2 py-1 rounded mr-1">
                                    {type}
                                  </span>
                                ))}
                              </div>
                            )}
                            {parsedData.journey.goal && (
                              <p className="text-xs text-gray-600 mt-1">
                                <span className="font-semibold">Goal:</span> {parsedData.journey.goal}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
                
                {!parsedData.product && parsedData.feature && (
                  <div className="border-2 border-green-500 rounded-lg p-4 bg-green-50">
                    <h3 className="text-lg font-semibold text-green-900 mb-2">
                      Feature: {parsedData.feature.name}
                    </h3>
                    {parsedData.feature.description && (
                      <p className="text-gray-600">{parsedData.feature.description}</p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-gray-400">No prototype</div>
            )}
          </div>
      </div>
    </div>
  )
}

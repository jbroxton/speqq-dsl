"use client"
import React, { useState, useEffect } from 'react'
import { PrototypeSpec } from '@/lib/types'
import PrototypeRenderer from '@/components/PrototypeRenderer'
import CodeEditor from '@/components/CodeEditor'
import AIChat from '@/components/AIChat'
import { parseSimplePRD } from '@/lib/simple-parser'

const SAMPLE_PRD = `Product: Task Management App
Feature: Login
Description: User authentication to access the system

Journey:
  - Name: User Login
  - Description: Existing user returns to access their account
  - User Type: RegisteredUser, Admin
  - Goal: Access their dashboard`

const OLD_SAMPLE = `
Components:
  Screen(title, content):
    shows:
      - "Text: {title}"
      - {content}
    
  TaskForm(title, submitText):
    shows:
      - "Text: {title}"
      - "Field: Task Name (required)"
      - "Field: Description"
      - "Dropdown: Priority [Low, Medium, High]"
      - "Dropdown: Project [Project A, Project B, None]"
      - "Toggle: Set Reminder (off)"
      - "Button: {submitText} -> Dashboard"
      - "Button: Cancel -> Dashboard"
    
  DashboardScreen():
    shows:
      - Sidebar: [Dashboard, Projects, Tasks, Settings]
      - Text: Welcome back!
      - Button: New Task -> Create_Task
      - Button: View All Projects
      - Text: Your recent tasks will appear here
    
  CreateTaskScreen():
    shows:
      - Sidebar: [Dashboard, Projects, Tasks, Settings]
      - TaskForm("Create New Task", "Create Task")

Screens:
  Dashboard:
    - DashboardScreen()
    
  Create_Task:
    - CreateTaskScreen()
    
  Projects:
    - Sidebar: [Dashboard, Projects, Tasks, Settings]
    - Text: Your Projects
    - Button: Create New Project
    - Text: Project list will appear here
    
  Tasks:
    - Sidebar: [Dashboard, Projects, Tasks, Settings]
    - Text: All Tasks
    - Dropdown: Filter [All, Active, Completed]
    - Text: Task list will appear here
    
  Settings:
    - Sidebar: [Dashboard, Projects, Tasks, Settings]
    - Text: Application Settings
    - Toggle: Dark Mode (off)
    - Dropdown: Language [English, Spanish, French]
    - Toggle: Email Notifications (on)
    - Button: Save Settings`

export default function HierarchicalEditor() {
  const [prdText, setPrdText] = useState<string>(SAMPLE_PRD)
  const [error, setError] = useState<string>('')
  const [spec, setSpec] = useState<any>(null)
  const [parsedData, setParsedData] = useState<any>(null)
  
  // Parse on initial mount
  useEffect(() => {
    try {
      const initialData = parseSimplePRD(SAMPLE_PRD)
      setParsedData(initialData)
      // For now, we don't have a full spec, just the parsed data
      setSpec(null)
    } catch (e: any) {
      setError(e.message)
    }
  }, [])

  const handleParse = (parsedSpec: any, parseError?: string) => {
    if (parseError) {
      setError(parseError)
      setParsedData(null)
      setSpec(null)
    } else {
      // For now, we're using the simple parser
      try {
        const data = parseSimplePRD(prdText)
        setParsedData(data)
        setError('')
      } catch (e: any) {
        setError(e.message)
        setParsedData(null)
      }
    }
  }

  const handleAIGenerate = (generatedPRD: string) => {
    setPrdText(generatedPRD)
    try {
      const data = parseSimplePRD(generatedPRD)
      setParsedData(data)
      setError('')
    } catch (e: any) {
      setError(e.message)
    }
  }

  const handleReset = () => {
    setPrdText(SAMPLE_PRD)
    try {
      const data = parseSimplePRD(SAMPLE_PRD)
      setParsedData(data)
      setError('')
    } catch (e: any) {
      setError(e.message)
    }
  }

  const handleClear = () => {
    setPrdText('')
    setSpec(null)
    setParsedData(null)
    setError('')
  }

  return (
    <div className="p-4 h-screen">
      <div className="grid grid-cols-2 gap-4 h-full">
        <div className="flex flex-col">
          <div className="flex justify-between items-center mb-2">
            <h3>PRD Editor</h3>
            <div className="flex gap-2">
              <button
                onClick={handleClear}
                className="px-3 py-1 text-sm border rounded hover:bg-gray-100"
              >
                Clear
              </button>
              <button
                onClick={handleReset}
                className="px-3 py-1 text-sm border rounded hover:bg-gray-100"
              >
                Reset
              </button>
            </div>
          </div>
          <div className="flex-1 border">
            <CodeEditor 
              value={prdText}
              onChange={setPrdText}
              onParse={handleParse}
            />
          </div>
          {error && <div className="text-red-500 text-sm mt-2">{error}</div>}
          <AIChat 
            currentPRD={prdText}
            onGenerate={handleAIGenerate}
          />
        </div>
        
        <div>
          <h3>Prototype</h3>
          {spec?.requirements && (
            <div className="border p-4 mb-4 bg-gray-50">
              <h4 className="font-semibold mb-2">Requirements</h4>
              {spec.requirements.functional && spec.requirements.functional.length > 0 && (
                <div className="mb-2">
                  <span className="font-medium">Functional:</span>
                  <ul className="list-disc list-inside text-sm">
                    {spec.requirements.functional.map((req, i) => (
                      <li key={i}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}
              {spec.requirements.performance && spec.requirements.performance.length > 0 && (
                <div className="mb-2">
                  <span className="font-medium">Performance:</span>
                  <ul className="list-disc list-inside text-sm">
                    {spec.requirements.performance.map((req, i) => (
                      <li key={i}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}
              {spec.requirements.security && spec.requirements.security.length > 0 && (
                <div className="mb-2">
                  <span className="font-medium">Security:</span>
                  <ul className="list-disc list-inside text-sm">
                    {spec.requirements.security.map((req, i) => (
                      <li key={i}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
          <div className="border p-4">
            {spec ? (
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
                                {parsedData.journey.userTypes.map((type, i) => (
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
              <div>No prototype</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
"use client"

import { useState } from "react"
import { ViewerCanvas } from "./viewer-canvas"
import { ViewerSidebar } from "./viewer-sidebar"

export interface ViewerSettings {
  wireframe: boolean
  autoRotate: boolean
  showGrid: boolean
  backgroundColor: string
}

export function ProductViewer() {
  const [modelFile, setModelFile] = useState<File | null>(null)
  const [settings, setSettings] = useState<ViewerSettings>({
    wireframe: false,
    autoRotate: true,
    showGrid: true,
    backgroundColor: "#1a1a1a",
  })

  return (
    <div className="flex h-full w-full bg-background">
      <ViewerSidebar onFileUpload={setModelFile} settings={settings} onSettingsChange={setSettings} />
      <ViewerCanvas modelFile={modelFile} settings={settings} />
    </div>
  )
}

"use client"

import type React from "react"

import { Upload, Cable as Cube, Grid3x3, Palette, RotateCw } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import type { ViewerSettings } from "./product-viewer"

interface ViewerSidebarProps {
  onFileUpload: (file: File) => void
  settings: ViewerSettings
  onSettingsChange: (settings: ViewerSettings) => void
}

export function ViewerSidebar({ onFileUpload, settings, onSettingsChange }: ViewerSidebarProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onFileUpload(file)
    }
  }

  return (
    <aside className="w-80 border-r border-sidebar-border bg-sidebar p-6 overflow-y-auto">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-sidebar-foreground">3D Viewer</h1>
          <p className="text-sm text-muted-foreground mt-1">Upload and explore 3D models</p>
        </div>

        <Separator />

        {/* File Upload */}
        <Card className="p-4 bg-card border-sidebar-border">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Upload className="h-4 w-4 text-primary" />
              <Label className="text-sm font-semibold text-card-foreground">Upload Model</Label>
            </div>
            <div className="relative">
              <Input
                type="file"
                accept=".glb,.gltf,.blend"
                onChange={handleFileChange}
                className="cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
              />
            </div>
            <p className="text-xs text-muted-foreground">Supports .glb, .gltf, and .blend files</p>
          </div>
        </Card>

        {/* Display Settings */}
        <Card className="p-4 bg-card border-sidebar-border">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Cube className="h-4 w-4 text-primary" />
              <Label className="text-sm font-semibold text-card-foreground">Display Settings</Label>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="wireframe" className="text-sm text-card-foreground cursor-pointer">
                  Wireframe Mode
                </Label>
                <Switch
                  id="wireframe"
                  checked={settings.wireframe}
                  onCheckedChange={(checked) => onSettingsChange({ ...settings, wireframe: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <RotateCw className="h-3.5 w-3.5 text-muted-foreground" />
                  <Label htmlFor="autoRotate" className="text-sm text-card-foreground cursor-pointer">
                    Auto Rotate
                  </Label>
                </div>
                <Switch
                  id="autoRotate"
                  checked={settings.autoRotate}
                  onCheckedChange={(checked) => onSettingsChange({ ...settings, autoRotate: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Grid3x3 className="h-3.5 w-3.5 text-muted-foreground" />
                  <Label htmlFor="showGrid" className="text-sm text-card-foreground cursor-pointer">
                    Show Grid
                  </Label>
                </div>
                <Switch
                  id="showGrid"
                  checked={settings.showGrid}
                  onCheckedChange={(checked) => onSettingsChange({ ...settings, showGrid: checked })}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Background Color */}
        <Card className="p-4 bg-card border-sidebar-border">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-primary" />
              <Label className="text-sm font-semibold text-card-foreground">Background Color</Label>
            </div>
            <div className="flex gap-2">
              <Input
                type="color"
                value={settings.backgroundColor}
                onChange={(e) =>
                  onSettingsChange({
                    ...settings,
                    backgroundColor: e.target.value,
                  })
                }
                className="h-10 w-20 cursor-pointer"
              />
              <Input
                type="text"
                value={settings.backgroundColor}
                onChange={(e) =>
                  onSettingsChange({
                    ...settings,
                    backgroundColor: e.target.value,
                  })
                }
                className="flex-1 font-mono text-sm"
              />
            </div>
          </div>
        </Card>

        {/* Controls Info */}
        <Card className="p-4 bg-muted/50 border-sidebar-border">
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-card-foreground">Camera Controls</Label>
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>• Left click + drag to rotate</p>
              <p>• Right click + drag to pan</p>
              <p>• Scroll to zoom in/out</p>
            </div>
          </div>
        </Card>
      </div>
    </aside>
  )
}

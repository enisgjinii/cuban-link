"use client"

import { useEffect, useRef, useState } from "react"
import * as BABYLON from "@babylonjs/core"
import "@babylonjs/loaders/glTF"
import { GridMaterial } from "@babylonjs/materials/grid"
import { Loader2 } from "lucide-react"
import { Upload } from "lucide-react" // Import Upload component
import type { ViewerSettings } from "./product-viewer"

interface ViewerCanvasProps {
  modelFile: File | null
  settings: ViewerSettings
}

export function ViewerCanvas({ modelFile, settings }: ViewerCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<BABYLON.Engine | null>(null)
  const sceneRef = useRef<BABYLON.Scene | null>(null)
  const cameraRef = useRef<BABYLON.ArcRotateCamera | null>(null)
  const meshesRef = useRef<BABYLON.AbstractMesh[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Initialize Babylon.js scene
  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const engine = new BABYLON.Engine(canvas, true, {
      preserveDrawingBuffer: true,
      stencil: true,
    })
    engineRef.current = engine

    const scene = new BABYLON.Scene(engine)
    sceneRef.current = scene

    // Camera
    const camera = new BABYLON.ArcRotateCamera("camera", Math.PI / 2, Math.PI / 3, 10, BABYLON.Vector3.Zero(), scene)
    camera.attachControl(canvas, true)
    camera.wheelPrecision = 50
    camera.minZ = 0.1
    cameraRef.current = camera

    // Lights
    const light1 = new BABYLON.HemisphericLight("light1", new BABYLON.Vector3(0, 1, 0), scene)
    light1.intensity = 0.7

    const light2 = new BABYLON.DirectionalLight("light2", new BABYLON.Vector3(-1, -2, -1), scene)
    light2.intensity = 0.5

    // Render loop
    engine.runRenderLoop(() => {
      scene.render()
    })

    // Handle resize
    const handleResize = () => {
      engine.resize()
    }
    window.addEventListener("resize", handleResize)

    return () => {
      window.removeEventListener("resize", handleResize)
      scene.dispose()
      engine.dispose()
    }
  }, [])

  // Update background color
  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.clearColor = BABYLON.Color4.FromHexString(settings.backgroundColor + "FF")
    }
  }, [settings.backgroundColor])

  // Update grid visibility
  useEffect(() => {
    if (!sceneRef.current) return

    const existingGrid = sceneRef.current.getMeshByName("ground")
    if (existingGrid) {
      existingGrid.dispose()
    }

    if (settings.showGrid) {
      const ground = BABYLON.MeshBuilder.CreateGround(
        "ground",
        { width: 20, height: 20, subdivisions: 20 },
        sceneRef.current,
      )
      const groundMaterial = new GridMaterial("groundMaterial", sceneRef.current)
      groundMaterial.majorUnitFrequency = 5
      groundMaterial.minorUnitVisibility = 0.45
      groundMaterial.gridRatio = 1
      groundMaterial.backFaceCulling = false
      groundMaterial.mainColor = new BABYLON.Color3(0.5, 0.5, 0.5)
      groundMaterial.lineColor = new BABYLON.Color3(0.3, 0.3, 0.3)
      groundMaterial.opacity = 0.98
      ground.material = groundMaterial
      ground.position.y = 0
    }
  }, [settings.showGrid])

  // Update wireframe mode
  useEffect(() => {
    meshesRef.current.forEach((mesh) => {
      if (mesh.material) {
        mesh.material.wireframe = settings.wireframe
      }
    })
  }, [settings.wireframe])

  // Update auto-rotate
  useEffect(() => {
    if (!sceneRef.current || !cameraRef.current) return

    const scene = sceneRef.current
    const camera = cameraRef.current

    if (settings.autoRotate) {
      scene.registerBeforeRender(() => {
        camera.alpha += 0.005
      })
    } else {
      scene.unregisterBeforeRender(() => {
        camera.alpha += 0.005
      })
    }
  }, [settings.autoRotate])

  // Load model file
  useEffect(() => {
    if (!modelFile || !sceneRef.current) return

    const scene = sceneRef.current
    const camera = cameraRef.current

    // Clear previous meshes
    meshesRef.current.forEach((mesh) => mesh.dispose())
    meshesRef.current = []

    setIsLoading(true)
    setError(null)

    const fileName = modelFile.name
    const fileExtension = fileName.split(".").pop()?.toLowerCase()

    // Check if file type is supported
    if (!["glb", "gltf", "blend"].includes(fileExtension || "")) {
      setError("Unsupported file format. Please use .glb, .gltf, or .blend files.")
      setIsLoading(false)
      return
    }

    // Helper to import a model by URL and run the same success/error handling
    const importFromUrl = (url: string) => {
      BABYLON.SceneLoader.ImportMesh(
        "",
        "",
        url,
        scene,
        (meshes) => {
          meshesRef.current = meshes

          // Auto-center and scale the model
          if (meshes.length > 0) {
            const boundingInfo = meshes[0].getHierarchyBoundingVectors()
            const size = boundingInfo.max.subtract(boundingInfo.min)
            const center = boundingInfo.min.add(size.scale(0.5))

            // Center the model
            meshes.forEach((mesh) => {
              mesh.position.subtractInPlace(center)
            })

            // Scale to fit
            const maxDimension = Math.max(size.x, size.y, size.z)
            const scaleFactor = 5 / maxDimension
            meshes.forEach((mesh) => {
              mesh.scaling.scaleInPlace(scaleFactor)
            })

            // Adjust camera
            if (camera) {
              camera.setTarget(BABYLON.Vector3.Zero())
              camera.radius = 8
            }
          }

          setIsLoading(false)
          try {
            URL.revokeObjectURL(url)
          } catch (e) {}
        },
        null,
        (scene, message) => {
          console.error("Error loading model:", message)
          setError("Failed to load model. Please check the file format.")
          setIsLoading(false)
          try {
            URL.revokeObjectURL(url)
          } catch (e) {}
        },
      )
    }

    // Create a blob URL for non-.blend files and import directly
    const originalBlobUrl = URL.createObjectURL(modelFile)

    if (fileExtension === "blend") {
      // Upload .blend to the server to convert to .glb (requires Blender CLI on the server/host).
      ;(async () => {
        try {
          const form = new FormData()
          form.append("file", modelFile)

          const resp = await fetch("/api/convert-blend", {
            method: "POST",
            body: form,
          })

          if (!resp.ok) {
            let details = ""
            try {
              const json = await resp.json()
              details = json?.error || json?.details || JSON.stringify(json)
            } catch (e) {
              details = await resp.text()
            }
            throw new Error(details || "Conversion failed on server.")
          }

          const blob = await resp.blob()
          const blobUrl = URL.createObjectURL(blob)
          importFromUrl(blobUrl)
        } catch (e: any) {
          console.error("Blend conversion error:", e)
          setError("Failed to convert .blend file: " + (e?.message || e))
          setIsLoading(false)
          try {
            URL.revokeObjectURL(originalBlobUrl)
          } catch (e) {}
        }
      })()

      return
    }

    // Non-blend: import directly
    importFromUrl(originalBlobUrl)
  }, [modelFile])

  return (
    <div className="relative flex-1 h-full">
      <canvas ref={canvasRef} className="w-full h-full outline-none" />

      {/* Loading State */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-foreground">Loading model...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-destructive text-destructive-foreground px-4 py-2 rounded-lg shadow-lg">
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Empty State */}
      {!modelFile && !isLoading && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted">
              <Upload className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-lg font-medium text-foreground">Upload a 3D model to begin</p>
            <p className="text-sm text-muted-foreground">Drag and drop or select a .glb or .gltf file</p>
          </div>
        </div>
      )}
    </div>
  )
}

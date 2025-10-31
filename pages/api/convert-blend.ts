import type { NextApiRequest, NextApiResponse } from "next"
import formidable from "formidable"
import fs from "fs"
import path from "path"
import os from "os"
import { execFile } from "child_process"

export const config = {
  api: {
    bodyParser: false,
  },
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST")
    return res.status(405).end("Method Not Allowed")
  }

  const form = new formidable.IncomingForm()

  form.parse(req, async (err: any, fields: any, files: any) => {
    if (err) {
      console.error("Form parse error:", err)
      return res.status(500).json({ error: "Failed to parse upload." })
    }

    const uploaded = (files as any).file || (files as any).model || Object.values(files || {})[0]
    if (!uploaded) {
      return res.status(400).json({ error: "No file uploaded (expected field name 'file' or 'model')." })
    }

    // formidable v2/v3 uses filepath, older versions use path
    const inputPath = (uploaded as any).filepath || (uploaded as any).path
    if (!inputPath) {
      return res.status(500).json({ error: "Uploaded file path not available." })
    }

    const tmpDir = os.tmpdir()
    const outputPath = path.join(tmpDir, `converted-${Date.now()}.glb`)

    // Build Python expression to open and export the .blend file to GLB
    const pyExpr = `import bpy; bpy.ops.wm.open_mainfile(filepath=r'${inputPath}'); bpy.ops.export_scene.gltf(filepath=r'${outputPath}', export_format='GLB', export_apply=True)`

    // Attempt to run the 'blender' CLI. This requires Blender to be installed and on PATH.
    execFile(
      "blender",
      ["--background", "--python-expr", pyExpr],
      { maxBuffer: 1024 * 1024 * 200 },
      (error, stdout, stderr) => {
        if (error) {
          console.error("Blender conversion failed:", error, stdout, stderr)
          return res.status(500).json({
            error:
              'Blender conversion failed. Ensure Blender is installed and available as the `blender` command on the server/host.',
            details: (stderr || stdout || error.message).toString(),
          })
        }

        // Read converted file and stream it back
        fs.readFile(outputPath, (readErr, data) => {
          if (readErr) {
            console.error("Failed to read converted GLB:", readErr)
            return res.status(500).json({ error: "Failed to read converted file." })
          }

          res.setHeader("Content-Type", "model/gltf-binary")
          res.setHeader("Content-Disposition", `inline; filename=converted.glb`)
          res.send(data)

          // Cleanup temp files
          try {
            fs.unlinkSync(outputPath)
          } catch (e) {}
          try {
            fs.unlinkSync(inputPath)
          } catch (e) {}
        })
      },
    )
  })
}

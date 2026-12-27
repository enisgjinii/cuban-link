# 3D product viewer

*Automatically synced with your [v0.app](https://v0.app) deployments*

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/enisenisnisis-projects/v0-3-d-product-viewer)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app/chat/tSKnImhNZs1)

## Overview

This repository will stay in sync with your deployed chats on [v0.app](https://v0.app).
Any changes you make to your deployed app will be automatically pushed to this repository from [v0.app](https://v0.app).

## Deployment

Your project is live at:

**[https://vercel.com/enisenisnisis-projects/v0-3-d-product-viewer](https://vercel.com/enisenisnisis-projects/v0-3-d-product-viewer)**

## Build your app

Continue building your app on:

**[https://v0.app/chat/tSKnImhNZs1](https://v0.app/chat/tSKnImhNZs1)**

## How It Works

1. Create and modify your project using [v0.app](https://v0.app)
2. Deploy your chats from the v0 interface
3. Changes are automatically pushed to this repository
4. Vercel deploys the latest version from this repository

## .blend support (server-side conversion)

This viewer now accepts `.blend` files in the UI. Because Blender's native `.blend` format is not directly loadable by Babylon.js in the browser, uploaded `.blend` files are sent to a server API (`/api/convert-blend`) which runs the Blender CLI in headless mode and exports a `.glb` that the viewer then loads.

Requirements & notes:
- Blender must be installed on the host (accessible as the `blender` command).
- The conversion runs a headless Blender process on the server — this will only work in environments where running subprocesses is allowed (local dev, many VPSs). Serverless platforms may not permit spawning Blender.
- For local testing: install Blender and run the dev server (`pnpm install` then `pnpm run dev`). Upload a `.blend` file using the sidebar uploader; the file will be converted and displayed.

If you'd prefer not to run Blender on the server, consider exporting `.glb`/`.gltf` from Blender before uploading, or adding a dedicated conversion service that accepts .blend and returns .glb.

---

## Author & maintainer

**Enis Gjini** — Full-Stack Engineer & founder of [ANEN Builds](https://anenbuilds.com)  
Kosovo · Available worldwide

I build software for products that don't fit into templates — real-time 3D configurators, custom commerce platforms, business software and AI-powered tools — from the first interface to the infrastructure behind it.

**3D Cuban Link Product Viewer** is part of my project portfolio. It is built with Next.js, React, Tailwind, TypeScript. See [AUTHOR.md](AUTHOR.md) for my full profile.

[GitHub](https://github.com/enisgjinii) · [Portfolio](https://enis-gjini.framer.website/) · [ANEN Builds](https://anenbuilds.com) · [LinkedIn](https://linkedin.com/in/enisgjinii) · [hello@enis.dev](mailto:hello@enis.dev)

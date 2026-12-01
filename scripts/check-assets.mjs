#!/usr/bin/env node

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.join(__dirname, '..')

const MAX_IMAGE_SIZE = 300 * 1024 // 300KB
const MAX_VIDEO_SIZE = 5 * 1024 * 1024 // 5MB

const assetDir = path.join(rootDir, 'app', 'assets')
const mediaDir = path.join(rootDir, 'public', 'media')
const creditsFile = path.join(assetDir, 'CREDITS.md')

let hasErrors = false
let hasWarnings = false

// Read credits to get list of documented assets
function getDocumentedAssets() {
  if (!fs.existsSync(creditsFile)) return new Set()

  const content = fs.readFileSync(creditsFile, 'utf-8')
  const lines = content.split('\n')
  const documented = new Set()

  for (const line of lines) {
    const match = line.match(/^\|\s*`?([^|`]+)`?\s*\|/)
    if (match && match[1] !== 'File' && match[1].trim() !== '(none yet)') {
      documented.add(match[1].trim())
    }
  }

  return documented
}

// Check assets in app/assets
function checkAssets() {
  console.log('Checking app/assets/...')
  if (!fs.existsSync(assetDir)) {
    console.error('❌ app/assets/ not found')
    hasErrors = true
    return
  }

  const documented = getDocumentedAssets()

  for (const subdir of ['images', 'icons', 'textures']) {
    const subdirPath = path.join(assetDir, subdir)
    if (!fs.existsSync(subdirPath)) continue

    for (const file of fs.readdirSync(subdirPath)) {
      if (file === '.gitkeep') continue

      const filePath = path.join(subdirPath, file)
      const stat = fs.statSync(filePath)
      const relativePath = path.relative(assetDir, filePath)

      if (stat.size > MAX_IMAGE_SIZE) {
        console.error(
          `❌ ${relativePath} is ${(stat.size / 1024).toFixed(1)}KB (max 300KB)`
        )
        hasErrors = true
      }

      if (!documented.has(relativePath)) {
        console.warn(`⚠️  ${relativePath} not in CREDITS.md`)
        hasWarnings = true
      }
    }
  }
}

// Check videos in public/media
function checkVideos() {
  console.log('Checking public/media/...')
  if (!fs.existsSync(mediaDir)) {
    console.error('❌ public/media/ not found')
    hasErrors = true
    return
  }

  const documented = getDocumentedAssets()

  for (const file of fs.readdirSync(mediaDir)) {
    if (file === '.gitkeep') continue

    const filePath = path.join(mediaDir, file)
    const stat = fs.statSync(filePath)
    const relativePath = path.relative(path.join(rootDir, 'public'), filePath)

    if (stat.size > MAX_VIDEO_SIZE) {
      console.error(
        `❌ ${relativePath} is ${(stat.size / 1024 / 1024).toFixed(1)}MB (max 5MB)`
      )
      hasErrors = true
    }

    if (!documented.has(relativePath)) {
      console.warn(`⚠️  ${relativePath} not in CREDITS.md`)
      hasWarnings = true
    }
  }
}

// Run checks
console.log('Asset size and credit check...\n')
checkAssets()
checkVideos()

if (hasErrors) {
  console.error(
    '\n❌ Asset check failed: size limits exceeded or folders missing'
  )
  process.exit(1)
}

if (hasWarnings) {
  console.warn('\n⚠️  Asset check complete: some assets not in CREDITS.md')
  process.exit(0)
}

console.log('\n✅ All assets pass size limits and are documented')
process.exit(0)

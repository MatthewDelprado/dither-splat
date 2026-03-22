import { DitherScene } from './DitherScene.js'

const uploadUI = document.getElementById('upload-ui')
const canvasContainer = document.getElementById('canvas-container')
const sceneHint = document.getElementById('scene-hint')

let rgbImg = null
let depthImg = null
let scene = null

const SAMPLES = [
  { label: 'layers',   rgb: '/samples/layers-rgb.svg',   depth: '/samples/layers-depth.svg' },
  { label: 'spheres',  rgb: '/samples/spheres-rgb.svg',  depth: '/samples/spheres-depth.svg' },
  { label: 'portrait', rgb: '/samples/portrait-rgb.svg', depth: '/samples/portrait-depth.svg' },
]

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}

function loadImageFromURL(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

function setZoneLoaded(zoneId, previewId, img) {
  const zone = document.getElementById(zoneId)
  const preview = document.getElementById(previewId)
  preview.src = img.src
  preview.style.display = 'block'
  zone.classList.add('loaded')
}

async function loadSample(rgbUrl, depthUrl) {
  const [rgb, depth] = await Promise.all([
    loadImageFromURL(rgbUrl),
    loadImageFromURL(depthUrl),
  ])
  rgbImg = rgb
  depthImg = depth
  setZoneLoaded('zone-rgb', 'preview-rgb', rgb)
  setZoneLoaded('zone-depth', 'preview-depth', depth)
  tryLaunch()
}

// Build sample thumbnail row
const sampleRow = document.getElementById('sample-row')
for (const sample of SAMPLES) {
  const thumb = document.createElement('div')
  thumb.className = 'sample-thumb'
  thumb.title = sample.label
  const img = document.createElement('img')
  img.src = sample.rgb
  img.alt = sample.label
  const lbl = document.createElement('span')
  lbl.className = 'sample-label'
  lbl.textContent = sample.label
  thumb.appendChild(img)
  thumb.appendChild(lbl)
  thumb.addEventListener('click', () => loadSample(sample.rgb, sample.depth))
  sampleRow.appendChild(thumb)
}

function tryLaunch() {
  if (!rgbImg || !depthImg) return
  if (scene) scene.destroy()

  uploadUI.style.display = 'none'
  canvasContainer.style.display = 'block'

  scene = new DitherScene(canvasContainer, rgbImg, depthImg)

  // Show hint briefly then fade
  setTimeout(() => {
    sceneHint.classList.add('visible')
    setTimeout(() => sceneHint.classList.remove('visible'), 3000)
  }, 500)
}

function setupZone(zoneId, inputId, previewId, onLoad) {
  const zone = document.getElementById(zoneId)
  const input = document.getElementById(inputId)
  const preview = document.getElementById(previewId)

  async function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) return
    const img = await loadImageFromFile(file)
    preview.src = img.src
    preview.style.display = 'block'
    zone.classList.add('loaded')
    onLoad(img)
    tryLaunch()
  }

  input.addEventListener('change', (e) => handleFile(e.target.files[0]))

  zone.addEventListener('dragover', (e) => {
    e.preventDefault()
    zone.classList.add('drag-over')
  })
  zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'))
  zone.addEventListener('drop', (e) => {
    e.preventDefault()
    zone.classList.remove('drag-over')
    handleFile(e.dataTransfer.files[0])
  })
}

setupZone('zone-rgb',   'input-rgb',   'preview-rgb',   (img) => { rgbImg = img })
setupZone('zone-depth', 'input-depth', 'preview-depth', (img) => { depthImg = img })

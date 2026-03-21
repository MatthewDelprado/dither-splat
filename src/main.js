import { DitherScene } from './DitherScene.js'

const uploadUI = document.getElementById('upload-ui')
const canvasContainer = document.getElementById('canvas-container')
const sceneHint = document.getElementById('scene-hint')

let rgbImg = null
let depthImg = null
let scene = null

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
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

import * as THREE from 'three'
import vertGlsl from './shaders/dither.vert.glsl?raw'
import fragGlsl from './shaders/dither.frag.glsl?raw'

export class DitherScene {
  constructor(container, rgbImage, depthImage) {
    this.container = container
    this.mouse = new THREE.Vector2(0.5, 0.5)       // current (smoothed)
    this.targetMouse = new THREE.Vector2(0.5, 0.5) // raw mouse target
    this._animId = null

    this._initRenderer()
    this._initScene(rgbImage, depthImage)
    this._bindEvents()
    this._animate()
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({ antialias: false })
    this.renderer.setPixelRatio(window.devicePixelRatio)
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.container.appendChild(this.renderer.domElement)

    this.scene = new THREE.Scene()
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  }

  _initScene(rgbImage, depthImage) {
    const loader = new THREE.TextureLoader()
    const rgbTex = loader.load(rgbImage)
    const depthTex = loader.load(depthImage)

    // Derive aspect ratio from the image element
    const aspect = rgbImage.naturalWidth / rgbImage.naturalHeight

    this.uniforms = {
      uTexture:          { value: rgbTex },
      uDepth:            { value: depthTex },
      uMouse:            { value: this.mouse },
      uParallaxStrength: { value: 0.04 },
      uDitherScale:      { value: 2.0 },
    }

    const material = new THREE.ShaderMaterial({
      vertexShader: vertGlsl,
      fragmentShader: fragGlsl,
      uniforms: this.uniforms,
    })

    // Fit plane to viewport while preserving image aspect
    const planeH = 2  // orthographic camera spans -1 to 1 in both axes
    const planeW = planeH * aspect
    const geometry = new THREE.PlaneGeometry(planeW, planeH)

    this.mesh = new THREE.Mesh(geometry, material)
    this.scene.add(this.mesh)
  }

  _bindEvents() {
    this._onMouseMove = (e) => {
      this.targetMouse.set(
        e.clientX / window.innerWidth,
        1.0 - e.clientY / window.innerHeight // flip Y for WebGL
      )
    }
    this._onResize = () => {
      this.renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('mousemove', this._onMouseMove)
    window.addEventListener('resize', this._onResize)
  }

  _animate() {
    this._animId = requestAnimationFrame(() => this._animate())

    // Smooth mouse interpolation
    this.mouse.lerp(this.targetMouse, 0.06)

    this.renderer.render(this.scene, this.camera)
  }

  destroy() {
    cancelAnimationFrame(this._animId)
    window.removeEventListener('mousemove', this._onMouseMove)
    window.removeEventListener('resize', this._onResize)
    this.renderer.dispose()
    this.container.innerHTML = ''
  }
}

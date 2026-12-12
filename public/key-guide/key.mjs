const figure = document.querySelector('#model')
const canvas = figure.querySelector('canvas')
const poster = figure.querySelector('.poster')
const controls = figure.querySelector('.model-controls')
const toggle = figure.querySelector('#model-toggle')
const label = figure.querySelector('#model-state')
const openingStep = document.querySelector('#open')
const motion = matchMedia('(prefers-reduced-motion: reduce)')

function setupBatteryDemo() {
  const video = document.querySelector('#battery-demo')
  const button = document.querySelector('.demo-toggle')
  let visible = false
  let playPreference = null

  function updateButton() {
    button.textContent = video.paused ? 'Запустить' : 'Пауза'
  }

  function syncPlayback() {
    if (visible && (playPreference ?? !motion.matches)) {
      video.play().catch(updateButton)
    } else {
      video.pause()
    }
  }

  video.addEventListener('play', updateButton)
  video.addEventListener('pause', updateButton)
  button.addEventListener('click', () => {
    playPreference = video.paused
    if (playPreference) {
      video.play().catch(updateButton)
    } else {
      video.pause()
    }
  })

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25
    syncPlayback()
  }, { threshold: .25 })
  motion.addEventListener('change', syncPlayback)
  observer.observe(video)
  video.controls = false
  button.hidden = false
}

setupBatteryDemo()

const vertexSource = `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
uniform vec2 viewportScale;
uniform vec2 viewAngles;
uniform vec2 capMotion;
uniform float layoutProgress;
out vec3 surfaceNormal;
vec2 rotate(vec2 p, float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a)) * p;
}
vec3 view(vec3 p) {
  p.xz = rotate(p.xz, viewAngles.x);
  p.yz = rotate(p.yz, viewAngles.y);
  return p;
}
void main() {
  vec3 p = position * 34.0;
  p.xz = rotate(p.xz, capMotion.x);
  // The threaded travel is 3.6 mm. Only then can the lid lift clear.
  float unscrew = min(capMotion.y / .60, 1.0);
  float lift = smoothstep(.60, 1.0, capMotion.y);
  p.y -= unscrew * .1224 + lift * .45;
  p.x -= lift * 1.36;
  vec3 n = normal;
  n.xz = rotate(n.xz, capMotion.x);
  vec3 scene = view(vec3(p.x, -p.z - .09, p.y));
  scene.x -= .72 * layoutProgress;
  scene.xy *= mix(1.0, .60, layoutProgress);
  surfaceNormal = view(vec3(n.x, -n.z, n.y));
  float w = 1.0 - scene.z * .22;
  gl_Position = vec4(scene.xy * viewportScale, -scene.z * .32, w);
}`

const fragmentSource = `#version 300 es
precision highp float;
uniform vec3 pigment;
in vec3 surfaceNormal;
out vec4 color;
void main() {
  vec3 n = normalize(surfaceNormal);
  float key = max(dot(n, normalize(vec3(-.6, .75, .85))), 0.0);
  float fill = max(dot(n, normalize(vec3(.8, -.2, .5))), 0.0);
  vec3 lit = pigment * (.59 + key * .40 + fill * .14);
  float sheen = pow(max(dot(n, normalize(vec3(-.42, .38, 1.0))), 0.0), 24.0);
  color = vec4(lit + sheen * .055, 1.0);
}`

function compile(gl, kind, source) {
  const shader = gl.createShader(kind)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader))
  }
  return shader
}

function createProgram(gl) {
  const program = gl.createProgram()
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
    const shader = compile(gl, kind, source)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program))
  }
  return program
}

async function loadMeshes(gl) {
  const response = await fetch('/key-guide/keychain.glb.gz')
  if (!response.ok || !response.body) throw new Error('Model unavailable')
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'))
  const bytes = await new Response(stream).arrayBuffer()
  const header = new DataView(bytes)
  const jsonEnd = 20 + header.getUint32(12, true)
  const asset = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, jsonEnd - 20)))
  const dataOffset = jsonEnd + 8

  // The CAD export has one indexed triangle primitive per color and no transforms.
  function upload(accessorIndex, target) {
    const accessor = asset.accessors[accessorIndex]
    const view = asset.bufferViews[accessor.bufferView]
    const start = dataOffset + (view.byteOffset ?? 0)
    const buffer = gl.createBuffer()
    gl.bindBuffer(target, buffer)
    gl.bufferData(target, new Uint8Array(bytes, start, view.byteLength), gl.STATIC_DRAW)
    return accessor
  }

  return asset.nodes.map(({ name, mesh }) => {
    const primitive = asset.meshes[mesh].primitives[0]
    const vertexArray = gl.createVertexArray()
    gl.bindVertexArray(vertexArray)
    for (const [location, semantic] of ['POSITION', 'NORMAL'].entries()) {
      const accessor = upload(primitive.attributes[semantic], gl.ARRAY_BUFFER)
      gl.enableVertexAttribArray(location)
      gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 0, accessor.byteOffset ?? 0)
    }
    const indices = upload(primitive.indices, gl.ELEMENT_ARRAY_BUFFER)
    return {
      vertexArray,
      indices,
      color: asset.materials[primitive.material].pbrMetallicRoughness.baseColorFactor.slice(0, 3),
      lid: name.startsWith('04_') || name.startsWith('06_'),
    }
  })
}

async function setup() {
  if (!('DecompressionStream' in window)) return
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!gl) return

  const desktop = matchMedia('(min-width: 49.01rem)')
  const program = createProgram(gl)
  const meshes = await loadMeshes(gl)
  const uniforms = Object.fromEntries(
    ['viewportScale', 'viewAngles', 'capMotion', 'layoutProgress', 'pigment'].map(name => [name, gl.getUniformLocation(program, name)]),
  )
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)

  let frame = 0
  let manualOpen = null
  let yaw = 0
  let pitch = 0
  let pointer = null
  let lost = false

  function draw() {
    frame = 0
    if (lost) return
    const ratio = Math.min(devicePixelRatio, 2)
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio))
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio))
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }

    const top = openingStep.getBoundingClientRect().top
    const limit = Math.max(0, Math.min(1, (.91 - top / innerHeight) / .64))
    const automatic = desktop.matches && !motion.matches
    const progress = manualOpen === null ? (automatic ? limit : 0) : Number(manualOpen)
    const turn = Math.min(1, progress / .33)
    const open = Math.max(0, (progress - .33) / .67)
    const lifts = Math.max(0, (open - .60) / .40)
    const spread = lifts * lifts * (3 - 2 * lifts)
    const twist = (Math.min(open / .60, 1) * 3 + spread) * Math.PI
    const opened = progress >= .98
    toggle.dataset.open = String(progress > .33)
    toggle.textContent = progress > .33 ? 'Закрыть' : 'Снять крышку'
    label.textContent = opened ? 'Крышка снята' : progress > 0 ? 'Вид сзади' : '3D-модель'

    const fit = Math.min(width, height)
    gl.viewport(0, 0, width, height)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniform2f(uniforms.viewportScale, fit / width, fit / height)
    gl.uniform2f(uniforms.viewAngles, .43 + (Math.PI - .66) * turn + yaw, .21 - .33 * turn + pitch)
    gl.uniform1f(uniforms.layoutProgress, spread)
    for (const mesh of meshes) {
      gl.bindVertexArray(mesh.vertexArray)
      gl.uniform3fv(uniforms.pigment, mesh.color)
      gl.uniform2f(uniforms.capMotion, mesh.lid ? twist : 0, mesh.lid ? open : 0)
      gl.drawElements(gl.TRIANGLES, mesh.indices.count, mesh.indices.componentType, mesh.indices.byteOffset ?? 0)
    }
  }

  function schedule() {
    if (!frame && !lost) frame = requestAnimationFrame(draw)
  }

  toggle.addEventListener('click', () => {
    manualOpen = toggle.dataset.open !== 'true'
    yaw = 0
    pitch = 0
    schedule()
  })

  for (const button of controls.querySelectorAll('[data-turn]')) {
    button.addEventListener('click', () => {
      yaw += .48 * Number(button.dataset.turn)
      schedule()
    })
  }

  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY }
    canvas.setPointerCapture(event.pointerId)
  })
  canvas.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return
    yaw += (event.clientX - pointer.x) * .011
    pitch = Math.max(-1.25, Math.min(1.25, pitch + (event.clientY - pointer.y) * .011))
    pointer.x = event.clientX
    pointer.y = event.clientY
    schedule()
  })
  canvas.addEventListener('lostpointercapture', () => { pointer = null })

  const observer = new ResizeObserver(schedule)
  canvas.addEventListener('webglcontextlost', () => {
    lost = true
    observer.disconnect()
    poster.hidden = false
    canvas.hidden = true
    controls.hidden = true
    label.textContent = 'Вид спереди'
  })
  observer.observe(canvas)
  addEventListener('scroll', schedule, { passive: true })
  motion.addEventListener('change', schedule)
  canvas.hidden = false
  poster.hidden = true
  controls.hidden = false
  draw()
}

setup().catch(() => {
  poster.hidden = false
  canvas.hidden = true
  controls.hidden = true
  label.textContent = 'Вид спереди'
})

<template>
  <div class="absolute inset-0 -z-10">
    <canvas ref="canvas" class="w-full h-full block"></canvas>

    <!-- Voiles nébuleux -->
    <div class="pointer-events-none absolute inset-0 mix-blend-screen opacity-60"
         :style="{ background: nebulaGradient }"></div>

    <!-- Vignette douce -->
    <div class="pointer-events-none absolute inset-0"
         style="background: radial-gradient(60% 40% at 50% 55%, transparent 0%, rgba(0,0,0,.35) 70%)"></div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, computed } from 'vue'

const canvas = ref(null)
let ctx, w, h, raf
let stars = []
let pmx = 0.5, pmy = 0.5, mouse = { x: 0.5, y: 0.5 }
let warpPulse = 0
let dpr = 1
let reduceMotion = false

const nebulaGradient = computed(() =>
  'radial-gradient(1200px 800px at 18% 28%, rgba(99,102,241,.18), transparent 60%),' +
  'radial-gradient(1000px 600px at 82% 72%, rgba(16,185,129,.14), transparent 60%)'
)

function isSmallScreen() {
  return window.matchMedia('(max-width: 640px)').matches
}

function resize() {
  const el = canvas.value
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  w = el.clientWidth
  h = el.clientHeight
  el.width  = Math.floor(w * dpr)
  el.height = Math.floor(h * dpr)
  ctx = el.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  makeStars()
}

function makeStars() {
  const area = w * h
  const base = area / (isSmallScreen() ? 19000 : 12000)
  const count = Math.max(80, Math.floor(base))
  stars = Array.from({ length: count }).map(() => ({
    x: Math.random() * w,
    y: Math.random() * h,
    z: Math.random() * 2 + 0.3,
    a: Math.random()
  }))
}

function onPointerMove(e) {
  const rect = canvas.value.getBoundingClientRect()
  pmx = (e.clientX - rect.left) / rect.width
  pmy = (e.clientY - rect.top) / rect.height
}

function animate() {
  // LERP pour douceur & stabilité
  mouse.x += (pmx - mouse.x) * 0.08
  mouse.y += (pmy - mouse.y) * 0.08

  ctx.clearRect(0, 0, w, h)
  const cx = (mouse.x - 0.5) * 20
  const cy = (mouse.y - 0.5) * 20
  const warp = Math.max(0, warpPulse)

  for (const s of stars) {
    const speed = (s.z + warp * 2) * 0.6
    s.x += (cx + speed)
    s.y += (cy + speed * 0.15)

    if (s.x > w + 10) s.x = -10
    if (s.y > h + 10) s.y = -10

    const size = s.z * (warp ? 1.8 : 1.0)
    ctx.globalAlpha = 0.6 * s.a + 0.4 * Math.random() * 0.2
    ctx.fillStyle = '#fff'
    ctx.fillRect(s.x, s.y, size, size)
  }

  if (warpPulse > 0) warpPulse = Math.max(0, warpPulse - 0.02)
  raf = requestAnimationFrame(animate)
}

function drawOnce() {
  ctx.clearRect(0, 0, w, h)
  for (const s of stars) {
    ctx.globalAlpha = 0.7 * s.a
    ctx.fillStyle = '#fff'
    ctx.fillRect(s.x, s.y, s.z, s.z)
  }
}

function warp() { if (!reduceMotion) warpPulse = 1 }

onMounted(() => {
  reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  resize()
  addEventListener('resize', resize, { passive: true })
  addEventListener('pointermove', onPointerMove, { passive: true })

  if (reduceMotion) {
    drawOnce()
  } else {
    raf = requestAnimationFrame(animate)
  }
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  removeEventListener('resize', resize)
  removeEventListener('pointermove', onPointerMove)
})

defineExpose({ warp })
</script>

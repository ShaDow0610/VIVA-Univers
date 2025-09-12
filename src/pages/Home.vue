<template>
  <div class="relative isolate w-screen h-screen overflow-hidden bg-black text-white font-sans">
    <!-- Décor CSS (aucun asset) -->
    <div ref="decor" class="pointer-events-none absolute inset-0 z-0">
      <!-- étoiles (animées) -->
      <div ref="starsLayer" class="absolute inset-0 opacity-25"></div>

      <!-- halos -->
      <div class="absolute -top-28 -left-28 w-[60vmin] h-[60vmin] rounded-full blur-3xl
                  bg-gradient-to-br from-pink-500/30 to-purple-600/20"></div>
      <div class="absolute -bottom-24 -right-24 w-[55vmin] h-[55vmin] rounded-full blur-3xl
                  bg-gradient-to-tr from-indigo-500/25 to-cyan-400/15"></div>
      <div class="absolute top-1/3 left-1/4 w-[28vmin] h-[28vmin] rounded-full blur-2xl
                  bg-gradient-to-br from-fuchsia-400/20 to-amber-300/10"></div>

      <!-- Portail -->
      <div ref="portal" class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
                              w-[75vmin] h-[75vmin] max-w-[92vw] max-h-[92vw] rounded-full opacity-70"
           :style="portalStyle"></div>
      <div ref="portalInner" class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
                                   w-[38vmin] h-[38vmin] max-w-[56vw] max-h-[56vw] rounded-full opacity-60"
           :style="portalInnerStyle"></div>

      <!-- Lumière suiveuse -->
      <div ref="pointerLight" class="absolute inset-0"></div>
    </div>

    <!-- Orbes -->
    <div class="pointer-events-none absolute inset-0 z-0">
      <div ref="orbit1" class="absolute left-6 top-16 sm:left-10 sm:top-14 will-change-transform">
        <div class="size-10 rounded-full bg-white/10 backdrop-blur ring-1 ring-white/10 grid place-items-center">
          <i class="fa-solid fa-globe text-white/90 text-sm"></i>
        </div>
      </div>
      <div ref="orbit2" class="absolute right-8 top-1/3 sm:right-12 will-change-transform">
        <div class="size-12 rounded-full bg-white/10 backdrop-blur ring-1 ring-white/10 grid place-items-center">
          <i class="fa-solid fa-bullhorn text-white/90"></i>
        </div>
      </div>
      <div ref="orbit3" class="absolute left-1/2 bottom-14 will-change-transform">
        <div class="size-9 rounded-full bg-white/10 backdrop-blur ring-1 ring-white/10 grid place-items-center">
          <i class="fa-solid fa-palette text-white/90 text-xs"></i>
        </div>
      </div>
    </div>

    <!-- Contenu -->
    <section ref="root" class="relative z-10 h-full flex flex-col items-center justify-center text-center px-5">
      <h1 ref="title" class="text-balance text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.05]">
        Bienvenue à
        <span class="gradient-text">
          VIVA Marketingz & Studioz
        </span>
      </h1>

      <p ref="tagline" class="mt-3 sm:mt-4 text-[15px] sm:text-lg text-white/80 max-w-[40ch] sm:max-w-2xl">
        Une base ultra-légère Vue 3 + Tailwind, magnifiée par des transitions cosmiques et des micro-interactions soyeuses.
      </p>

      <div ref="ctas" class="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        <RouterLink
          to="/univers"
          aria-label="Découvrir l'univers"
          class="btn-primary"
          v-tilt
          @mouseenter="ctaHoverIn"
          @mouseleave="ctaHoverOut"
        >
          <i class="fas fa-magic"></i>
          Découvrir
        </RouterLink>

        <RouterLink
          to="/contact"
          aria-label="Nous écrire"
          class="btn-ghost"
          v-tilt="{ max: 8 }"
          @mouseenter="ctaHoverIn"
          @mouseleave="ctaHoverOut"
        >
          <i class="fa-solid fa-envelope"></i>
          Nous écrire
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { gsap } from '../plugins/gsap'
import tilt from '../directives/tilt'
const vTilt = tilt

// Refs décor/éléments
const decor = ref(null)
const starsLayer = ref(null)
const pointerLight = ref(null)
const portal = ref(null)
const portalInner = ref(null)
const orbit1 = ref(null)
const orbit2 = ref(null)
const orbit3 = ref(null)

// Refs contenu
const root = ref(null)
const title = ref(null)
const tagline = ref(null)
const ctas = ref(null)

// Styles calculés (étoiles via inline style initial)
const starsStyle = computed(() => ({
  backgroundImage: `
    radial-gradient(1px 1px at 20% 30%, rgba(255,255,255,.9) 50%, transparent 51%),
    radial-gradient(1px 1px at 60% 70%, rgba(255,255,255,.85) 50%, transparent 51%),
    radial-gradient(1px 1px at 80% 20%, rgba(255,255,255,.75) 50%, transparent 51%),
    radial-gradient(1px 1px at 30% 80%, rgba(255,255,255,.8) 50%, transparent 51%),
    radial-gradient(1px 1px at 50% 50%, rgba(255,255,255,.7) 50%, transparent 51%)
  `,
  backgroundRepeat: 'repeat'
}))

// Anneaux (CSS pur)
const portalStyle = computed(() => ({
  background: `
    radial-gradient(closest-side, transparent 56%, rgba(255,255,255,.28) 56.5% 58%, transparent 58.5%),
    conic-gradient(from 0deg,
      rgba(236,72,153,.30) 0%,
      rgba(168,85,247,.25) 35%,
      rgba(56,189,248,.25) 65%,
      rgba(236,72,153,.30) 100%)
  `,
  mask: 'radial-gradient(circle at center, black 60%, transparent 61%)'
}))
const portalInnerStyle = computed(() => ({
  background: `
    radial-gradient(closest-side, transparent 52%, rgba(255,255,255,.22) 52.4% 54%, transparent 54.4%),
    conic-gradient(from 0deg,
      rgba(168,85,247,.28),
      rgba(236,72,153,.22),
      rgba(34,211,238,.22),
      rgba(168,85,247,.28))
  `,
  mask: 'radial-gradient(circle at center, black 56%, transparent 57%)'
}))

let mm, mouseHandler, touchHandler, cometTimer
let reduceMotion = false

function ctaHoverIn(e){ if (e?.currentTarget) gsap.to(e.currentTarget, { y: -2, duration: .22, ease: 'power2.out' }) }
function ctaHoverOut(e){ if (e?.currentTarget) gsap.to(e.currentTarget, { y: 0,  duration: .22, ease: 'power2.in' }) }

// ————— Étoiles, portail, orbes, lumière suiveuse —————
function animateStars() {
  if (!starsLayer.value || reduceMotion) return
  // léger drift + scintillement (background-position + opacity)
  gsap.to(starsLayer.value, {
    backgroundPosition: '+=30px +=20px',
    opacity: 0.28,
    duration: 12,
    ease: 'none',
    repeat: -1,
    yoyo: true
  })
}
function animatePortal() {
  if (reduceMotion) return
  if (portal.value) gsap.to(portal.value, { rotate: 360,  repeat: -1, duration: 32, ease: 'none', transformOrigin: '50% 50%' })
  if (portalInner.value) {
    gsap.to(portalInner.value, { rotate: -360, repeat: -1, duration: 26, ease: 'none', transformOrigin: '50% 50%' })
    // pulsation subtile
    gsap.to(portalInner.value, { scale: 1.02, opacity: 0.72, duration: 2.2, yoyo: true, repeat: -1, ease: 'sine.inOut' })
  }
}
function animateOrbits() {
  if (reduceMotion) return
  const isMobile = matchMedia('(max-width: 640px)').matches
  const amp = isMobile ? 0.85 : 1
  const ease = 'sine.inOut'
  if (orbit1.value) gsap.to(orbit1.value, { x: 20*amp,  y: -10*amp, scale: 1.02, yoyo: true, repeat: -1, duration: 4.2, ease })
  if (orbit2.value) gsap.to(orbit2.value, { x: -26*amp, y: 18*amp,  scale: 1.03, yoyo: true, repeat: -1, duration: 5.4, ease })
  if (orbit3.value) gsap.to(orbit3.value, { x: 14*amp,  y: -22*amp, scale: 1.02, yoyo: true, repeat: -1, duration: 4.8, ease })
}
function initPointerLight() {
  if (!pointerLight.value) return
  const el = pointerLight.value
  // style initial (masque radial)
  Object.assign(el.style, {
    background: 'radial-gradient(600px 400px at 50% 50%, rgba(255,255,255,.06), transparent 60%)',
    transition: 'background-position .15s ease'
  })
  const update = (x, y) => {
    el.style.background = `radial-gradient(600px 400px at ${x}px ${y}px, rgba(255,255,255,.07), transparent 60%)`
  }
  mouseHandler = (e) => update(e.clientX, e.clientY)
  touchHandler = (e) => {
    const t = e.touches?.[0]; if (!t) return
    update(t.clientX, t.clientY)
  }
  // desktop + mobile
  window.addEventListener('mousemove', mouseHandler, { passive: true })
  window.addEventListener('touchmove', touchHandler, { passive: true })
}
function spawnComet() {
  if (!decor.value || reduceMotion) return
  const root = decor.value
  // limite 2 comètes
  if (root.querySelectorAll('.comet').length >= 2) return

  const c = document.createElement('div')
  c.className = 'comet'
  root.appendChild(c)

  // départ aléatoire (bord haut-gauche) → destination (bas-droite)
  const startX = -40, startY = Math.random() * window.innerHeight * 0.3
  const endX = window.innerWidth + 60, endY = window.innerHeight + Math.random() * 120

  gsap.set(c, { x: startX, y: startY, opacity: 0, scale: 0.9, rotate: 35 })
  const tl = gsap.timeline({
    onComplete: () => c.remove()
  })
  tl.to(c, { opacity: 1, duration: 0.25, ease: 'power2.out' })
    .to(c, { x: endX, y: endY, duration: 2.8, ease: 'power1.in' }, 0)
    .to(c, { opacity: 0, duration: 0.5, ease: 'power1.in' }, 2.2)
}

// ————— Contenu (entrée + parallax) —————
function animateIntro() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
  if (title.value)   tl.from(title.value,   { y: 36, opacity: 0, filter: reduceMotion ? 'none' : 'blur(6px)', duration: .75 })
  if (tagline.value) tl.from(tagline.value, { y: 18, opacity: 0, duration: .5 }, '-=.35')
  const children = ctas.value?.children ? Array.from(ctas.value.children) : []
  if (children.length) tl.from(children, { y: 14, opacity: 0, stagger: .07, duration: .4 }, '-=.3')
}
function initParallax() {
  if (reduceMotion) return
  const isDesktop = matchMedia('(min-width: 641px)').matches
  if (!isDesktop) return
  const targets = [title.value, tagline.value, ctas.value].filter(Boolean)
  if (!targets.length) return
  const fx = [0.02, 0.03, 0.04]
  mouseHandler = (e) => {
    const { innerWidth: w, innerHeight: h } = window
    const dx = (e.clientX / w - 0.5)
    const dy = (e.clientY / h - 0.5)
    gsap.to(targets, {
      x: (_, i) => dx * 30 * fx[i],
      y: (_, i) => dy * 30 * fx[i],
      duration: 0.35,
      ease: 'power2.out'
    })
  }
  window.addEventListener('mousemove', mouseHandler, { passive: true })
}

onMounted(() => {
  reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

  // applique le motif d’étoiles initial
  if (starsLayer.value) Object.assign(starsLayer.value.style, starsStyle.value)

  animateIntro()
  animateStars()
  animatePortal()
  animateOrbits()
  initPointerLight()
  initParallax()

  // comètes périodiques (aléatoires)
  if (!reduceMotion) {
    const loop = () => {
      spawnComet()
      cometTimer = gsap.delayedCall(2.6 + Math.random()*2.2, loop)
    }
    loop()
  }
})

onBeforeUnmount(() => {
  // cleanup listeners & timers
  mouseHandler && window.removeEventListener('mousemove', mouseHandler)
  touchHandler && window.removeEventListener('touchmove', touchHandler)
  cometTimer && cometTimer.kill()
})
</script>

<style scoped>
@reference "tailwindcss";
/* ou, si tu as un fichier global, par ex.: */
/* @reference "@/assets/tailwind.css"; */
/* @reference "@/styles/tailwind.css"; */
/* Boutons */
.btn-primary{
  @apply inline-flex items-center gap-2 rounded-xl px-5 py-3 sm:px-6 sm:py-3.5 bg-white text-black
         font-medium shadow hover:brightness-95 focus:outline-none focus:ring-2
         focus:ring-offset-2 focus:ring-pink-400;
}
.btn-ghost{
  @apply inline-flex items-center gap-2 rounded-xl px-5 py-3 sm:px-6 sm:py-3.5 bg-white/10 text-white
         ring-1 ring-white/15 hover:bg-white/15 backdrop-blur
         focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-400;
}

/* Texte dégradé animé (shimmer discret) */
.gradient-text{
  background: linear-gradient(90deg, #f472b6, #e879f9, #a78bfa);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  background-size: 200% 100%;
  animation: shimmer 8s ease-in-out infinite;
}
@keyframes shimmer{
  0% { background-position: 0% 0% }
  50% { background-position: 100% 0% }
  100% { background-position: 0% 0% }
}

/* Comète */
.comet{
  position: absolute;
  width: 10px;
  height: 10px;
  background: radial-gradient(circle, #fff, rgba(255,255,255,0) 65%);
  filter: drop-shadow(0 0 10px rgba(255,255,255,.9))
          drop-shadow(0 0 22px rgba(236,72,153,.45));
  pointer-events: none;
  will-change: transform, opacity;
}
</style>

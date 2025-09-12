<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from '../plugins/gsap'
import tilt from '../directives/tilt'
const vTilt = tilt

const heading = ref(null)
const grid = ref(null)
let reduceMotion = false
let tweens = []
let cleanupFns = []

// ⚙️ Données (logo optionnel)
// - gradient : classes tailwind "from-... to-..."
// - logo     : image (svg/png). Si présent → watermark + badge.
const univers = [
  {
    title: 'Marketingz',
    to: '/marketing',
    icon: 'fa-solid fa-bullhorn',
    gradient: 'from-pink-500 to-purple-600',
    logo: '/logos/logo-marketingz.svg',
    desc: 'Stratégies digitales, campagnes précises, croissance mesurable.'
  },
  {
    title: 'Studioz',
    to: '/studio',
    icon: 'fa-solid fa-palette',
    gradient: 'from-indigo-500 to-cyan-500',
    logo: '/logos/logo-studioz.svg',
    desc: 'Vidéos, photos, design — votre image, magnifiée avec style.'
  }
]

onMounted(() => {
  reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

  // Titre
  if (heading.value) {
    gsap.from(heading.value, {
      y: 28, opacity: 0, filter: reduceMotion ? 'none' : 'blur(6px)',
      duration: .65, ease: 'power3.out'
    })
  }

  // Cartes
  const cards = Array.from(grid.value?.querySelectorAll('.js-card') || [])
  cards.forEach((el, i) => {
    // Reveal initial
    const t = gsap.from(el, {
      y: 22, opacity: 0, filter: reduceMotion ? 'none' : 'blur(6px)',
      duration: .45, delay: i * 0.08, ease: 'power3.out'
    })
    tweens.push(t)

    // Micro-interactions (ripple + glow)
    if (!reduceMotion) {
      const glow   = el.querySelector('.js-glow')
      const ripple = el.querySelector('.js-ripple')
      const content= el.querySelector('.js-content')
      const wm     = el.querySelector('.js-watermark')

      // états init
      glow && gsap.set(glow,   { opacity: 0, scale: 1.0 })
      ripple && gsap.set(ripple,{ opacity: 0, scale: 0.5, x: 0, y: 0 })
      wm && gsap.set(wm,       { opacity: 0.12, y: 6 })

      const onEnter = (e) => {
        glow && gsap.to(glow, { opacity: .7, duration: .3, ease: 'power2.out' })
        content && gsap.to(content, { y: -2, duration: .25, ease: 'power2.out' })
        wm && gsap.to(wm, { opacity: .18, y: 0, duration: .35, ease: 'power3.out' })
        moveRipple(e)
        ripple && gsap.to(ripple, { opacity: .35, scale: 1, duration: .25, ease: 'power2.out' })
      }
      const onLeave = () => {
        glow && gsap.to(glow, { opacity: 0, duration: .35, ease: 'power2.in' })
        content && gsap.to(content, { y: 0, duration: .25, ease: 'power2.in' })
        wm && gsap.to(wm, { opacity: .12, y: 6, duration: .35, ease: 'power3.inOut' })
        ripple && gsap.to(ripple, { opacity: 0, scale: 0.5, duration: .25, ease: 'power2.in' })
      }
      const moveRipple = (e) => {
        if (!ripple) return
        const rect = el.getBoundingClientRect()
        const x = (e.touches?.[0]?.clientX ?? e.clientX) - rect.left
        const y = (e.touches?.[0]?.clientY ?? e.clientY) - rect.top
        gsap.to(ripple, { x: x - 64, y: y - 64, duration: .18, ease: 'power2.out' })
      }

      el.addEventListener('pointerenter', onEnter, { passive: true })
      el.addEventListener('pointermove',  moveRipple, { passive: true })
      el.addEventListener('pointerleave', onLeave, { passive: true })
      el.addEventListener('touchstart',   onEnter, { passive: true })
      el.addEventListener('touchmove',    moveRipple, { passive: true })
      el.addEventListener('touchend',     onLeave, { passive: true })

      cleanupFns.push(() => {
        el.removeEventListener('pointerenter', onEnter)
        el.removeEventListener('pointermove',  moveRipple)
        el.removeEventListener('pointerleave', onLeave)
        el.removeEventListener('touchstart',   onEnter)
        el.removeEventListener('touchmove',    moveRipple)
        el.removeEventListener('touchend',     onLeave)
      })
    }
  })
})

onBeforeUnmount(() => {
  tweens.forEach(t => t?.kill?.())
  tweens = []
  cleanupFns.forEach(fn => fn())
  cleanupFns = []
})
</script>

<template>
  <section class="relative isolate w-screen h-screen overflow-hidden bg-black text-white">
    <!-- Décor cosmos (CSS pur, pas d’assets) -->
    <div class="pointer-events-none absolute inset-0 z-0">
      <!-- étoiles fines -->
      <div class="absolute inset-0 opacity-25" :style="{
        backgroundImage: `
          radial-gradient(1px 1px at 20% 30%, rgba(255,255,255,.9) 50%, transparent 51%),
          radial-gradient(1px 1px at 60% 70%, rgba(255,255,255,.85) 50%, transparent 51%),
          radial-gradient(1px 1px at 80% 20%, rgba(255,255,255,.75) 50%, transparent 51%),
          radial-gradient(1px 1px at 30% 80%, rgba(255,255,255,.8) 50%, transparent 51%),
          radial-gradient(1px 1px at 50% 50%, rgba(255,255,255,.7) 50%, transparent 51%)
        `,
        backgroundRepeat: 'repeat'
      }"></div>

      <!-- halos doux -->
      <div class="absolute -top-28 -left-28 w-[60vmin] h-[60vmin] rounded-full blur-3xl
                  bg-gradient-to-br from-pink-500/30 to-purple-600/20 animate-[gradientMove_14s_ease-in-out_infinite]"></div>
      <div class="absolute -bottom-24 -right-24 w-[55vmin] h-[55vmin] rounded-full blur-3xl
                  bg-gradient-to-tr from-indigo-500/25 to-cyan-400/15 animate-[gradientMove_18s_ease-in-out_infinite]"></div>

      <!-- anneau orbital -->
      <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
                  w-[72vmin] h-[72vmin] max-w-[92vw] max-h-[92vw] rounded-full opacity-55"
           style="
             background:
               radial-gradient(closest-side, transparent 56%, rgba(255,255,255,.28) 56.5% 58%, transparent 58.5%),
               conic-gradient(from 0deg, rgba(236,72,153,.30), rgba(168,85,247,.25), rgba(56,189,248,.25), rgba(236,72,153,.30));
             mask: radial-gradient(circle at center, black 60%, transparent 61%);
             animation: spin 36s linear infinite;
           "></div>

      <!-- vignette centrale -->
      <div class="absolute inset-0"
           style="background: radial-gradient(60% 40% at 50% 55%, transparent 0%, rgba(0,0,0,.35) 70%)"></div>
    </div>

    <!-- Contenu -->
    <div class="relative z-10 h-full flex flex-col items-center justify-center px-5">
      <h1 ref="heading" class="text-3xl sm:text-5xl font-extrabold tracking-tight mb-8 sm:mb-12 text-center">
        <span class="bg-clip-text text-transparent bg-gradient-to-r from-pink-400 via-fuchsia-400 to-purple-400">
          Nos univers
        </span>
      </h1>

      <div ref="grid" class="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-8 max-w-4xl w-full">
        <RouterLink
          v-for="u in univers" :key="u.to" :to="u.to"
          class="js-card group relative block rounded-2xl p-[1.2px] bg-gradient-to-br"
          :class="u.gradient"
          aria-label="Découvrir"
          v-tilt
        >
          <!-- Carte verre poli -->
          <div class="relative rounded-2xl h-full bg-white/6 backdrop-blur-md ring-1 ring-white/10 p-5 sm:p-6 overflow-hidden transition
                      group-hover:bg-white/8 will-change-transform js-content">
            <!-- Glow global (animé au hover) -->
            <div class="js-glow pointer-events-none absolute -inset-16 opacity-0 transition blur-3xl"
                 :class="`bg-gradient-to-br ${u.gradient}`"></div>

            <!-- Watermark Logo (masqué) -->
            <div v-if="u.logo"
                 class="js-watermark pointer-events-none absolute inset-0 opacity-20 mix-blend-screen"
                 :style="{
                   WebkitMaskImage: `url(${u.logo})`,
                   maskImage: `url(${u.logo})`,
                   WebkitMaskRepeat: 'no-repeat',
                   maskRepeat: 'no-repeat',
                   WebkitMaskPosition: 'center',
                   maskPosition: 'center',
                   WebkitMaskSize: '62%',
                   maskSize: '62%',
                   background: 'linear-gradient(135deg, rgba(255,255,255,.65), rgba(255,255,255,.15))'
                 }"></div>

            <!-- Anneau interne animé -->
            <div class="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full opacity-70"
                 :style="{
                   background: `
                     radial-gradient(closest-side, transparent 52%, rgba(255,255,255,.22) 52.4% 54%, transparent 54.4%),
                     conic-gradient(from 0deg, rgba(255,255,255,.08), rgba(255,255,255,.02), rgba(255,255,255,.08))
                   `,
                   mask: 'radial-gradient(circle at center, black 56%, transparent 57%)',
                   animation: 'spin 28s linear infinite'
                 }"></div>

            <!-- Badge Logo en haut-droit -->
            <div v-if="u.logo"
                 class="absolute right-3 top-3 rounded-xl bg-white/10 ring-1 ring-white/20 p-2 backdrop-blur-sm">
              <img :src="u.logo" :alt="`${u.title} logo`" class="w-7 h-7 object-contain opacity-90" />
            </div>

            <!-- Titre + icône -->
            <div class="relative z-10 flex items-start gap-4">
              <div :class="['shrink-0 grid place-items-center rounded-xl p-3 text-white bg-gradient-to-br', u.gradient]">
                <i :class="[u.icon, 'text-lg']"></i>
              </div>
              <div class="min-w-0">
                <h2 class="text-xl sm:text-2xl font-semibold leading-tight group-hover:translate-x-0.5 transition">
                  {{ u.title }}
                </h2>
                <p class="mt-1 text-sm text-white/75">
                  {{ u.desc }}
                </p>
              </div>
            </div>

            <!-- Ripple (suiveur) -->
            <div class="js-ripple pointer-events-none absolute w-32 h-32 rounded-full bg-white/10 blur-2xl"></div>

            <!-- CTA fantôme -->
            <div class="relative z-10 mt-5">
              <span class="inline-flex items-center gap-2 text-sm text-white/90 group-hover:text-white transition">
                Entrer
                <i class="fa-solid fa-arrow-right-long group-hover:translate-x-0.5 transition"></i>
              </span>
            </div>
          </div>
        </RouterLink>
      </div>

      <!-- Safelist dégradés -->
      <div class="hidden">
        <div class="from-pink-500 to-purple-600 from-indigo-500 to-cyan-500"></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
@keyframes gradientMove {
  0% { transform: translate3d(0,0,0) }
  50% { transform: translate3d(6px,-6px,0) }
  100% { transform: translate3d(0,0,0) }
}
@keyframes spin { to { transform: rotate(360deg) } }

/* petites opacités custom */
.bg-white\/6  { background-color: rgba(255,255,255, .06) }
.bg-white\/8  { background-color: rgba(255,255,255, .08) }
</style>

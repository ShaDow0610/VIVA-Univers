<script setup>
import { onMounted, onBeforeUnmount, ref, computed, nextTick } from 'vue'
import { gsap } from '../plugins/gsap'
import CardService from '../components/CardService.vue'

const services = [
  { title:"Stratégie Marketing", ShortDesc:"Construisez une stratégie digitale sur mesure.", icon:"fa-solid fa-lightbulb", color:"from-pink-500 to-purple-600",
    FullDesc:"Nous vous accompagnons..." },
  { title:"Publicité Digitale", ShortDesc:"Boostez vos conversions grâce à des annonces ciblées.", icon:"fa-solid fa-bullhorn", color:"from-blue-500 to-indigo-600",
    FullDesc:"Création et gestion..." },
  { title:"Gestion de Réseaux Sociaux", ShortDesc:"Créez et animez vos pages professionnelles.", icon:"fa-brands fa-facebook", color:"from-green-400 to-teal-500",
    FullDesc:"Création, optimisation..." },
  { title:"Vidéographie", ShortDesc:"Des vidéos professionnelles pour vos pubs et contenus.", icon:"fa-solid fa-video", color:"from-red-500 to-orange-500",
    FullDesc:"Spots publicitaires..." },
  { title:"Photographie", ShortDesc:"Des photos professionnelles, adaptées à vos besoins.", icon:"fa-solid fa-camera", color:"from-purple-500 to-pink-500",
    FullDesc:"Shooting produits..." },
  { title:"Design Graphique", ShortDesc:"Création visuelle impactante pour vos projets.", icon:"fa-solid fa-pen-nib", color:"from-yellow-400 to-red-500",
    FullDesc:"Logos, flyers..." },
  { title:"Sites Vitrines", ShortDesc:"Présentez votre activité avec élégance.", icon:"fa-solid fa-globe", color:"from-indigo-500 to-purple-700",
    FullDesc:"Sites modernes..." },
  { title:"Applications Web & Mobile", ShortDesc:"Des solutions digitales sur mesure.", icon:"fa-solid fa-mobile-screen", color:"from-cyan-500 to-blue-600",
    FullDesc:"Apps web & mobiles..." }
]

// ——— Mobile-first sans scroll : carrousel paginé (2 cartes/page) ———
const chunk = (arr, n) => arr.reduce((acc, _, i) =>
  (i % n ? acc : acc.concat([arr.slice(i, i + n)])), [])

const isMobile = ref(false)
const reduceMotion = ref(false)
const pages = computed(() => chunk(services, 2))
const current = ref(0)

const root = ref(null)
const heading = ref(null)
const sub = ref(null)
const track = ref(null)
const pageEls = ref([]) // éléments .js-page
let downX = 0, downY = 0, hasPointer = false
let resizeHandler

function clamp(v, min, max){ return Math.max(min, Math.min(max, v)) }

function go(to, dir = 1) {
  const from = current.value
  to = clamp(to, 0, pages.value.length - 1)
  if (to === from || !track.value) return
  current.value = to

  const oldEl = pageEls.value[from]
  const newEl = pageEls.value[to]
  if (!oldEl || !newEl) return

  // slide + légère parallaxe sur halos
  const dist = dir > 0 ? -40 : 40
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
  tl.set(newEl, { xPercent: dir > 0 ? 100 : -100, opacity: 0 })
    .to(oldEl, { xPercent: dir > 0 ? -30 : 30, opacity: 0, duration: reduceMotion.value ? 0 : .35 }, 0)
    .to(newEl, { xPercent: 0, opacity: 1, duration: reduceMotion.value ? 0 : .45 }, 0)
    // halos subtils si présents
    .to('.js-halo-left',  { x: `+=${dist}`, duration: .45 }, 0)
    .to('.js-halo-right', { x: `-=${dist}`, duration: .45 }, 0)
}

function next(){ go(current.value + 1, +1) }
function prev(){ go(current.value - 1, -1) }

function onPointerDown(e){
  const t = e.touches?.[0] || e
  downX = t.clientX; downY = t.clientY; hasPointer = true
}
function onPointerUp(e){
  if (!hasPointer) return
  const t = e.changedTouches?.[0] || e
  const dx = t.clientX - downX
  const dy = t.clientY - downY
  hasPointer = false
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
    dx < 0 ? next() : prev()
  }
}

onMounted(async () => {
  isMobile.value = matchMedia('(max-width: 640px)').matches
  reduceMotion.value = matchMedia('(prefers-reduced-motion: reduce)').matches

  // Entrée du header
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
  if (heading.value) tl.from(heading.value, { y: 28, opacity: 0, filter: reduceMotion.value ? 'none' : 'blur(6px)', duration: .55 })
  if (sub.value)     tl.from(sub.value,     { y: 16, opacity: 0, duration: .4 }, '-=.28')

  await nextTick()
  // Référence des pages
  pageEls.value = Array.from(track.value?.querySelectorAll('.js-page') || [])
  // État initial : seule la page courante visible
  pageEls.value.forEach((el, i) => gsap.set(el, { xPercent: i === current.value ? 0 : 100*(i-current.value), opacity: i === current.value ? 1 : 0 }))

  // Listeners swipe
  const el = track.value
  el?.addEventListener('pointerdown', onPointerDown, { passive: true })
  el?.addEventListener('pointerup',   onPointerUp,   { passive: true })
  el?.addEventListener('touchstart',  onPointerDown, { passive: true })
  el?.addEventListener('touchend',    onPointerUp,   { passive: true })

  // Recalage au resize/orientation
  resizeHandler = () => {
    pageEls.value.forEach((el, i) => gsap.set(el, { xPercent: 100*(i-current.value), opacity: i === current.value ? 1 : 0 }))
  }
  addEventListener('resize', resizeHandler, { passive: true })
  addEventListener('orientationchange', resizeHandler, { passive: true })
})

onBeforeUnmount(() => {
  const el = track.value
  el?.removeEventListener('pointerdown', onPointerDown)
  el?.removeEventListener('pointerup',   onPointerUp)
  el?.removeEventListener('touchstart',  onPointerDown)
  el?.removeEventListener('touchend',    onPointerUp)
  resizeHandler && removeEventListener('resize', resizeHandler)
  resizeHandler && removeEventListener('orientationchange', resizeHandler)
})
</script>

<template>
  <section ref="root" class="relative isolate w-screen h-screen overflow-hidden bg-black text-white px-5 pt-12 pb-[calc(env(safe-area-inset-bottom,0)+5.5rem)]">
    <!-- décor cosmos pur CSS (aucun asset) -->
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

      <!-- halos mouvants -->
      <div class="js-halo-left absolute -top-28 -left-28 w-[60vmin] h-[60vmin] rounded-full blur-3xl
                  bg-gradient-to-br from-pink-500/30 to-purple-600/20 animate-[gradientMove_14s_ease-in-out_infinite]"></div>
      <div class="js-halo-right absolute -bottom-24 -right-24 w-[55vmin] h-[55vmin] rounded-full blur-3xl
                  bg-gradient-to-tr from-indigo-500/25 to-cyan-400/15 animate-[gradientMove_18s_ease-in-out_infinite]"></div>

      <!-- anneau fluide -->
      <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
                  w-[70vmin] h-[70vmin] max-w-[92vw] max-h-[92vw] rounded-full opacity-60"
           style="
             background:
               radial-gradient(closest-side, transparent 56%, rgba(255,255,255,.28) 56.5% 58%, transparent 58.5%),
               conic-gradient(from 0deg, rgba(236,72,153,.30), rgba(168,85,247,.25), rgba(56,189,248,.25), rgba(236,72,153,.30));
             mask: radial-gradient(circle at center, black 60%, transparent 61%);
             animation: spin 36s linear infinite;
           "></div>
    </div>

    <!-- header compact -->
    <header class="relative z-10 text-center space-y-2 mb-5">
      <h1 ref="heading" class="text-3xl font-extrabold tracking-tight leading-tight">
        <span class="bg-clip-text text-transparent bg-gradient-to-r from-pink-400 via-fuchsia-400 to-purple-400">
          Univers Marketingz
        </span>
      </h1>
      <p ref="sub" class="text-[14px] text-white/80 max-w-[42ch] mx-auto">
        Explorez nos <strong>solutions</strong> pour donner vie à votre marque.
      </p>
    </header>

    <!-- carrousel sans scroll (2 cartes / page) -->
    <div class="relative z-10 h-[calc(100vh-9.5rem)]"> <!-- espace restant sous header & au-dessus de la nav -->
      <div
        ref="track"
        class="absolute inset-0 overflow-hidden"
        aria-roledescription="carousel"
      >
        <div class="relative w-full h-full">
          <!-- Pages -->
          <div
            v-for="(pg, i) in pages"
            :key="i"
            class="js-page absolute inset-0 grid grid-rows-2 gap-4 h-85"
          >
            <CardService
              v-for="srv in pg"
              :key="srv.title"
              :service="srv"
              :color="srv.color"
            />
          </div>
        </div>
      </div>

      <!-- contrôles -->
      <div class="absolute left-1/2 -translate-x-1/2 bottom-25 flex items-center gap-4">
        <button
          class="rounded-full w-10 h-10 grid place-items-center bg-white/10 ring-1 ring-white/15 backdrop-blur
                 active:scale-95 transition"
          aria-label="Page précédente"
          @click="prev"
        >
          <i class="fa-solid fa-chevron-left"></i>
        </button>
        <div class="flex items-center gap-2">
          <span
            v-for="(_, i) in pages.length"
            :key="i"
            class="h-2 rounded-full transition-all"
            :class="i === current ? 'w-6 bg-white' : 'w-2 bg-white/40'"
          />
        </div>
        <button
          class="rounded-full w-10 h-10 grid place-items-center bg-white/10 ring-1 ring-white/15 backdrop-blur
                 active:scale-95 transition"
          aria-label="Page suivante"
          @click="next"
        >
          <i class="fa-solid fa-chevron-right"></i>
        </button>
      </div>
    </div>

    <!-- Safelist Tailwind pour dégradés dynamiques -->
    <div class="hidden">
      <div class="from-pink-500 to-purple-600 from-blue-500 to-indigo-600 from-green-400 to-teal-500
                  from-red-500 to-orange-500 from-purple-500 to-pink-500 from-yellow-400 to-red-500
                  from-indigo-500 to-purple-700 from-cyan-500 to-blue-600"></div>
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
</style>

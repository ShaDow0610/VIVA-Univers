<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { gsap } from '../plugins/gsap'

// =====================
// Données — exemple (remplace par tes URLs cloud)
// =====================
const projects = [
  {
    id: 1,
    title: 'Campagne Mode — Sunrise',
    client: { name: 'Maison Couture', link: 'https://instagram.com/maison_couture' },
    brand: 'Maison Couture',
    date: 'Mars 2024',
    location: 'Douala',
    context: 'Editorial outdoor à la lumière dorée.',
    participants: [
      { name: 'Aïcha', role: 'Modèle', link: 'https://instagram.com/aicha' },
      { name: 'Kofi', role: 'Photographe', link: 'https://instagram.com/kofi' },
      { name: 'Lina', role: 'MUA', link: 'https://instagram.com/lina' }
    ],
    cover: 'https://res.cloudinary.com/demo/image/upload/fashion1.jpg',
    gallery: [
      'https://res.cloudinary.com/demo/image/upload/fashion1.jpg',
      'https://res.cloudinary.com/demo/image/upload/fashion2.jpg',
      'https://res.cloudinary.com/demo/image/upload/fashion3.jpg'
    ]
  },
  // 👉 Duplique jusqu’à 30+ projets (liens cloud)
  // ...
]

// =====================
// Mise en page & pagination
// =====================
const cols = ref(2)      // mobile
const rows = ref(3)      // mobile
const perPage = computed(() => cols.value * rows.value)
const pageCount = computed(() => Math.ceil(projects.length / perPage.value))

const pages = computed(() => {
  const out = []
  for (let i = 0; i < pageCount.value; i++) {
    out.push(projects.slice(i * perPage.value, (i + 1) * perPage.value))
  }
  return out
})

const current = ref(0) // page active

// =====================
// Refs & états
// =====================
const track = ref(null)
const heading = ref(null)
const sub = ref(null)
const reduceMotion = ref(false)

// Modale & viewer
const showModal = ref(false)
const modalProject = ref(null)
const imageIndex = ref(0)
const viewer = ref(null) // conteneur plein écran
const isFullscreen = ref(false)

// Gestes
let downX = 0, downY = 0, dragging = false
const SWIPE_PX = 40

// =====================
// Utils
// =====================
function clamp(v, min, max){ return Math.max(min, Math.min(max, v)) }
function chunkPreload(pageIdx) {
  // Précharge covers de la page suivante pour fluidité
  const next = pageIdx + 1
  if (next < pageCount.value) {
    pages.value[next].forEach(p => { const img = new Image(); img.src = p.cover })
  }
}
function preload(src) {
  const img = new Image()
  img.src = src
}

// =====================
// Carrousel pages
// =====================
function setPagesPositions() {
  // positionne toutes les pages en xPercent relatif à current
  const els = track.value?.querySelectorAll('.js-page') || []
  els.forEach((el, i) => {
    gsap.set(el, { xPercent: (i - current.value) * 100, opacity: i === current.value ? 1 : 0 })
  })
}

async function go(to, dir = 1) {
  to = clamp(to, 0, pageCount.value - 1)
  if (to === current.value || !track.value) return

  const from = current.value
  const pagesEls = track.value.querySelectorAll('.js-page')
  const oldEl = pagesEls[from]
  const newEl = pagesEls[to]
  if (!oldEl || !newEl) return

  current.value = to
  // prépare la page cible côté “hors-écran”
  gsap.set(newEl, { xPercent: dir > 0 ? 100 : -100, opacity: 0 })

  const dOut = reduceMotion.value ? 0 : .3
  const dIn  = reduceMotion.value ? 0 : .4
  const dist = dir > 0 ? -40 : 40

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
  tl.to(oldEl, { xPercent: dir > 0 ? -100 : 100, opacity: 0, duration: dOut }, 0)
    .to(newEl, { xPercent: 0, opacity: 1, duration: dIn }, 0)
    .to('.js-halo-left',  { x: `+=${dist}`, duration: dIn }, 0)
    .to('.js-halo-right', { x: `-=${dist}`, duration: dIn }, 0)

  chunkPreload(to)
}
function nextPage(){ go(current.value + 1, +1) }
function prevPage(){ go(current.value - 1, -1) }

function onPointerDown(e){ const t = e.touches?.[0] || e; downX = t.clientX; downY = t.clientY; dragging = true }
function onPointerUp(e){
  if (!dragging) return
  dragging = false
  const t = e.changedTouches?.[0] || e
  const dx = t.clientX - downX
  const dy = t.clientY - downY
  if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
    dx < 0 ? nextPage() : prevPage()
  }
}

// =====================
// Cartes (open modal)
// =====================
function openProject(p) {
  modalProject.value = p
  imageIndex.value = 0
  // Précharge image suivante
  if (p.gallery[1]) preload(p.gallery[1])
  showModal.value = true
}
function closeModal() {
  showModal.value = false
  if (document.fullscreenElement) document.exitFullscreen?.()
}

function nextImage() {
  const n = modalProject.value?.gallery.length || 0
  if (!n) return
  imageIndex.value = (imageIndex.value + 1) % n
  const preloadIdx = (imageIndex.value + 1) % n
  preload(modalProject.value.gallery[preloadIdx])
}
function prevImage() {
  const n = modalProject.value?.gallery.length || 0
  if (!n) return
  imageIndex.value = (imageIndex.value - 1 + n) % n
}

// plein écran viewer
async function toggleFullscreen() {
  if (!viewer.value) return
  if (!document.fullscreenElement) {
    await viewer.value.requestFullscreen?.().catch(()=>{})
    isFullscreen.value = !!document.fullscreenElement
  } else {
    await document.exitFullscreen?.()
    isFullscreen.value = false
  }
}
function onFsChange(){ isFullscreen.value = !!document.fullscreenElement }

// =====================
// Mount
// =====================
let onResize
onMounted(async () => {
  reduceMotion.value = matchMedia('(prefers-reduced-motion: reduce)').matches

  // mobile-first : 2x3 ; si >= sm, 3x3
  const mq = matchMedia('(min-width: 640px)')
  const applyLayout = () => {
    cols.value = mq.matches ? 3 : 2
    rows.value = mq.matches ? 3 : 3
    nextTick(setPagesPositions)
  }
  mq.addEventListener?.('change', applyLayout)
  applyLayout()

  await nextTick()
  setPagesPositions()
  chunkPreload(0)

  const el = track.value
  el?.addEventListener('pointerdown', onPointerDown, { passive: true })
  el?.addEventListener('pointerup',   onPointerUp,   { passive: true })
  el?.addEventListener('touchstart',  onPointerDown, { passive: true })
  el?.addEventListener('touchend',    onPointerUp,   { passive: true })

  onResize = () => setPagesPositions()
  addEventListener('resize', onResize, { passive: true })
  addEventListener('orientationchange', onResize, { passive: true })
  document.addEventListener('fullscreenchange', onFsChange)
})

onBeforeUnmount(() => {
  const el = track.value
  el?.removeEventListener('pointerdown', onPointerDown)
  el?.removeEventListener('pointerup',   onPointerUp)
  el?.removeEventListener('touchstart',  onPointerDown)
  el?.removeEventListener('touchend',    onPointerUp)
  onResize && removeEventListener('resize', onResize)
  onResize && removeEventListener('orientationchange', onResize)
  document.removeEventListener('fullscreenchange', onFsChange)
})
</script>

<template>
  <section class="relative isolate w-screen h-screen overflow-hidden bg-black text-white px-5 pt-14 pb-[calc(env(safe-area-inset-bottom,0)+5.5rem)]">

    <!-- Fond cosmos CSS (0 asset) -->
    <div class="pointer-events-none absolute inset-0 z-0">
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

      <div class="js-halo-left absolute -top-28 -left-28 w-[60vmin] h-[60vmin] rounded-full blur-3xl
                  bg-gradient-to-br from-pink-500/30 to-purple-600/20 animate-[gradientMove_14s_ease-in-out_infinite]"></div>
      <div class="js-halo-right absolute -bottom-24 -right-24 w-[55vmin] h-[55vmin] rounded-full blur-3xl
                  bg-gradient-to-tr from-indigo-500/25 to-cyan-400/15 animate-[gradientMove_18s_ease-in-out_infinite]"></div>

      <div class="absolute inset-0" style="background: radial-gradient(60% 40% at 50% 55%, transparent 0%, rgba(0,0,0,.32) 70%)"></div>
    </div>

    <!-- Header -->
    <header class="relative z-10 text-center space-y-1 mb-4">
      <h1 ref="heading" class="text-3xl font-extrabold">
        <span class="bg-clip-text text-transparent bg-gradient-to-r from-pink-400 via-fuchsia-400 to-purple-400">
          Viva Studioz
        </span>
      </h1>
      <p ref="sub" class="text-[13px] text-white/80">
        Sélection artistique — touchez une vignette pour ouvrir le projet.
      </p>
    </header>

    <!-- Pages (grille paginée sans scroll) -->
    <div
      ref="track"
      class="relative z-10 w-full h-[calc(100vh-10.5rem)] overflow-hidden rounded-2xl"
      aria-roledescription="carousel"
    >
      <div class="absolute inset-0">
        <div
          v-for="(pg, i) in pages"
          :key="i"
          class="js-page absolute inset-0 grid gap-3"
          :style="{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, 1fr)` }"
        >
          <button
            v-for="p in pg"
            :key="p.id"
            type="button"
            class="group relative rounded-2xl overflow-hidden bg-white/5 ring-1 ring-white/10 backdrop-blur-md active:scale-[.99] transition"
            @click="openProject(p)"
          >
            <!-- glow -->
            <div class="pointer-events-none absolute -inset-16 opacity-0 group-hover:opacity-60 transition blur-3xl
                        bg-gradient-to-br from-pink-500/25 via-fuchsia-500/20 to-purple-600/25"></div>

            <!-- cover cloud -->
            <img
              :src="p.cover"
              :alt="p.title"
              class="w-full h-full object-cover select-none"
              draggable="false"
              loading="lazy"
              @error="$event.target.style.opacity=0.3"
            />

            <!-- bandeau -->
            <div class="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/70 to-20%">
              <h3 class="text-[13px] font-semibold leading-tight line-clamp-1">{{ p.title }}</h3>
              <p class="text-[11px] text-white/80 line-clamp-1">{{ p.client?.name || p.brand }} — {{ p.date }}</p>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Contrôles pagination -->
    <div class="relative z-10 mt-3 flex items-center justify-center gap-3">
      <button
        class="rounded-full w-10 h-10 grid place-items-center bg-white/10 ring-1 ring-white/15 backdrop-blur
               active:scale-95 transition disabled:opacity-40"
        :disabled="current===0"
        aria-label="Page précédente"
        @click="prevPage"
      >
        <i class="fa-solid fa-chevron-left"></i>
      </button>

      <div class="flex items-center gap-3">
        <div class="w-28 h-1.5 bg-white/15 rounded-full overflow-hidden">
          <div class="h-full bg-white transition-all" :style="{ width: ((current+1)/pageCount*100)+'%' }"></div>
        </div>
        <span class="text-xs tabular-nums">{{ current+1 }} / {{ pageCount }}</span>
      </div>

      <button
        class="rounded-full w-10 h-10 grid place-items-center bg-white/10 ring-1 ring-white/15 backdrop-blur
               active:scale-95 transition disabled:opacity-40"
        :disabled="current===pageCount-1"
        aria-label="Page suivante"
        @click="nextPage"
      >
        <i class="fa-solid fa-chevron-right"></i>
      </button>
    </div>

    <!-- Modale projet (viewer + fiche) -->
    <Transition
      :css="false"
      @enter="
        (el, done) => {
          const c = el.querySelector('.js-sheet')
          gsap.set(el, { opacity: 0, backdropFilter: 'blur(0px)' })
          gsap.set(c, { y: 20, opacity: 0, scale: .98 })
          gsap.timeline({ defaults: { ease: 'power3.out' } })
             .to(el, { opacity: 1, backdropFilter: 'blur(6px)', duration: .25 }, 0)
             .to(c,  { y: 0, opacity: 1, scale: 1, duration: .35 }, 0.05)
             .eventCallback('onComplete', done)
        }"
      @leave="
        (el, done) => {
          const c = el.querySelector('.js-sheet')
          gsap.timeline({ defaults: { ease: 'power2.in' } })
             .to(c, { y: 12, opacity: 0, scale: .985, duration: .22 }, 0)
             .to(el, { opacity: 0, backdropFilter: 'blur(0px)', duration: .22 }, 0.02)
             .eventCallback('onComplete', done)
        }"
    >
      <div
        v-if="showModal"
        class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm p-0 sm:p-6"
      >
        <div class="js-sheet relative w-full h-full sm:h-auto sm:rounded-2xl overflow-hidden bg-white/5 ring-1 ring-white/10">
          <!-- Viewer (image) -->
          <div
            ref="viewer"
            class="relative w-full h-[68vh] sm:h-[70vh] bg-black/50 grid place-items-center select-none"
            @pointerdown="onPointerDown" @pointerup="onPointerUp"
            @touchstart="onPointerDown"  @touchend="onPointerUp"
          >
            <img
              :src="modalProject?.gallery?.[imageIndex]"
              :alt="`${modalProject?.title} — ${imageIndex+1}`"
              class="max-w-full max-h-full object-contain"
              draggable="false"
            />

            <!-- Boutons viewer -->
            <div class="absolute inset-x-0 top-0 p-3 flex items-center justify-between">
              <div class="pl-1">
                <h3 class="text-base font-bold leading-tight">{{ modalProject?.title }}</h3>
                <p class="text-[11px] text-white/85">
                  {{ modalProject?.client?.name || modalProject?.brand }} — {{ modalProject?.date }} • {{ modalProject?.location }}
                </p>
              </div>
              <div class="flex items-center gap-2 pr-1">
                <button
                  class="rounded-full w-10 h-10 grid place-items-center bg-white/10 ring-1 ring-white/15 backdrop-blur
                         active:scale-95 transition"
                  aria-label="Plein écran"
                  @click="toggleFullscreen"
                >
                  <i :class="isFullscreen ? 'fa-solid fa-compress' : 'fa-solid fa-expand'"></i>
                </button>
                <button
                  class="rounded-full w-10 h-10 grid place-items-center bg-white/10 ring-1 ring-white/15 backdrop-blur
                         active:scale-95 transition"
                  aria-label="Fermer"
                  @click="closeModal"
                >
                  <i class="fa-solid fa-xmark"></i>
                </button>
              </div>
            </div>

            <!-- Nav image -->
            <button
              class="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 rounded-full w-10 h-10 grid place-items-center
                     bg-white/10 ring-1 ring-white/15 backdrop-blur active:scale-95 transition"
              aria-label="Précédente"
              @click="prevImage"
            >
              <i class="fa-solid fa-chevron-left"></i>
            </button>
            <button
              class="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 rounded-full w-10 h-10 grid place-items-center
                     bg-white/10 ring-1 ring-white/15 backdrop-blur active:scale-95 transition"
              aria-label="Suivante"
              @click="nextImage"
            >
              <i class="fa-solid fa-chevron-right"></i>
            </button>

            <!-- Indicateurs -->
            <div class="absolute bottom-2 inset-x-0 flex items-center justify-center gap-1">
              <span
                v-for="(_, i) in (modalProject?.gallery?.length || 0)"
                :key="i"
                class="h-1.5 rounded-full transition-all"
                :class="i===imageIndex ? 'w-6 bg-white' : 'w-2 bg-white/40'"
              />
            </div>
          </div>

          <!-- Fiche projet -->
          <div class="p-4 grid grid-cols-1 gap-3 text-[13px]">
            <div class="text-white/90 leading-relaxed">
              <span class="text-white/70">Contexte :</span>
              <span class="ml-1">{{ modalProject?.context }}</span>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2 py-1 rounded-full bg-white/10 ring-1 ring-white/10">
                <i class="fa-solid fa-user-tie mr-1"></i> Client :
                <a v-if="modalProject?.client?.link" :href="modalProject.client.link" target="_blank" rel="noopener" class="underline">
                  {{ modalProject?.client?.name }}
                </a>
                <span v-else>{{ modalProject?.client?.name }}</span>
              </span>
              <span v-if="modalProject?.brand" class="px-2 py-1 rounded-full bg-white/10 ring-1 ring-white/10">
                <i class="fa-solid fa-tag mr-1"></i> Marque : {{ modalProject.brand }}
              </span>
              <span class="px-2 py-1 rounded-full bg-white/10 ring-1 ring-white/10">
                <i class="fa-solid fa-calendar mr-1"></i> {{ modalProject?.date }}
              </span>
              <span v-if="modalProject?.location" class="px-2 py-1 rounded-full bg-white/10 ring-1 ring-white/10">
                <i class="fa-solid fa-location-dot mr-1"></i> {{ modalProject.location }}
              </span>
            </div>

            <div class="space-y-1">
              <div class="text-white/70">Équipe / Participants :</div>
              <div class="flex flex-wrap gap-2">
                <a
                  v-for="(m, idx) in (modalProject?.participants || [])"
                  :key="idx"
                  :href="m.link || '#'"
                  target="_blank" rel="noopener"
                  class="px-2 py-1 rounded-full bg-white/10 ring-1 ring-white/10 hover:bg-white/15 transition"
                >
                  <span class="font-medium">{{ m.name }}</span>
                  <span class="text-white/70"> — {{ m.role }}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </section>
</template>

<style scoped>
@keyframes gradientMove {
  0%   { transform: translate3d(0,0,0) }
  50%  { transform: translate3d(6px,-6px,0) }
  100% { transform: translate3d(0,0,0) }
}
</style>

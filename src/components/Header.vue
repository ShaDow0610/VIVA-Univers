<script setup>
import { useRoute } from 'vue-router'
import { computed, onMounted, onUnmounted, onBeforeUpdate, ref, watch, nextTick } from 'vue'
import { gsap } from '../plugins/gsap'
import tilt from '../directives/tilt'
const vTilt = tilt

const links = [
  { name: 'Univers',    path: '/univers',   icon: 'fa-solid fa-globe' },
  { name: 'Marketingz', path: '/marketing', icon: 'fa-solid fa-bullhorn' },
  { name: 'Studioz',    path: '/studio',    icon: 'fa-solid fa-palette' },
  { name: 'Contact',    path: '/contact',   icon: 'fa-solid fa-envelope' },
]

const route = useRoute()
const nav = ref(null)
const list = ref(null)
const indicator = ref(null)
const items = []
let reduceMotion = false
let onResize, onOrient
let cleanups = []

const activeIndex = computed(() => {
  const idx = links.findIndex(l => route.path === l.path || route.path.startsWith(l.path + '/'))
  return idx === -1 ? 0 : idx
})

function placeIndicator(index, { immediate = false } = {}) {
  const el = items[index]
  if (!el || !indicator.value || !list.value) return
  const rItem = el.getBoundingClientRect()
  const rList = list.value.getBoundingClientRect()
  gsap.to(indicator.value, {
    x: rItem.left - rList.left,
    y: rItem.top  - rList.top,
    width: rItem.width,
    height: rItem.height,
    opacity: 1,
    duration: immediate || reduceMotion ? 0 : 0.45,
    ease: 'power3.out'
  })
}
function hover(i) { placeIndicator(i >= 0 ? i : activeIndex.value) }

function attachRipple(a) {
  const ink = a.querySelector('.js-ink')
  if (!ink) return
  gsap.set(ink, { opacity: 0, scale: 0.6, x: 0, y: 0 })
  const move = (e) => {
    const t = e.touches?.[0] || e
    const rect = a.getBoundingClientRect()
    gsap.to(ink, {
      x: (t.clientX - rect.left) - 56,
      y: (t.clientY - rect.top)  - 56,
      duration: .18, ease: 'power2.out'
    })
  }
  const enter = (e) => {
    move(e)
    gsap.to(ink, { opacity: .28, scale: 1, duration: .22, ease: 'power2.out' })
  }
  const leave = () => {
    gsap.to(ink, { opacity: 0, scale: .6, duration: .22, ease: 'power2.in' })
  }
  a.addEventListener('pointerenter', enter, { passive: true })
  a.addEventListener('pointermove',  move,  { passive: true })
  a.addEventListener('pointerleave', leave, { passive: true })
  a.addEventListener('touchstart',   enter, { passive: true })
  a.addEventListener('touchmove',    move,  { passive: true })
  a.addEventListener('touchend',     leave, { passive: true })
  cleanups.push(() => {
    a.removeEventListener('pointerenter', enter)
    a.removeEventListener('pointermove',  move)
    a.removeEventListener('pointerleave', leave)
    a.removeEventListener('touchstart',   enter)
    a.removeEventListener('touchmove',    move)
    a.removeEventListener('touchend',     leave)
  })
}

onMounted(async () => {
  reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (nav.value) gsap.from(nav.value, { y: 16, opacity: 0, duration: reduceMotion ? 0 : 0.5, ease: 'power2.out' })

  await nextTick()
  placeIndicator(activeIndex.value, { immediate: true })

  // ripple sur chaque lien
  const linksEls = Array.from(list.value?.querySelectorAll('.js-link') || [])
  if (!reduceMotion) linksEls.forEach(attachRipple)

  onResize = () => placeIndicator(activeIndex.value, { immediate: true })
  onOrient = () => placeIndicator(activeIndex.value, { immediate: true })
  addEventListener('resize', onResize, { passive: true })
  addEventListener('orientationchange', onOrient, { passive: true })
})

onBeforeUpdate(() => { items.length = 0 })
onUnmounted(() => {
  onResize && removeEventListener('resize', onResize)
  onOrient && removeEventListener('orientationchange', onOrient)
  cleanups.forEach(fn => fn()); cleanups = []
})
watch(activeIndex, async () => { await nextTick(); placeIndicator(activeIndex.value) })
</script>

<template>
  <nav
    ref="nav"
    role="navigation"
    aria-label="Navigation secondaire"
    class="fixed bottom-0 left-1/2 -translate-x-1/2
           md:left-4 md:translate-x-0 md:top-1/2 md:-translate-y-1/2 md:bottom-auto
           z-50"
  >
    <ul
      ref="list"
      role="list"
      class="relative w-[min(92vw,560px)] md:w-auto
             flex md:flex-col items-center justify-center gap-4 md:gap-6
             bg-white/10 md:bg-white/0
             px-5 py-3 md:px-4 md:py-6
             backdrop-blur-xl rounded-t-3xl md:rounded-3xl border border-white/10 shadow-2xl
             pb-[calc(env(safe-area-inset-bottom,0)+.75rem)] md:pb-6"
    >
      <!-- Indicateur comète -->
      <span
        ref="indicator"
        class="indicator absolute pointer-events-none rounded-2xl z-0 opacity-0
               bg-gradient-to-r from-pink-500/35 via-fuchsia-500/25 to-purple-600/35
               shadow-[0_0_60px_20px_rgba(168,85,247,0.25)] blur-xl transition-[opacity]"
      />

      <li
        v-for="(link, i) in links"
        :key="link.path"
        :ref="el => (items[i] = el)"
        class="relative group"
      >
        <!-- ✅ custom slot corrigé : navigate($event) (pas .prevent) -->
        <router-link :to="link.path" v-slot="{ href, navigate, isActive }" custom>
          <a
            :href="href"
            @click="navigate($event)"
            :aria-current="isActive ? 'page' : undefined"
            class="js-link relative z-10 flex flex-col md:flex-row items-center gap-2 text-white/90 hover:text-white
                   px-4 py-3 md:px-4 md:py-2 rounded-2xl transition will-change-transform outline-none
                   focus-visible:ring-2 focus-visible:ring-pink-400/70 min-w-[44px] min-h-[44px]"
            v-tilt="{ max: 8 }"
            @mouseenter="hover(i)"
            @mouseleave="hover(-1)"
          >
            <!-- halo déco (ne bloque pas) -->
            <span
              class="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-20 transition
                     bg-gradient-to-r from-pink-500 to-purple-600 blur-lg"
            ></span>

            <!-- Ripple interne -->
            <span class="js-ink pointer-events-none absolute w-28 h-28 rounded-full opacity-0
                         bg-white/10 blur-2xl -z-10"></span>

            <!-- Icône -->
            <i :class="[link.icon, 'relative z-10 text-lg md:text-2xl transition-transform group-hover:-translate-y-0.5']"></i>

            <!-- Label (desktop) -->
            <span class="hidden md:block relative z-10 text-sm font-medium tracking-wide group-hover:translate-x-1 transition-transform">
              {{ link.name }}
            </span>

            <!-- Pastille active (mobile) -->
            <span v-if="isActive" class="md:hidden absolute -bottom-2 h-1 w-6 rounded-full
                                       bg-gradient-to-r from-pink-500 to-purple-600" />
          </a>
        </router-link>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
@keyframes nebulaPulse { 0%,100%{filter:blur(16px);opacity:.9} 50%{filter:blur(22px);opacity:1} }
.indicator { animation: nebulaPulse 4s ease-in-out infinite }
</style>

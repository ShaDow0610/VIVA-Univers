<script setup>
import { useRoute } from 'vue-router'
import { computed, onMounted, onUnmounted, onBeforeUpdate, ref, watch, nextTick } from 'vue'
import { gsap } from '../plugins/gsap' // ScrollTrigger déjà enregistré côté plugin

// Liens
const links = [
  { name: 'Univers',    path: '/univers',   icon: 'fa-solid fa-globe' },
  { name: 'Marketingz', path: '/marketing', icon: 'fa-solid fa-bullhorn' },
  { name: 'Studioz',    path: '/studio',    icon: 'fa-solid fa-palette' },
  { name: 'Contact',    path: '/contact',   icon: 'fa-solid fa-envelope' },
]

const route = useRoute()
const showNav = computed(() => route.path !== '/')

// Refs DOM
const nav = ref(null)
const list = ref(null)
const indicator = ref(null)
const items = [] // <li> DOM nodes (réinitialisés via onBeforeUpdate)

const activeIndex = computed(() => {
  const idx = links.findIndex(l => route.path === l.path || route.path.startsWith(l.path + '/'))
  return idx === -1 ? 0 : idx
})

let reduceMotion = false
let onResize

function placeIndicator(index, { immediate = false } = {}) {
  const el = items[index]
  if (!el || !indicator.value || !list.value) return
  const rItem = el.getBoundingClientRect()
  const rList = list.value.getBoundingClientRect()
  const x = rItem.left - rList.left
  const y = rItem.top  - rList.top
  const w = rItem.width
  const h = rItem.height

  gsap.to(indicator.value, {
    x, y, width: w, height: h, opacity: 1,
    duration: immediate || reduceMotion ? 0 : 0.5,
    ease: 'power3.out'
  })
}

function hover(i) {
  if (i >= 0) placeIndicator(i)
  else placeIndicator(activeIndex.value)
}

onMounted(async () => {
  reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

  // Apparition de la nav
  gsap.from(nav.value, { y: 20, opacity: 0, duration: reduceMotion ? 0 : 0.6, ease: 'power2.out' })

  await nextTick()
  placeIndicator(activeIndex.value, { immediate: true })

  onResize = () => placeIndicator(activeIndex.value, { immediate: true })
  addEventListener('resize', onResize, { passive: true })
})

onBeforeUpdate(() => {
  // HMR / re-render : évite les refs dupliquées
  items.length = 0
})

onUnmounted(() => {
  onResize && removeEventListener('resize', onResize)
})

watch(activeIndex, async () => {
  await nextTick()
  placeIndicator(activeIndex.value)
})
</script>

<template>
  <nav
    v-if="showNav"
    ref="nav"
    role="navigation"
    aria-label="Navigation secondaire"
    class="fixed md:left-4 md:top-1/2 md:-translate-y-1/2 bottom-0 md:bottom-auto z-50"
  >
    <ul
      ref="list"
      role="list"
      class="relative flex md:flex-col gap-6 bg-white/10 md:bg-white/0 justify-around md:justify-start
             px-6 py-4 md:px-4 md:py-6 backdrop-blur-xl rounded-t-3xl md:rounded-3xl border border-white/10 shadow-2xl
             pb-[calc(env(safe-area-inset-bottom,0)+1rem)] md:pb-6"
    >
      <!-- Indicateur 'comète' -->
      <span
        ref="indicator"
        class="indicator absolute pointer-events-none rounded-2xl -z-10 opacity-0
               bg-gradient-to-r from-pink-500/35 via-fuchsia-500/25 to-purple-600/35
               shadow-[0_0_60px_20px_rgba(168,85,247,0.25)] blur-xl transition-[opacity]"
      />

      <li
        v-for="(link, i) in links"
        :key="link.path"
        :ref="el => (items[i] = el)"
        class="relative group"
      >
        <router-link
          :to="link.path"
          v-slot="{ href, navigate, isActive }"
          custom
        >
          <a
            :href="href"
            @click.prevent="navigate"
            :aria-current="isActive ? 'page' : undefined"
            class="relative flex flex-col md:flex-row items-center gap-2 text-white/90 hover:text-white
                   px-3 py-2 md:px-4 md:py-2 rounded-2xl transition will-change-transform outline-none
                   focus-visible:ring-2 focus-visible:ring-pink-400/70"
            v-tilt="{ max: 8 }"
            @mouseenter="hover(i)"
            @mouseleave="hover(-1)"
          >
            <!-- halo doux au hover/actif -->
            <span
              class="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-20 transition
                     bg-gradient-to-r from-pink-500 to-purple-600 blur-lg"
            ></span>

            <!-- Icône -->
            <i :class="[link.icon, 'relative z-10 text-lg md:text-2xl transition-transform group-hover:-translate-y-0.5']"></i>

            <!-- Label -->
            <span
              class="hidden md:block relative z-10 text-sm font-medium tracking-wide
                     group-hover:translate-x-1 transition-transform"
            >
              {{ link.name }}
            </span>

            <!-- Pastille d’état actif (mobile) -->
            <span
              v-if="isActive"
              class="md:hidden absolute -bottom-2 h-1 w-6 rounded-full
                     bg-gradient-to-r from-pink-500 to-purple-600"
            />
          </a>
        </router-link>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
/* pulsation du halo de l’indicateur – classe dédiée (le ref n’est pas stylable en CSS) */
@keyframes nebulaPulse {
  0%, 100% { filter: blur(16px); opacity: .9 }
  50%      { filter: blur(22px); opacity: 1 }
}
.indicator { animation: nebulaPulse 4s ease-in-out infinite }
</style>

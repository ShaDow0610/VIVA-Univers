<template>
  <div class="relative w-screen h-screen overflow-hidden">
    <CosmosBg ref="cosmos" />

    <!-- Pages -->
    <router-view v-slot="{ Component, route }">
      <Transition :css="false" mode="out-in"
        @enter="(el, done) => enter(el, done)"
        @leave="(el, done) => leave(el, done)">
        <component :is="Component" :key="route.fullPath" />
      </Transition>
    </router-view>

    <!-- Nav : on la MONTE/DEMONTE ici, pour que Transition reçoive un vrai élément -->
    <Transition :css="false" mode="out-in" @enter="navEnter" @leave="navLeave">
      <NavBar v-if="showNav" />
    </Transition>
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { gsap } from './plugins/gsap'
import NavBar from './components/Header.vue'
import CosmosBg from './components/CosmosBg.vue'

const route = useRoute()
const cosmos = ref(null)
const isMobile = ref(false)
const reduceMotion = ref(false)

// ✅ on contrôle l'affichage de la nav ICI
const showNav = computed(() => route.path !== '/')

onMounted(() => {
  isMobile.value = matchMedia('(max-width: 640px)').matches
  reduceMotion.value = matchMedia('(prefers-reduced-motion: reduce)').matches
})

const transitionName = computed(() => route.meta.transition || 'slide-left')

function vectorFromName(name) {
  return ({
    'slide-left':  { x: 120, y: 0,   r: -2 },
    'slide-right': { x: -120, y: 0,  r:  2 },
    'slide-up':    { x: 0,   y: 120, r:  0 },
    'slide-down':  { x: 0,   y: -120,r:  0 }
  })[name] || { x: 0, y: 60, r: 0 }
}

// 🛡️ helper : anime seulement un vrai élément (nodeType === 1)
function asEl(el) { return el && el.nodeType === 1 ? el : null }

function enter(el, done) {
  const node = asEl(el); if (!node) { done?.(); return }
  const v = vectorFromName(transitionName.value)
  const d = reduceMotion.value ? 0.001 : (isMobile.value ? 0.7 : 0.9)
  const blurIn = reduceMotion.value ? 0 : (isMobile.value ? 4 : 8)

  gsap.fromTo(node,
    { opacity: 0, x: v.x, y: v.y, rotateZ: v.r, scale: isMobile.value ? 0.992 : 0.985, filter: `blur(${blurIn}px)` },
    { opacity: 1, x: 0, y: 0, rotateZ: 0, scale: 1, filter: 'blur(0px)',
      duration: d, ease: 'power3.out', clearProps: 'all', onComplete: done }
  )
}

function leave(el, done) {
  const node = asEl(el); if (!node) { done?.(); return }
  const v = vectorFromName(transitionName.value)
  const d = reduceMotion.value ? 0.001 : (isMobile.value ? 0.45 : 0.6)
  const blurOut = reduceMotion.value ? 0 : (isMobile.value ? 4 : 6)

  gsap.to(node, {
    opacity: 0, x: -v.x * 0.6, y: -v.y * 0.6, rotateZ: -v.r, scale: 0.995, filter: `blur(${blurOut}px)`,
    duration: d, ease: 'power3.inOut', onComplete: done
  })
}

// Navbar
function navEnter(el, done) {
  const node = asEl(el); if (!node) { done?.(); return }
  const d = reduceMotion.value ? 0.001 : (isMobile.value ? 0.45 : 0.6)
  gsap.fromTo(node, { y: -16, opacity: 0, filter: reduceMotion.value ? 'none' : 'blur(3px)' },
    { y: 0, opacity: 1, filter: 'none', duration: d, ease: 'power2.out', onComplete: done })
}
function navLeave(el, done) {
  const node = asEl(el); if (!node) { done?.(); return }
  const d = reduceMotion.value ? 0.001 : 0.35
  gsap.to(node, { y: -10, opacity: 0, duration: d, ease: 'power2.in', onComplete: done })
}

// Warp de fond à chaque navigation (safe)
watch(() => route.fullPath, () => {
  // petite micro-raf pour s'assurer que le canvas est monté
  requestAnimationFrame(() => cosmos.value?.warp?.())
})
</script>

<style>
/* Fallback CSS si GSAP indisponible */
.v-enter-active, .v-leave-active { transition: all .6s ease }
.v-enter-from, .v-leave-to { opacity: 0; transform: translateY(20px) scale(.98); filter: blur(6px) }
@media (prefers-reduced-motion: reduce) {
  .v-enter-active, .v-leave-active { transition: none }
  .v-enter-from, .v-leave-to { filter: none; transform: none }
}
</style>

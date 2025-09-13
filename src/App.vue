<template>
  <div class="relative isolate w-screen h-screen overflow-hidden">
    <!-- Fond cosmos -->
    <CosmosBg ref="cosmos" />

    <!-- Layer FX (au-dessus des pages, sous la Nav) -->
    <div class="pointer-events-none absolute inset-0 z-40">
      <!-- Ripple depuis le dernier point de toucher/clic -->
      <div
        ref="ripple"
        class="absolute rounded-full opacity-0 mix-blend-screen"
        style="width:44px;height:44px;background:
          radial-gradient(circle at 50% 50%,
            rgba(255,255,255,.65) 0%,
            rgba(236,72,153,.45) 35%,
            rgba(168,85,247,.25) 60%,
            rgba(0,0,0,0) 70%)"
      ></div>

      <!-- Flash nébuleux plein écran -->
      <div
        ref="flash"
        class="absolute inset-0 opacity-0"
        style="background:
          radial-gradient(80% 50% at 50% 50%,
            rgba(255,255,255,.12),
            rgba(236,72,153,.10),
            rgba(168,85,247,.10),
            transparent 70%)"
      ></div>
    </div>

    <!-- Pages -->
    <router-view v-slot="{ Component, route }">
      <Transition :css="false" mode="out-in"
        @enter="(el, done) => enter(el, done)"
        @leave="(el, done) => leave(el, done)">
        <component :is="Component" :key="route.fullPath" />
      </Transition>
    </router-view>

    <!-- Nav : montée/démontée ici pour garantir un nœud réel -->
    <Transition :css="false" mode="out-in" @enter="navEnter" @leave="navLeave">
      <NavBar v-if="showNav" />
    </Transition>
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { gsap } from './plugins/gsap'
import NavBar from './components/Header.vue'
import CosmosBg from './components/CosmosBg.vue'

const route = useRoute()
const cosmos = ref(null)

const isMobile = ref(false)
const reduceMotion = ref(false)
const showNav = computed(() => route.path !== '/')

const ripple = ref(null)
const flash  = ref(null)

// Dernier point d’interaction (pour centrer le ripple)
const tapX = ref(window.innerWidth / 2)
const tapY = ref(window.innerHeight / 2)
function rememberPointer(e) {
  const t = e.touches?.[0] || e
  if (!t) return
  tapX.value = t.clientX ?? tapX.value
  tapY.value = t.clientY ?? tapY.value
}

onMounted(() => {
  isMobile.value = matchMedia('(max-width: 640px)').matches
  reduceMotion.value = matchMedia('(prefers-reduced-motion: reduce)').matches

  // Écoute globale des interactions pour positionner le ripple
  window.addEventListener('pointerdown', rememberPointer, { passive: true })
  window.addEventListener('touchstart', rememberPointer, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', rememberPointer)
  window.removeEventListener('touchstart', rememberPointer)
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

// 🛡️ anime uniquement un élément DOM
function asEl(el) { return el && el.nodeType === 1 ? el : null }

// Calcule l’échelle nécessaire pour que le ripple couvre l’écran
function rippleScaleForViewport(x, y, base = 44) {
  const w = window.innerWidth, h = window.innerHeight
  const dx = Math.max(x, w - x)
  const dy = Math.max(y, h - y)
  const radius = Math.hypot(dx, dy)
  return (radius * 2) / base
}

// —— Hooks de transition page —— //
function enter(el, done) {
  const node = asEl(el); if (!node) { done?.(); return }

  const v = vectorFromName(transitionName.value)
  const d = reduceMotion.value ? 0.001 : (isMobile.value ? 0.55 : 0.8)
  const blurIn = reduceMotion.value ? 0 : (isMobile.value ? 3 : 8)

  // Clear flash
  if (flash.value) gsap.to(flash.value, { opacity: 0, duration: .25, ease: 'power2.out' })

  gsap.fromTo(node,
    { opacity: 0, x: v.x, y: v.y, rotateZ: v.r, scale: isMobile.value ? 0.993 : 0.985, filter: `blur(${blurIn}px)` },
    { opacity: 1, x: 0, y: 0, rotateZ: 0, scale: 1, filter: 'blur(0px)',
      duration: d, ease: 'power3.out', clearProps: 'all', onComplete: done }
  )
}

function leave(el, done) {
  const node = asEl(el); if (!node) { done?.(); return }

  const v = vectorFromName(transitionName.value)
  const d = reduceMotion.value ? 0.001 : (isMobile.value ? 0.4 : 0.6)
  const blurOut = reduceMotion.value ? 0 : (isMobile.value ? 3 : 6)

  // Effets “cosmos” pendant la sortie
  if (!reduceMotion.value) {
    // Ripple depuis le point de toucher/clic
    if (ripple.value) {
      const r = ripple.value
      const scaleTo = rippleScaleForViewport(tapX.value, tapY.value)
      gsap.set(r, {
        left: `${tapX.value}px`, top: `${tapY.value}px`,
        xPercent: -50, yPercent: -50, scale: 0.65, opacity: 0
      })
      gsap.timeline()
        .to(r, { opacity: .9, duration: .12, ease: 'power1.out' })
        .to(r, { scale: scaleTo, opacity: 0, duration: .45, ease: 'power2.inOut' }, 0)
    }
    // Flash nébuleux très léger
    if (flash.value) {
      gsap.fromTo(flash.value, { opacity: 0 }, { opacity: .18, duration: .25, yoyo: true, repeat: 1, ease: 'sine.inOut' })
    }
  }

  gsap.to(node, {
    opacity: 0, x: -v.x * 0.6, y: -v.y * 0.6, rotateZ: -v.r, scale: 0.995, filter: `blur(${blurOut}px)`,
    duration: d, ease: 'power3.inOut', onComplete: done
  })
}

// —— NavBar —— //
function navEnter(el, done) {
  const node = asEl(el); if (!node) { done?.(); return }
  const d = reduceMotion.value ? 0.001 : (isMobile.value ? 0.35 : 0.5)
  gsap.fromTo(node, { y: -14, opacity: 0, filter: reduceMotion.value ? 'none' : 'blur(2px)' },
    { y: 0, opacity: 1, filter: 'none', duration: d, ease: 'power2.out', onComplete: done })
}
function navLeave(el, done) {
  const node = asEl(el); if (!node) { done?.(); return }
  const d = reduceMotion.value ? 0.001 : 0.3
  gsap.to(node, { y: -10, opacity: 0, duration: d, ease: 'power2.in', onComplete: done })
}

// Warp de fond à chaque navigation (safe)
watch(() => route.fullPath, () => {
  requestAnimationFrame(() => cosmos.value?.warp?.())
})
</script>

<style>
/* Fallback si GSAP indisponible */
.v-enter-active, .v-leave-active { transition: all .6s ease }
.v-enter-from, .v-leave-to { opacity: 0; transform: translateY(20px) scale(.98); filter: blur(6px) }

@media (prefers-reduced-motion: reduce) {
  .v-enter-active, .v-leave-active { transition: none }
  .v-enter-from, .v-leave-to { filter: none; transform: none }
}
</style>

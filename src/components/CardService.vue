<script setup>
import { ref, computed, watch, nextTick, onUnmounted } from 'vue'
import { gsap } from '../plugins/gsap'

const props = defineProps({
  service: { type: Object, required: true }, // { title, ShortDesc, FullDesc, icon, color: "from-... to-..." }
})

// État modal
const showModal = ref(false)

// Accessibilité / focus
const triggerEl = ref(null)
const closeBtn = ref(null)
const overlayEl = ref(null)
const dialogEl = ref(null)

const reduceMotion = ref(false)
reduceMotion.value = matchMedia('(prefers-reduced-motion: reduce)').matches

// Classes utilitaires (évite concat en template)
const borderGradient = computed(() => ['bg-gradient-to-br', props.service?.color || 'from-pink-500 to-purple-600'])
const badgeGradient  = computed(() => ['bg-gradient-to-br', props.service?.color || 'from-pink-500 to-purple-600'])

// Ouverture / Fermeture
function openModal(e) {
  triggerEl.value = e?.currentTarget || null
  showModal.value = true
}
function closeModal() {
  showModal.value = false
}

// Animations entrée/sortie modal (GSAP)
function modalEnter(el, done) {
  const overlay = overlayEl.value
  const dialog  = dialogEl.value
  if (!overlay || !dialog) return done()

  const d1 = reduceMotion.value ? 0.001 : 0.25
  const d2 = reduceMotion.value ? 0.001 : 0.35

  gsap.set(dialog, { y: 20, scale: 0.96, opacity: 0 })
  gsap.timeline({ onComplete: done })
    .to(overlay, { opacity: 1, duration: d1, ease: 'power2.out' }, 0)
    .to(dialog,  { y: 0, scale: 1, opacity: 1, duration: d2, ease: 'power3.out' }, 0)

  // Focus dans la modale
  nextTick(() => closeBtn.value?.focus?.())
}
function modalLeave(el, done) {
  const overlay = overlayEl.value
  const dialog  = dialogEl.value
  const d1 = reduceMotion.value ? 0.001 : 0.2
  const d2 = reduceMotion.value ? 0.001 : 0.25

  gsap.timeline({ onComplete: done })
    .to(dialog,  { y: 10, scale: 0.985, opacity: 0, duration: d2, ease: 'power2.in' }, 0)
    .to(overlay, { opacity: 0, duration: d1, ease: 'power2.in' }, 0)
}

// Gestion clavier (Esc + focus trap)
let keyHandler
watch(showModal, (open) => {
  if (open) {
    keyHandler = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeModal() }
      if (e.key === 'Tab') trapFocus(e)
    }
    window.addEventListener('keydown', keyHandler)
  } else {
    window.removeEventListener('keydown', keyHandler)
    keyHandler = null
    // Retour focus
    triggerEl.value?.focus?.()
  }
})
onUnmounted(() => { keyHandler && window.removeEventListener('keydown', keyHandler) })

function trapFocus(e) {
  const root = dialogEl.value
  if (!root) return
  const focusables = root.querySelectorAll('a,button,textarea,input,select,[tabindex]:not([tabindex="-1"])')
  if (!focusables.length) return
  const first = focusables[0], last = focusables[focusables.length - 1]
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
}
</script>

<template>
  <article class="group relative">
    <!-- Bordure dégradée -->
    <div :class="['rounded-2xl p-[1.5px]', borderGradient, 'shadow-[0_0_40px_rgba(168,85,247,.15)]']">
      <!-- Carte verre poli -->
      <button
        type="button"
        class="w-full rounded-2xl bg-white/5 backdrop-blur-md ring-1 ring-white/10 p-5 sm:p-6 text-left
               text-white transition will-change-transform hover:scale-[1.02] active:scale-[.995] focus-visible:outline-none
               focus-visible:ring-2 focus-visible:ring-pink-400/70"
        @click="openModal"
        ref="triggerEl"
        v-tilt
      >
        <div class="flex items-start gap-4">
          <!-- Badge gradient -->
          <div :class="['shrink-0 grid place-items-center rounded-xl p-3 text-white', badgeGradient]">
            <i :class="[service.icon, 'text-lg']"></i>
          </div>

          <div class="min-w-0">
            <h3 class="text-base sm:text-lg font-semibold leading-tight">
              {{ service.title }}
            </h3>
            <p class="mt-1 text-sm text-white/75">
              {{ service.ShortDesc }}
            </p>
          </div>
        </div>
      </button>
    </div>

    <!-- MODAL -->
    <Teleport to="body">
      <Transition :css="false" @enter="modalEnter" @leave="modalLeave">
        <div v-if="showModal" class="fixed inset-0 z-[999]">
          <!-- overlay -->
          <div
            ref="overlayEl"
            data-overlay
            class="absolute inset-0 bg-black/70 opacity-0"
            @click.self="closeModal"
          ></div>

          <!-- dialog -->
          <div
            ref="dialogEl"
            data-dialog
            role="dialog"
            aria-modal="true"
            :aria-labelledby="`${service.title}-title`"
            class="relative mx-auto mt-[10vh] w-[92vw] max-w-lg rounded-2xl bg-white text-gray-900 shadow-2xl p-5 sm:p-6"
          >
            <!-- header -->
            <div class="flex items-start gap-4 mb-4">
              <div :class="['shrink-0 grid place-items-center rounded-xl p-3 text-white', badgeGradient]">
                <i :class="[service.icon, 'text-lg']"></i>
              </div>
              <h2 :id="`${service.title}-title`" class="text-xl sm:text-2xl font-bold leading-tight">
                {{ service.title }}
              </h2>

              <button
                ref="closeBtn"
                type="button"
                class="ml-auto rounded-full p-2 text-gray-500 hover:text-black focus-visible:outline-none
                       focus-visible:ring-2 focus-visible:ring-pink-400/70"
                aria-label="Fermer"
                @click="closeModal"
              >
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>

            <!-- contenu -->
            <p class="text-gray-700 leading-relaxed mb-5">
              {{ service.FullDesc }}
            </p>

            <!-- CTA -->
            <button
              type="button"
              class="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-white
                     bg-gradient-to-r from-pink-500 to-purple-600 shadow hover:brightness-110
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400/70"
              @click="closeModal"
            >
              <i class="fa-solid fa-cart-shopping"></i>
              Commander ce service
            </button>

            <!-- Décor doux (anneau conique) -->
            <div
              class="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full opacity-70"
              style="
                background:
                  radial-gradient(closest-side, transparent 52%, rgba(0,0,0,.08) 52.4% 54%, transparent 54.4%),
                  conic-gradient(from 0deg, rgba(236,72,153,.12), rgba(168,85,247,.08), rgba(56,189,248,.10), rgba(236,72,153,.12));
                mask: radial-gradient(circle at center, black 56%, transparent 57%);
                animation: spin 28s linear infinite;
              "
            ></div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </article>
</template>

<style scoped>
@keyframes spin { to { transform: rotate(360deg) } }

/* Fallback CSS si GSAP indisponible */
.v-enter-active, .v-leave-active { transition: opacity .25s ease }
.v-enter-from, .v-leave-to { opacity: 0 }
</style>

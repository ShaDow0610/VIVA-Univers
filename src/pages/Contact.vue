<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { gsap } from '../plugins/gsap' // (gsap + plugins déjà enregistrés dans ton projet)
import tilt from '../directives/tilt'
const vTilt = tilt

// ------------------------------------
// State
// ------------------------------------
const reduceMotion = ref(false)
const root = ref(null)
const header = ref(null)
const cardsWrap = ref(null)
const formWrap = ref(null)
const sendBtn = ref(null)
const successSheet = ref(null)
const confettiLayer = ref(null)

const contact = reactive({
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
  budget: '',
  channels: [] // ex: ['Whatsapp','Email']
})

const touched = reactive({
  name:false, email:false, message:false
})

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const isValidEmail = computed(() => emailRe.test(contact.email))
const isRequiredOk = computed(() =>
  contact.name.trim().length >= 2 &&
  isValidEmail.value &&
  contact.message.trim().length >= 10
)
const canSend = computed(() => isRequiredOk.value)

// ------------------------------------
// Micro-interactions
// ------------------------------------
function focusGlow(el, on=true){
  if(!el) return
  gsap.to(el, {
    boxShadow: on
      ? '0 0 0 1px rgba(255,255,255,.15), 0 0 40px 6px rgba(236,72,153,.18)'
      : '0 0 0 1px rgba(255,255,255,.12), 0 0 0px 0 rgba(0,0,0,0)',
    duration:.25, ease:'power2.out'
  })
}
function onFocus(e){ focusGlow(e?.currentTarget?.closest('.js-field'), true) }
function onBlur(e){ focusGlow(e?.currentTarget?.closest('.js-field'), false) }

// Copier coordonnée
async function copy(text){
  try{
    await navigator.clipboard.writeText(text)
    // petit flash
    gsap.fromTo('.js-copied-toast',
      { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: .25, yoyo:true, repeat:1, ease:'power2.out' })
  }catch{}
}

// Confettis “étoiles”
function burstAt(el){
  const layer = confettiLayer.value
  if(!layer || !el) return
  const rect = el.getBoundingClientRect()
  const cx = rect.left + rect.width/2
  const cy = rect.top  + rect.height/2
  const { left, top } = layer.getBoundingClientRect()

  const n = 24
  for(let i=0;i<n;i++){
    const star = document.createElement('div')
    star.className = 'absolute w-1.5 h-1.5 rounded-[2px] bg-white'
    star.style.left = (cx - left) + 'px'
    star.style.top  = (cy - top)  + 'px'
    layer.appendChild(star)

    const angle = (Math.PI*2) * (i/n)
    const dist  = 60 + Math.random()*70
    const dx    = Math.cos(angle) * dist
    const dy    = Math.sin(angle) * dist
    const s     = .7 + Math.random()*1.2

    gsap.timeline({ onComplete: () => star.remove() })
      .to(star, { x: dx, y: dy, scale: s, opacity: 1, duration:.5, ease:'power3.out' }, 0)
      .to(star, { y: dy+8, opacity:0, duration:.35, ease:'power2.in' }, .45)
  }
}

// Simule envoi
const sending = ref(false)
const sentOK = ref(false)
async function submit(e){
  e?.preventDefault?.()
  touched.name = touched.email = touched.message = true
  if(!canSend.value || sending.value) return

  sending.value = true

  // anim bouton: compress → fusée → warp
  if(sendBtn.value){
    const icon = sendBtn.value.querySelector('.js-rocket')
    gsap.timeline()
      .to(sendBtn.value, { y:-2, duration:.12, ease:'power2.inOut' })
      .to(sendBtn.value, { y: 0, duration:.2,  ease:'power2.out' })
      .fromTo(icon, { rotate:-18, y:2 }, { rotate:0, y:0, duration:.25, ease:'power2.out' }, 0)
  }

  await new Promise(r=>setTimeout(r, 350)) // petit délai UX
  burstAt(sendBtn.value)

  await new Promise(r=>setTimeout(r, 450))
  sending.value = false
  sentOK.value  = true

  // Ouvre la feuille de succès
  await nextTick()
  if(successSheet.value){
    gsap.from(successSheet.value, { y: 24, opacity: 0, duration:.35, ease:'power3.out' })
  }
}
// Réinitialiser (après succès)
function resetForm(){
  sentOK.value = false
  Object.assign(contact, {
    name:'', email:'', phone:'', subject:'', message:'', budget:'', channels:[]
  })
  touched.name=touched.email=touched.message=false
}

// ------------------------------------
// Mount
// ------------------------------------
let resizeHandler
onMounted(async ()=>{
  reduceMotion.value = matchMedia('(prefers-reduced-motion: reduce)').matches

  await nextTick()
  // Entrées
  const tl = gsap.timeline({ defaults:{ ease:'power3.out' } })
  if(header.value)    tl.from(header.value,    { y:18, opacity:0, duration:.45, filter: reduceMotion.value ? 'none' : 'blur(6px)' })
  if(cardsWrap.value) tl.from(cardsWrap.value, { y:10, opacity:0, duration:.35 }, '-=.20')
  if(formWrap.value)  tl.from(formWrap.value,  { y:14, opacity:0, duration:.4  }, '-=.15')

  resizeHandler = () => {} // réservé si besoin futur
  addEventListener('resize', resizeHandler, { passive:true })
})
onBeforeUnmount(()=>{
  resizeHandler && removeEventListener('resize', resizeHandler)
})
</script>

<template>
  <section ref="root" class="relative isolate w-screen h-screen overflow-hidden bg-black text-white px-5 pt-14 pb-[calc(env(safe-area-inset-bottom,0)+5.5rem)]">
    <!-- Décor cosmos pur CSS -->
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
      }" />

      <!-- halos colorés -->
      <div class="absolute -top-28 -left-28 w-[60vmin] h-[60vmin] rounded-full blur-3xl
                  bg-gradient-to-br from-pink-500/30 to-purple-600/20 animate-[gradientMove_14s_ease-in-out_infinite]" />
      <div class="absolute -bottom-24 -right-24 w-[55vmin] h-[55vmin] rounded-full blur-3xl
                  bg-gradient-to-tr from-indigo-500/25 to-cyan-400/15 animate-[gradientMove_18s_ease-in-out_infinite]" />
      <div class="absolute inset-0" style="background: radial-gradient(60% 40% at 50% 55%, transparent 0%, rgba(0,0,0,.32) 70%)" />

      <!-- calque confettis -->
      <div ref="confettiLayer" class="pointer-events-none absolute inset-0 z-20"></div>
    </div>

    <!-- En-tête -->
    <header ref="header" class="relative z-10 text-center space-y-1 mb-6">
      <h1 class="text-3xl font-extrabold">
        <span class="bg-clip-text text-transparent bg-gradient-to-r from-pink-400 via-fuchsia-400 to-purple-400">
          Contact
        </span>
      </h1>
      <p class="text-[13px] text-white/80">
        Parle-nous de ton univers. On s’occupe du voyage.
      </p>
    </header>

    <!-- Coordonnées rapides -->
    <div ref="cardsWrap" class="relative z-10 grid grid-cols-3 gap-3 mb-5">
      <a
        href="mailto:contact@viva.studio"
        class="group rounded-2xl p-3 bg-white/5 ring-1 ring-white/10 backdrop-blur-md active:scale-[.98] transition"
        v-tilt
        aria-label="Envoyer un e-mail"
      >
        <div class="grid place-items-center gap-2">
          <i class="fa-solid fa-envelope text-xl"></i>
          <span class="text-[11px]">E-mail</span>
        </div>
      </a>
      <a
        href="https://wa.me/237600000000" target="_blank" rel="noopener"
        class="group rounded-2xl p-3 bg-white/5 ring-1 ring-white/10 backdrop-blur-md active:scale-[.98] transition"
        v-tilt
        aria-label="WhatsApp"
      >
        <div class="grid place-items-center gap-2">
          <i class="fa-brands fa-whatsapp text-xl"></i>
          <span class="text-[11px]">WhatsApp</span>
        </div>
      </a>
      <button
        type="button"
        class="group rounded-2xl p-3 bg-white/5 ring-1 ring-white/10 backdrop-blur-md active:scale-[.98] transition"
        v-tilt
        @click="copy('+237 600 00 00 00')"
        aria-label="Copier le téléphone"
      >
        <div class="grid place-items-center gap-2">
          <i class="fa-solid fa-phone text-xl"></i>
          <span class="text-[11px]">Téléphone</span>
        </div>
      </button>
    </div>

    <!-- Toast copié -->
    <div class="js-copied-toast pointer-events-none absolute left-1/2 -translate-x-1/2 top-3 z-30
                bg-white/10 ring-1 ring-white/15 backdrop-blur rounded-full px-3 py-1 text-xs opacity-0">
      Copié ✔
    </div>

    <!-- Formulaire -->
    <form ref="formWrap" class="relative z-10 grid gap-3 text-[13px]" @submit="submit" novalidate>
      <!-- Nom -->
      <div class="js-field relative rounded-xl bg-white/5 ring-1 ring-white/12 p-3">
        <label class="block text-white/70 text-[11px] mb-1">Nom complet *</label>
        <input
          v-model.trim="contact.name"
          type="text" inputmode="text" autocomplete="name"
          class="w-full bg-transparent outline-none"
          placeholder="Ex. Nana Karl"
          @focus="onFocus" @blur="(e)=>{touched.name=true; onBlur(e)}"
        />
        <p v-if="touched.name && contact.name.trim().length<2" class="mt-1 text-[11px] text-pink-300/90">
          Au moins 2 caractères.
        </p>
      </div>

      <!-- Email -->
      <div class="js-field relative rounded-xl bg-white/5 ring-1 ring-white/12 p-3">
        <label class="block text-white/70 text-[11px] mb-1">Email *</label>
        <input
          v-model.trim="contact.email"
          type="email" inputmode="email" autocomplete="email"
          class="w-full bg-transparent outline-none"
          placeholder="exemple@domaine.com"
          @focus="onFocus" @blur="(e)=>{touched.email=true; onBlur(e)}"
        />
        <p v-if="touched.email && !isValidEmail" class="mt-1 text-[11px] text-pink-300/90">
          Email invalide.
        </p>
      </div>

      <!-- Téléphone -->
      <div class="js-field relative rounded-xl bg-white/5 ring-1 ring-white/12 p-3">
        <label class="block text-white/70 text-[11px] mb-1">Téléphone</label>
        <input
          v-model.trim="contact.phone"
          type="tel" inputmode="tel" autocomplete="tel"
          class="w-full bg-transparent outline-none"
          placeholder="+237 ..."
          @focus="onFocus" @blur="onBlur"
        />
      </div>

      <!-- Sujet -->
      <div class="js-field relative rounded-xl bg-white/5 ring-1 ring-white/12 p-3">
        <label class="block text-white/70 text-[11px] mb-1">Sujet</label>
        <input
          v-model.trim="contact.subject"
          type="text" inputmode="text"
          class="w-full bg-transparent outline-none"
          placeholder="De quoi s’agit-il ?"
          @focus="onFocus" @blur="onBlur"
        />
      </div>

      <!-- Budget + canaux -->
      <div class="grid grid-cols-2 gap-3">
        <div class="js-field relative rounded-xl bg-white/5 ring-1 ring-white/12 p-3">
          <label class="block text-white/70 text-[11px] mb-1">Budget (optionnel)</label>
          <input
            v-model.trim="contact.budget"
            type="text" inputmode="numeric"
            class="w-full bg-transparent outline-none"
            placeholder="Ex. 500k XAF"
            @focus="onFocus" @blur="onBlur"
          />
        </div>
        <div class="js-field relative rounded-xl bg-white/5 ring-1 ring-white/12 p-3">
          <label class="block text-white/70 text-[11px] mb-1">Contact préféré</label>
          <div class="flex gap-2">
            <label class="inline-flex items-center gap-1">
              <input type="checkbox" value="Email" v-model="contact.channels" class="accent-pink-500">
              <span>Email</span>
            </label>
            <label class="inline-flex items-center gap-1">
              <input type="checkbox" value="Whatsapp" v-model="contact.channels" class="accent-pink-500">
              <span>WA</span>
            </label>
          </div>
        </div>
      </div>

      <!-- Message -->
      <div class="js-field relative rounded-xl bg-white/5 ring-1 ring-white/12 p-3">
        <label class="block text-white/70 text-[11px] mb-1">Message *</label>
        <textarea
          v-model.trim="contact.message"
          rows="4"
          class="w-full bg-transparent outline-none resize-none"
          placeholder="Présente ton projet, les objectifs, délais, références..."
          @focus="onFocus" @blur="(e)=>{touched.message=true; onBlur(e)}"
        />
        <p v-if="touched.message && contact.message.trim().length<10" class="mt-1 text-[11px] text-pink-300/90">
          Dis-nous au moins 10 caractères.
        </p>
      </div>

      <!-- CTA -->
      <div class="mt-2 flex items-center justify-between">
        <small class="text-white/60">* champs requis</small>

        <button
          ref="sendBtn"
          type="submit"
          class="inline-flex items-center gap-2 rounded-xl px-5 py-3 bg-white text-black font-medium
                 shadow hover:brightness-95 active:scale-[.98] transition disabled:opacity-50"
          :disabled="!canSend || sending"
        >
          <i class="js-rocket fa-solid fa-rocket"></i>
          <span v-if="!sending">Envoyer</span>
          <span v-else>Envoi…</span>
        </button>
      </div>
    </form>

    <!-- Feuille “succès” -->
    <div
      v-if="sentOK"
      ref="successSheet"
      class="fixed inset-x-0 bottom-0 z-40 bg-white/10 backdrop-blur-md ring-1 ring-white/15
             rounded-t-2xl p-5 text-center"
    >
      <div class="mb-2 text-lg font-semibold">Message envoyé 🚀</div>
      <p class="text-white/85 text-sm">
        Merci ! On revient vers toi très vite. Tu peux aussi nous écrire directement :
        <a class="underline" href="mailto:contact@viva.studio">contact@viva.studio</a>
      </p>
      <div class="mt-4 flex items-center justify-center gap-3">
        <button
          class="rounded-xl px-4 py-2 bg-white text-black font-medium active:scale-[.98] transition"
          @click="resetForm"
        >
          Nouveau message
        </button>
        <a
          href="https://wa.me/237600000000" target="_blank" rel="noopener"
          class="rounded-xl px-4 py-2 bg-white/10 ring-1 ring-white/15 hover:bg-white/15 transition"
        >
          WhatsApp
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
@keyframes gradientMove {
  0%   { transform: translate3d(0,0,0) }
  50%  { transform: translate3d(6px,-6px,0) }
  100% { transform: translate3d(0,0,0) }
}
</style>

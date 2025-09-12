<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { gsap, ScrollTrigger } from '../plugins/gsap'
import CardService from '../components/CardService.vue'

const services = [
  {
    title: "Stratégie Marketing",
    ShortDesc: "Construisez une stratégie digitale sur mesure.",
    icon: "fa-solid fa-lightbulb",
    color: "from-pink-500 to-purple-600",
    FullDesc:
      "Nous vous accompagnons dans la création de stratégies marketing adaptées à vos besoins. Analyse de votre audience, étude de marché et mise en place de plans d’action pour assurer la croissance et la visibilité de votre marque."
  },
  {
    title: "Publicité Digitale",
    ShortDesc: "Boostez vos conversions grâce à des annonces ciblées.",
    icon: "fa-solid fa-bullhorn",
    color: "from-blue-500 to-indigo-600",
    FullDesc:
      "Création et gestion de campagnes publicitaires (Google Ads, Meta, Instagram…). Optimisation des budgets et suivi des performances pour un ROI maximal."
  },
  {
    title: "Gestion de Réseaux Sociaux",
    ShortDesc: "Créez et animez vos pages professionnelles.",
    icon: "fa-brands fa-facebook",
    color: "from-green-400 to-teal-500",
    FullDesc:
      "Création, optimisation et gestion de vos comptes (Facebook, Instagram, WhatsApp Business, LinkedIn). Contenus attractifs et animation de communauté."
  },
  {
    title: "Vidéographie",
    ShortDesc: "Des vidéos professionnelles pour vos pubs et contenus.",
    icon: "fa-solid fa-video",
    color: "from-red-500 to-orange-500",
    FullDesc:
      "Spots publicitaires, vidéos promotionnelles et formats réseaux sociaux. Tournage, montage et sound design : donnez vie à vos idées."
  },
  {
    title: "Photographie",
    ShortDesc: "Des photos professionnelles, adaptées à vos besoins.",
    icon: "fa-solid fa-camera",
    color: "from-purple-500 to-pink-500",
    FullDesc:
      "Shooting produits, portraits, événements. Retouche avancée pour un rendu haut de gamme, prêt pour vos campagnes."
  },
  {
    title: "Design Graphique",
    ShortDesc: "Création visuelle impactante pour vos projets.",
    icon: "fa-solid fa-pen-nib",
    color: "from-yellow-400 to-red-500",
    FullDesc:
      "Logos, flyers, affiches, cartes de visite, bannières. Des visuels créatifs et cohérents pour votre image."
  },
  {
    title: "Sites Vitrines",
    ShortDesc: "Présentez votre activité avec élégance.",
    icon: "fa-solid fa-globe",
    color: "from-indigo-500 to-purple-700",
    FullDesc:
      "Sites modernes, responsives et optimisés. Offrez une vitrine claire et professionnelle à vos clients."
  },
  {
    title: "Applications Web & Mobile",
    ShortDesc: "Des solutions digitales sur mesure.",
    icon: "fa-solid fa-mobile-screen",
    color: "from-cyan-500 to-blue-600",
    FullDesc:
      "Apps web & mobiles adaptées à vos besoins : de l’UX/UI au déploiement, performance et fiabilité."
  }
]

// Refs
const root = ref(null)
const heading = ref(null)
const sub = ref(null)
const grid = ref(null)

let reduceMotion = false
let createdTweens = []

onMounted(() => {
  reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

  // Entrée titre + sous-titre
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
  tl.from(heading.value, { y: 36, opacity: 0, filter: reduceMotion ? 'none' : 'blur(6px)', duration: .75 })
    .from(sub.value,     { y: 18, opacity: 0, duration: .5 }, '-=.35')

  // Reveal des cartes — DOM nodes (pas de refs composant)
  const cards = grid.value.querySelectorAll('.js-reveal-card')
  cards.forEach((el, i) => {
    const tween = gsap.from(el, {
      y: 28,
      opacity: 0,
      filter: reduceMotion ? 'none' : 'blur(6px)',
      duration: .5,
      delay: i * 0.02,
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none reverse'
      }
    })
    createdTweens.push(tween)
  })
})

onBeforeUnmount(() => {
  // Nettoyage : tue les tweens et leurs ScrollTriggers
  createdTweens.forEach(t => {
    t.scrollTrigger?.kill()
    t.kill()
  })
  createdTweens = []
})
</script>

<template>
  <section ref="root" class="relative w-full min-h-screen overflow-hidden bg-black text-white px-5 py-14 sm:py-16">
    <!-- décor cosmos pur CSS -->
    <div class="pointer-events-none absolute inset-0 -z-10">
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
      <div class="absolute -top-28 -left-28 w-[60vmin] h-[60vmin] rounded-full blur-3xl bg-gradient-to-br from-pink-500/30 to-purple-600/20 animate-[gradientMove_14s_ease-in-out_infinite]"></div>
      <div class="absolute -bottom-24 -right-24 w-[55vmin] h-[55vmin] rounded-full blur-3xl bg-gradient-to-tr from-indigo-500/25 to-cyan-400/15 animate-[gradientMove_18s_ease-in-out_infinite]"></div>

      <!-- anneau fluide -->
      <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vmin] h-[70vmin] max-w-[92vw] max-h-[92vw] rounded-full opacity-60"
           style="
             background:
               radial-gradient(closest-side, transparent 56%, rgba(255,255,255,.28) 56.5% 58%, transparent 58.5%),
               conic-gradient(from 0deg, rgba(236,72,153,.30), rgba(168,85,247,.25), rgba(56,189,248,.25), rgba(236,72,153,.30));
             mask: radial-gradient(circle at center, black 60%, transparent 61%);
             animation: spin 36s linear infinite;
           "></div>

      <!-- vignette centrale douce -->
      <div class="absolute inset-0" style="background: radial-gradient(60% 40% at 50% 55%, transparent 0%, rgba(0,0,0,.35) 70%)"></div>
    </div>

    <!-- header -->
    <header class="text-center space-y-3 mb-10 sm:mb-12">
      <h1 ref="heading" class="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
        <span class="bg-clip-text text-transparent bg-gradient-to-r from-pink-400 via-fuchsia-400 to-purple-400">
          Univers Marketingz
        </span>
      </h1>
      <p ref="sub" class="text-[15px] sm:text-lg text-white/80 max-w-[46ch] sm:max-w-2xl mx-auto">
        Explorez nos <strong>solutions</strong> pour donner vie à votre marque dans le monde digital.
      </p>
    </header>

    <!-- Services -->
    <div ref="grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-6xl mx-auto">
      <CardService
        v-for="srv in services"
        :key="srv.title"
        :service="srv"
        :color="srv.color"
        class="js-reveal-card"
      />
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

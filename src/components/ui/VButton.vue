<template>
  <component
    :is="asTag"
    :to="to"
    class="inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition
           focus:outline-none focus:ring-2 focus:ring-offset-2 shadow"
    :class="classes"
    ref="btn"
    v-tilt
    @mouseenter="hoverIn"
    @mouseleave="hoverOut"
  >
    <slot />
  </component>
</template>

<script setup>
import { computed, ref } from 'vue'
import { gsap } from '../../plugins/gsap'

const props = defineProps({
  variant: { type: String, default: 'secondary' }, // primary | secondary | ghost
  to: { type: [String, Object], default: null },
  as: { type: String, default: null }
})

const asTag = computed(() => props.as ?? (props.to ? 'RouterLink' : 'button'))
const btn = ref(null)

const classes = computed(() => {
  const base = 'focus:ring-[var(--color-brand)]'
  const map = {
    primary: `bg-[var(--color-brand)] text-white hover:brightness-110`,
    secondary:`bg-zinc-900 text-white hover:bg-zinc-800`,
    ghost:    `bg-transparent text-zinc-900 hover:bg-zinc-100`
  }
  return [base, map[props.variant] || map.secondary]
})

function hoverIn(){ gsap.to(btn.value, { y: -2, boxShadow: '0 12px 30px rgba(0,0,0,.12)', duration: .25 }) }
function hoverOut(){ gsap.to(btn.value, { y: 0,  boxShadow: '0 6px 18px rgba(0,0,0,.08)',  duration: .25 }) }
</script>

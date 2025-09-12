import VanillaTilt from "vanilla-tilt";

const defaults = {
  max: 10,
  speed: 400,
  glare: true,
  "max-glare": 0.25,
  gyroscope: true,
};

export default {
  mounted(el, binding) {
    VanillaTilt.init(el, { ...defaults, ...(binding?.value || {}) });
  },
  unmounted(el) {
    el.vanillaTilt?.destroy?.();
  },
};

import { createRouter, createWebHistory } from "vue-router";

const routes = [
  {
    path: "/",
    name: "Home",
    component: () => import("../pages/Home.vue"),
    meta: { title: "Accueil — Viva", transition: "slide-right" },
  },
  {
    path: "/studio",
    name: "Studio",
    component: () => import("../pages/Studio.vue"),
    meta: { title: "Studioz — Viva", transition: "slide-down" },
  },
  {
    path: "/marketing",
    name: "Marketing",
    component: () => import("../pages/Marketing.vue"),
    meta: { title: "Marketingz — Viva", transition: "slide-up" },
  },
  {
    path: "/univers",
    name: "Univers",
    component: () => import("../pages/Univers.vue"),
    meta: { title: "Univers — Viva", transition: "slide-left" },
  },
  {
    path: "/contact",
    name: "Contact",
    component: () => import("../pages/Contact.vue"),
    meta: { title: "Contact — Viva", transition: "slide-left" },
  },
  { path: "/:pathMatch(.*)*", redirect: "/" },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.afterEach((to) => {
  if (to.meta?.title) document.title = to.meta.title;
});

export default router;

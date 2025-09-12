<script setup>
import { onMounted, ref, Transition } from 'vue';

const projects=[
    {
        id:1,
        title: "campagne mode",
        client: "maison couture",
        date: "mars 2020",
        description: "desciption",
        cover: "/logos/IMG_0777.jpeg",
        gallery:[
            "/work/2024.jpeg",
            "/work/2024_09_17_17_34_IMG_2061.jpeg",
            "/work/2024_09_23_22_55_IMG_2106.jpeg"
        ]
    },
    {
        id:2,
        title: "campagne mode",
        client: "maison couture",
        date: "mars 2020",
        description: "desciption",
        cover: "/work/2024.jpeg",
        gallery:[
            "/work/2024.jpeg",
            "/work/2024_09_17_17_34_IMG_2061.jpeg",
            "/work/2024_09_23_22_55_IMG_2106.jpeg"
        ]
    }
]

const isGrid= ref(false)
const activeProject = ref(null)
const activeImage = ref(0)
onMounted(()=>{
    setTimeout(()=>{
        isGrid.value = true 
    },6000)
})
const openProject = (project) =>{
    activeProject.value=project
    activeImage.value=0
}
const closeProject = () =>{
    activeProject.value=null
}
const nextImage = () =>{
    if (activeProject.value){
        activeImage.value=(activeImage.value+1)% activeProject.value.gallery.length
    }
}
const prevImage = () =>{
    if(activeProject.value){
        activeImage.value=(activeImage.value-1+ activeProject.value.gallery.length) % activeProject.value.gallery.length
    }
}
</script>
<template>
    <div class="relative w-full min-h-screen bg-black overflow-hidden px-6 py-16">
        <!-- fond -->
         <div class="absolute inset-0 bg-gradient-to-tr from-purple-900 via-black to-pink-900 animate gradient"></div>

         <div class="relative z-10">
            <h1 class="text-5xl md:text-7xl font-extrabold text-center bg-gradient-to-r from-purple-500 to-pink-500 bg-clip text-transparent mb-12">
                Viva Studioz
            </h1>

            <!-- zone project -->
            <div class="relative flex flex-wrap justify-center gap-8 transition-all duration-700">
                <div v-for="(project, i) in projects" :key="project.id"
                    class="w-64 h-40 rounded-xl shadow-lg overflow-hidden cursor-pointer transform transition-all duration-700"
                    :class="[
                        isGrid
                        ?'opacity-100 translate-x-0 translate-y-0 rotate-0'
                        :  `absolute opacity-0 delay-[${i*100}ms] -translate-y-10 rotate-${i%2===0?'6':'-8'}`
                    ]"
                    @click="openProject(project)"
                >
                    <img :src="project.cover" alt="w-full h-full object-cover"/>
                    <div class="absolute inset-0 bg-black bg-opacity-40 flex item-end p-4">
                        <h2 class="text-white font-bold text-lg">{{project.title}}</h2>
                    </div>
                </div>
            </div>

            <!-- projet ouvert -->
            <Transition name="fade">
                <div v-if="activeProject" class="fixed inset-0 bg-black bg-opacity-95 z-50 flex flex-col items-center justify-center p-6">
                    <!-- header -->
                     <div class="absolute top-6 left-6 text-white ">
                        <h2 class="text-3xl font-bold "> {{activeProject.title }}</h2>
                        <p class="opacity-70 ">{{ activeProject.client }} - {{ activeProject.date }} </p>
                     </div>

                     <!-- boutton fermeture -->
                    <button class="absolute top-6 right-6 text-white hover:text-pink-500 " @click="closeProject">X</button>

                    <!-- gallerie -->
                     <div class="relative w-full max-w-4xl h-[70vh] flex items-center justify-center ">
                        <img :src="activeProject.gallery[activeImage]" class="w-full h-full object-contain rounded-xl shadow-lg " alt=""/>

                        <!-- navigation -->
                         <button class="absolute left-4 text-5xl text-white opacity-70 hover:opacity-100" @click="prevImage">prev</button>
                         <button class="absolute right-4 text-5xl text-white opacity-70 hover:opacity-100" @click="prevImage">next</button>
                     </div>
                     <p class="mt-6 max-w-3xl text-center ext-gray-300 leading-relaxed">
                        {{ activeProject.description }}
                     </p>
                </div>
            </Transition>

         </div>
    </div>    
</template>
<style scoped>
@keyframes gradientMove {
    0% {background-position: 0% 50% ;}
    50% {background-position: 100% 50% ;}
    100% {background-position: 0% 50% ;}
}
.animation-gradient{
    background-size: 300% 300% ;
    animation: gradientMove 12s ease infinite;
}
.fade-enter-active, .fade-leave-active{
    transition : opacity 0.6s ease;
}
.fade-enter-from, .fade-leave-to{
    opacity:0;
}
</style>
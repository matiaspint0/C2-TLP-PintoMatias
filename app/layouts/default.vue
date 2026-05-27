<script setup lang="ts">
import { ref } from 'vue'

const route = useRoute()
const isMenuOpen = ref(false)

const isActive = (to: string) => route.path === to

const navigationItems = [
    { label: 'Inicio', to: '/' },
    { label: 'Eventos', to: '/eventos' },
    { label: 'Comentarios', to: '/comentarios' },
    { label: 'Administracion', to: '/administracion'}
]
</script>

<template>
    <div class="min-h-screen bg-linear-to-br from-black to-gray-500 text-white flex flex-col">
        <nav class="bg-blue-950 shadow-sm sticky top-0 z-50">
            <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div class="flex h-16 justify-between">
                    
                    <div :class="[isMenuOpen ? 'flex' : 'hidden', 'flex-col absolute top-16 left-0 w-full bg-blue-950 shadow-md border-t border-blue-900 sm:hidden']">
                        <div class="flex flex-col px-4 pt-2 pb-4 space-y-3 text-sm font-medium">
                            <NuxtLink v-for="item in navigationItems" :key="item.to" :to="item.to"
                                class="text-blue-300 hover:text-amber-300 transition-colors block py-2 rounded-lg px-3"
                                :class="isActive(item.to) ? 'bg-blue-900 text-white font-semibold' : ''"
                                @click="isMenuOpen = false">
                                {{ item.label }}
                            </NuxtLink>
                        </div>
                    </div>

                    <div class="flex items-center">
                        <h1 class="text-2xl font-bold text-blue-300">USM EVENTS</h1>
                    </div>
                    <div class="hidden sm:ml-6 sm:flex sm:items-center sm:space-x-4">
                        <NuxtLink v-for="item in navigationItems" :key="item.to" :to="item.to"
                            class="rounded-xl px-4 py-2 text-sm font-medium transition-colors"
                            :class="isActive(item.to)
                                    ? 'bg-blue-900 text-white font-semibold'
                                    : 'text-blue-300 hover:text-amber-300'">
                            {{ item.label }}
                        </NuxtLink>
                    </div>
                    <div class="flex items-center sm:hidden">
                        <UButton color="neutral" variant="soft" :icon="isMenuOpen ? 'i-lucide-x' : 'i-lucide-menu'" aria-label="Abrir menú" @click="isMenuOpen = !isMenuOpen" />
                    </div>
                </div>
            </div>
        </nav>
        <main class="flex-grow">
            <div class="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                <slot />
            </div>
        </main>

        <footer class="bg-gray-900 text-gray-400 py-12 mt-auto">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
            <div class="hidden lg:block">

                <img src="/img/Logo-USM.png" alt="Logo USM" class="h-50 w-50">

            </div>

            <p>Matias Pinto <br>
            INGENIERÍA EN INFORMÁTICA <br>
            TALLER LENGUAJE DE PROGRAMACIÓN</p>

        </div>
        </footer>
    </div>
</template>

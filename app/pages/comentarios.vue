<script setup lang="ts">
import { ref } from 'vue'

const { data: comentarios, refresh: refreshComentarios } = await useFetch<any[]>('/api/usuario')
const { data: eventos } = await useFetch<any[]>('/api/evento')

const nombre = ref('')
const apellido = ref('')
const comentarioTexto = ref('')
const eventoid = ref<string>('')
const loading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const submitComment = async () => {
    if (!nombre.value.trim() || !apellido.value.trim() || !comentarioTexto.value.trim()) {
        errorMessage.value = 'Todos los campos obligatorios deben estar llenos.'
        return
    }

    loading.value = true
    errorMessage.value = ''
    successMessage.value = ''

    try {
        const response = await $fetch<{ ok: boolean }>('/api/usuario', {
            method: 'POST',
            body: {
                nombre: nombre.value,
                apellido: apellido.value,
                comentario: comentarioTexto.value,
                eventoid: eventoid.value ? Number(eventoid.value) : null
            }
        })

        if (response.ok) {
            successMessage.value = '¡Comentario publicado exitosamente!'
            nombre.value = ''
            apellido.value = ''
            comentarioTexto.value = ''
            eventoid.value = ''
            await refreshComentarios()
        } else {
            errorMessage.value = 'Error al guardar el comentario.'
        }
    } catch (e) {
        errorMessage.value = 'Error de red o del servidor al enviar el comentario.'
    } finally {
        loading.value = false
    }
}
</script>

<template>
    <div class="py-12 max-w-7xl mx-auto px-4">
        <h1 class="text-3xl font-bold text-center text-white mb-12 uppercase tracking-wide">
            Comentarios y Opiniones
        </h1>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">



            <div class="bg-gray-800 rounded-3xl p-8 shadow-xl text-white h-fit">
                <h2 class="text-2xl font-semibold mb-6 border-b border-gray-700 pb-2">Dejar un Comentario</h2>

                <form @submit.prevent="submitComment" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium mb-1">Nombre *</label>
                        <input v-model="nombre" type="text" required
                            class="w-full bg-gray-700 text-white rounded-xl px-4 py-2 border border-gray-600 focus:outline-none focus:border-amber-400"
                            placeholder="Tu nombre" />
                    </div>

                    <div>
                        <label class="block text-sm font-medium mb-1">Apellido *</label>
                        <input v-model="apellido" type="text" required
                            class="w-full bg-gray-700 text-white rounded-xl px-4 py-2 border border-gray-600 focus:outline-none focus:border-amber-400"
                            placeholder="Tu apellido" />
                    </div>

                    <div>
                        <label class="block text-sm font-medium mb-1">Asociar a Evento (Opcional)</label>
                        <select v-model="eventoid"
                            class="w-full bg-gray-700 text-white rounded-xl px-4 py-2 border border-gray-600 focus:outline-none focus:border-amber-400">
                            <option value="">Ninguno</option>
                            <option v-for="evento in eventos" :key="evento.id" :value="evento.id">
                                {{ evento.titulo }}
                            </option>
                        </select>
                    </div>

                    <div>
                        <label class="block text-sm font-medium mb-1">Comentario *</label>
                        <textarea v-model="comentarioTexto" required rows="4"
                            class="w-full bg-gray-700 text-white rounded-xl px-4 py-2 border border-gray-600 focus:outline-none focus:border-amber-400"
                            placeholder="Escribe tu opinión aquí..."></textarea>
                    </div>

                    <button type="submit" :disabled="loading"
                        class="w-full bg-amber-400 text-blue-950 font-bold py-2 rounded-xl hover:bg-amber-300 transition-colors duration-200 disabled:opacity-50">
                        {{ loading ? 'Publicando...' : 'Enviar Comentario' }}
                    </button>

                    <p v-if="successMessage" class="text-emerald-400 text-sm font-semibold text-center mt-2">
                        {{ successMessage }}
                    </p>
                    <p v-if="errorMessage" class="text-red-400 text-sm font-semibold text-center mt-2">
                        {{ errorMessage }}
                    </p>
                </form>
            </div>


            
            <div class="lg:col-span-2 space-y-6">
                <h2 class="text-2xl font-semibold text-white mb-6 border-b border-gray-700 pb-2">Comentarios de la Comunidad</h2>

                <div v-if="comentarios && comentarios.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div v-for="comentario in comentarios" :key="comentario.id"
                        class="bg-gray-500 rounded-3xl p-6 shadow-md hover:shadow-lg transition-shadow text-white flex flex-col justify-between">
                        <div>
                            <div class="flex justify-between items-start">
                                <h3 class="font-bold text-lg capitalize">
                                    @{{ comentario.nombre }}_{{ comentario.apellido }}
                                </h3>
                                <span v-if="comentario.evento"
                                    class="bg-blue-900 text-amber-300 text-xs font-semibold px-2 py-1 rounded-lg uppercase">
                                    {{ comentario.evento.titulo }}
                                </span>
                            </div>
                            <p class="mt-4 text-gray-100 italic">
                                "{{ comentario.comentario }}"
                            </p>
                        </div>
                    </div>
                </div>

                <div v-else class="text-center py-12 bg-gray-800 rounded-3xl">
                    <p class="text-xl text-gray-400 font-semibold">Aún no hay comentarios. ¡Sé el primero!</p>
                </div>
            </div>
        </div>
    </div>
</template>
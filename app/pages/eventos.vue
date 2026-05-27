<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Evento } from '~/types/evento'


const { data: eventos, pending, error, refresh } = await useFetch<Evento[]>('/api/evento')


const isModalOpen = ref(false)
const selectedEvento = ref<Evento | null>(null)


const nombreInput = ref('')
const apellidoInput = ref('')
const comentarioInput = ref('')
const loadingRegister = ref(false)
const successRegister = ref('')
const errorRegister = ref('')

const isSoldOut = computed(() => {
    if (!selectedEvento.value) return false
    const inscritos = selectedEvento.value.usuarios?.length || 0
    return inscritos >= selectedEvento.value.cantidadPersonas
})

const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    return date.toLocaleDateString('es-CL', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        timeZone: 'UTC'
    })
}

const formatTime = (timeStr: string) => {
    if (!timeStr) return ''
    const date = new Date(timeStr)
    return date.toLocaleTimeString('es-CL', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC'
    })
}

const getEventDateTime = (e: Evento) => {
    const d = new Date(e.fecha)
    const t = new Date(e.hora)
    
    const year = isNaN(d.getTime()) ? 1970 : d.getUTCFullYear()
    const month = isNaN(d.getTime()) ? 0 : d.getUTCMonth()
    const day = isNaN(d.getTime()) ? 1 : d.getUTCDate()
    
    const hours = isNaN(t.getTime()) ? 0 : t.getUTCHours()
    const minutes = isNaN(t.getTime()) ? 0 : t.getUTCMinutes()
    const seconds = isNaN(t.getTime()) ? 0 : t.getUTCSeconds()
    
    return new Date(Date.UTC(year, month, day, hours, minutes, seconds))
}

const eventosOrdenados = computed(() => {
    if (!eventos.value || eventos.value.length === 0) return []
    
    return [...eventos.value].sort((a, b) => {
        const dateA = getEventDateTime(a).getTime()
        const dateB = getEventDateTime(b).getTime()
        return dateA - dateB
    })
})

const openDetails = (evento: Evento) => {
    selectedEvento.value = evento
    isModalOpen.value = true
    nombreInput.value = ''
    apellidoInput.value = ''
    comentarioInput.value = ''
    successRegister.value = ''
    errorRegister.value = ''
}

const subscribeToEvent = async () => {
    if (!selectedEvento.value) return
    
    if (isSoldOut.value) {
        errorRegister.value = '⚠️ Cupos Agotados. Ya no quedan entradas disponibles para este evento.'
        return
    }

    if (!nombreInput.value.trim() || !apellidoInput.value.trim() || !comentarioInput.value.trim()) {
        errorRegister.value = 'Todos los campos son obligatorios.'
        return
    }

    loadingRegister.value = true
    successRegister.value = ''
    errorRegister.value = ''

    try {
        const response = await $fetch<{ ok: boolean }>('/api/usuario', {
            method: 'POST',
            body: {
                nombre: nombreInput.value.trim(),
                apellido: apellidoInput.value.trim(),
                comentario: comentarioInput.value.trim(),
                eventoid: selectedEvento.value.id
            }
        })

        if (response.ok) {
            successRegister.value = '¡Te has inscrito exitosamente a este evento!'
            nombreInput.value = ''
            apellidoInput.value = ''
            comentarioInput.value = ''
            
            await refresh()
            
            if (selectedEvento.value) {
                const updated = eventos.value?.find(e => e.id === selectedEvento.value!.id)
                if (updated) {
                    selectedEvento.value = updated
                }
            }
        } else {
            errorRegister.value = 'No se pudo completar el registro. Intente de nuevo.'
        }
    } catch (e) {
        errorRegister.value = 'Error al conectar con el servidor.'
    } finally {
        loadingRegister.value = false
    }
}
</script>

<template>
    <div class="py-12">
        <h1 class="text-3xl font-bold text-center text-white mb-12 uppercase tracking-wide">
            Todos los Eventos
        </h1>

        <div v-if="pending" class="text-center py-12">
            <p class="text-xl text-blue-300">Cargando eventos...</p>
        </div>

        <div v-else-if="error" class="text-center py-12">
            <p class="text-xl text-red-400">Error al cargar los eventos</p>
        </div>

        <div v-else-if="eventosOrdenados.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div v-for="evento in eventosOrdenados" :key="evento.id" 
                @click="openDetails(evento)"
                class="bg-gray-500 rounded-3xl p-8 shadow-sm hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between text-white cursor-pointer group">
                <div>
                    <h2 class="text-2xl font-semibold uppercase group-hover:text-amber-300 transition-colors">{{ evento.titulo }}</h2>
                    <img :src="normalizeImagePath(evento.imagen || '')" :alt="evento.titulo" class="rounded-2xl mt-4 w-full h-48 object-cover">
                    <div class="mt-4 text-sm space-y-1">
                        <p><strong>Fecha: </strong> {{ formatDate(evento.fecha) }}</p>
                        <p><strong>Hora: </strong> {{ formatTime(evento.hora) }}</p>
                        <p><strong>Precio: </strong> ${{ evento.valor }}</p>
                    </div>
                </div>
                
            </div>
        </div>

        <div v-else class="text-center py-12">
            <p class="text-xl text-white font-semibold">No se encuentran eventos disponibles</p>
        </div>

        <UModal v-model:open="isModalOpen" :title="selectedEvento?.titulo || 'Detalle del Evento'" :ui="{
            content: 'bg-gray-800 text-white border border-gray-700 max-w-2xl rounded-3xl overflow-hidden',
            header: 'bg-gray-800 border-b border-gray-700 px-6 py-4',
            title: 'text-2xl font-bold uppercase text-amber-300',
            body: 'bg-gray-800 p-6',
            footer: 'bg-gray-800 px-6 py-4'
        }">
            <template #body>
                <div v-if="selectedEvento" class="space-y-6">

                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="rounded-2xl overflow-hidden h-48 bg-gray-700">
                             <img :src="normalizeImagePath(selectedEvento.imagen || '')" :alt="selectedEvento.titulo" class="w-full h-full object-cover" />
                        </div>
                        <div class="space-y-2 text-sm">
                            <p><strong>Lugar:</strong> <span class="capitalize">{{ selectedEvento.lugar }}</span></p>
                            <p><strong>Fecha:</strong> {{ formatDate(selectedEvento.fecha) }}</p>
                            <p><strong>Hora:</strong> {{ formatTime(selectedEvento.hora) }}</p>
                            <p><strong>Precio Entrada:</strong> <span class="text-amber-300 font-semibold">${{ selectedEvento.valor }}</span></p>
                            <p><strong>Capacidad Máxima:</strong> {{ selectedEvento.cantidadPersonas }} personas</p>
                            <p>
                                <strong>Inscritos:</strong> 
                                <span class="text-amber-300 font-semibold">
                                    {{ selectedEvento.usuarios?.length || 0 }} / {{ selectedEvento.cantidadPersonas }}
                                </span>
                            </p>
                        </div>
                    </div>

                    <div>
                        <h4 class="font-semibold text-lg border-b border-gray-750 pb-1 mb-2">Descripción</h4>
                        <p class="text-gray-300 text-sm whitespace-pre-line">{{ selectedEvento.descripcion }}</p>
                    </div>

                    
                    
                    <div class="bg-gray-950 rounded-2xl p-6 border border-gray-700">
                        <h4 class="font-semibold text-lg text-amber-300 mb-4">Inscribirse a este evento</h4>
                        
                        <form @submit.prevent="subscribeToEvent" class="space-y-3">
                            <fieldset :disabled="loadingRegister" class="space-y-3">
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div>
                                        <label class="block text-xs font-medium text-gray-400 mb-1">Nombre *</label>
                                        <input v-model="nombreInput" type="text" required
                                            class="w-full bg-gray-800 text-white rounded-lg px-3 py-1.5 border border-gray-750 focus:outline-none focus:border-amber-400 text-sm"
                                            placeholder="Pepito" />
                                    </div>
                                    <div>
                                        <label class="block text-xs font-medium text-gray-400 mb-1">Apellido *</label>
                                        <input v-model="apellidoInput" type="text" required
                                            class="w-full bg-gray-800 text-white rounded-lg px-3 py-1.5 border border-gray-750 focus:outline-none focus:border-amber-400 text-sm"
                                            placeholder="Alcachofa" />
                                    </div>
                                </div>
                                <div>
                                    <label class="block text-xs font-medium text-gray-400 mb-1">Comentario *</label>
                                    <textarea v-model="comentarioInput" required rows="2"
                                        class="w-full bg-gray-800 text-white rounded-lg px-3 py-1.5 border border-gray-750 focus:outline-none focus:border-amber-400 text-sm"
                                        placeholder="Comentario para el evento..."></textarea>
                                </div>
                                <div class="flex justify-end pt-2">
                                    <button type="submit" 
                                        class="bg-amber-400 text-blue-950 font-bold px-5 py-2 rounded-xl hover:bg-amber-300 transition-colors duration-200 text-sm disabled:opacity-50">
                                        {{ loadingRegister ? 'Inscribiendo...' : 'Confirmar Registro' }}
                                    </button>
                                </div>
                            </fieldset>
                            <p v-if="successRegister" class="text-emerald-400 text-xs font-semibold text-center mt-2">
                                {{ successRegister }}
                            </p>
                            <p v-if="errorRegister" class="text-red-400 text-xs font-semibold text-center mt-2">
                                {{ errorRegister }}
                            </p>
                        </form>
                    </div>
                </div>
            </template>
        </UModal>
    </div>
</template>
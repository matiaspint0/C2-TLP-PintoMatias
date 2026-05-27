<script setup lang="ts">
import { ref } from 'vue'
import type { Evento } from '~/types/evento'

const titulo = ref('')
const lugar = ref('')
const fecha = ref('')
const hora = ref('')
const descripcion = ref('')
const imagenInput = ref('') 
const valor = ref<number | ''>('')
const cantidadPersonas = ref<number | ''>('')

const loading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const { data: eventos, refresh: refreshEventos } = await useFetch<Evento[]>('/api/evento')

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

const submitEvent = async () => {
    if (!titulo.value.trim() || !lugar.value.trim() || !fecha.value || !hora.value || !descripcion.value.trim() || valor.value === '' || cantidadPersonas.value === '') {
        errorMessage.value = 'Todos los campos obligatorios deben estar completos.'
        return
    }

    loading.value = true
    errorMessage.value = ''
    successMessage.value = ''

    try {
        const fechaObj = new Date(`${fecha.value}T00:00:00Z`)
        const horaObj = new Date(`1970-01-01T${hora.value}:00Z`)

        const response = await $fetch<{ ok: boolean }>('/api/evento', {
            method: 'POST',
            body: {
                titulo: titulo.value,
                lugar: lugar.value,
                fecha: fechaObj.toISOString(),
                hora: horaObj.toISOString(),
                descripcion: descripcion.value,
                imagen: normalizeImagePath(imagenInput.value.trim()),
                valor: Number(valor.value),
                cantidadPersonas: Number(cantidadPersonas.value)
            }
        })

        if (response.ok) {
            successMessage.value = '¡Evento creado y publicado con éxito!'
            titulo.value = ''
            lugar.value = ''
            fecha.value = ''
            hora.value = ''
            descripcion.value = ''
            imagenInput.value = ''
            valor.value = ''
            cantidadPersonas.value = ''
            await refreshEventos()
        } else {
            errorMessage.value = 'Error al crear el evento en el servidor.'
        }
    } catch (e) {
        errorMessage.value = 'Ocurrió un error al enviar los datos del evento.'
    } finally {
        loading.value = false
    }
}

const deleteEvent = async (id: number) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este evento y a todos sus usuarios inscritos?')) {
        return
    }

    try {
        const response = await $fetch<{ ok: boolean }>(`/api/evento/${id}`, {
            method: 'DELETE'
        })
        if (response.ok) {
            await refreshEventos()
            alert('Evento eliminado con éxito.')
        } else {
            alert('Error al eliminar el evento.')
        }
    } catch (e) {
        alert('Ocurrió un error al intentar eliminar el evento.')
    }
}

const deleteUser = async (userId: number) => {
    if (!confirm('¿Estás seguro de que deseas eliminar a este usuario de este evento?')) {
        return
    }

    try {
        const response = await $fetch<{ ok: boolean }>(`/api/usuario/${userId}`, {
            method: 'DELETE'
        })
        if (response.ok) {
            await refreshEventos()
            alert('Usuario eliminado del evento con éxito.')
        } else {
            alert('Error al eliminar el usuario.')
        }
    } catch (e) {
        alert('Ocurrió un error al intentar eliminar al usuario.')
    }
}
</script>

<template>
    <div class="py-12 max-w-7xl mx-auto px-4">
        <h1 class="text-3xl font-bold text-center text-white mb-12 uppercase tracking-wide">
            Administración de Eventos
        </h1>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">


            <div class="bg-gray-800 rounded-3xl p-8 shadow-xl text-white">
                <h2 class="text-2xl font-semibold mb-6 border-b border-gray-700 pb-2">Crear Nuevo Evento</h2>

                <form @submit.prevent="submitEvent" class="space-y-4">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium mb-1">Título del Evento *</label>
                            <input v-model="titulo" type="text" required maxlength="30"
                                class="w-full bg-gray-700 text-white rounded-xl px-4 py-2 border border-gray-600 focus:outline-none focus:border-amber-400"
                                placeholder="Ej: Gran Concierto" />
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1">Lugar *</label>
                            <input v-model="lugar" type="text" required maxlength="30"
                                class="w-full bg-gray-700 text-white rounded-xl px-4 py-2 border border-gray-600 focus:outline-none focus:border-amber-400"
                                placeholder="Ej: Estadio USM" />
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium mb-1">Fecha *</label>
                            <input v-model="fecha" type="date" required
                                class="w-full bg-gray-700 text-white rounded-xl px-4 py-2 border border-gray-600 focus:outline-none focus:border-amber-400" />
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1">Hora *</label>
                            <input v-model="hora" type="time" required
                                class="w-full bg-gray-700 text-white rounded-xl px-4 py-2 border border-gray-600 focus:outline-none focus:border-amber-400" />
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium mb-1">Valor Entrada ($) *</label>
                            <input v-model="valor" type="number" required min="0"
                                class="w-full bg-gray-700 text-white rounded-xl px-4 py-2 border border-gray-600 focus:outline-none focus:border-amber-400"
                                placeholder="Ej: 5000" />
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1">Capacidad (Personas) *</label>
                            <input v-model="cantidadPersonas" type="number" required min="1"
                                class="w-full bg-gray-700 text-white rounded-xl px-4 py-2 border border-gray-600 focus:outline-none focus:border-amber-400"
                                placeholder="Ej: 150" />
                        </div>
                    </div>

                    <div>
                        <label class="block text-sm font-medium mb-1">Ruta de la Imagen Descargada *</label>
                        <input v-model="imagenInput" type="text" required
                            class="w-full bg-gray-700 text-white rounded-xl px-4 py-2 border border-gray-600 focus:outline-none focus:border-amber-400"
                            placeholder="Ej: /images/evento.jpg o /foto.png" />
                    </div>

                    <div>
                        <label class="block text-sm font-medium mb-1">Descripción del Evento *</label>
                        <textarea v-model="descripcion" required rows="3"
                            class="w-full bg-gray-700 text-white rounded-xl px-4 py-2 border border-gray-600 focus:outline-none focus:border-amber-400"
                            placeholder="Escribe detalles del evento..."></textarea>
                    </div>

                    <button type="submit" :disabled="loading"
                        class="w-full bg-amber-400 text-blue-950 font-bold py-2 rounded-xl hover:bg-amber-300 transition-colors duration-200 disabled:opacity-50">
                        {{ loading ? 'Creando evento...' : 'Publicar Evento' }}
                    </button>

                    <p v-if="successMessage" class="text-emerald-400 text-sm font-semibold text-center mt-2">
                        {{ successMessage }}
                    </p>
                    <p v-if="errorMessage" class="text-red-400 text-sm font-semibold text-center mt-2">
                        {{ errorMessage }}
                    </p>
                </form>
            </div>


            <div class="flex flex-col justify-center items-center">
                <h2 class="text-2xl font-semibold text-white mb-6 w-full border-b border-gray-700 pb-2 text-center lg:text-left">
                    Vista Previa en Tiempo Real
                </h2>

                <div class="bg-gray-500 rounded-3xl p-8 shadow-xl max-w-sm w-full text-white flex flex-col justify-between h-96">
                    <div>
                        <h3 class="text-2xl font-bold uppercase truncate">
                            {{ titulo || 'Título del Evento' }}
                        </h3>
                        <div class="rounded-2xl mt-4 w-full h-40 bg-gray-600 flex items-center justify-center overflow-hidden">
                            <img v-if="imagenInput" :src="normalizeImagePath(imagenInput)" alt="Preview" class="w-full h-full object-cover" />
                            <span v-else class="text-gray-400">Sin Imagen</span>
                        </div>
                        <div class="mt-4 text-sm space-y-1">
                            <p class="truncate"><strong>Lugar: </strong> {{ lugar || 'Ubicación' }}</p>
                            <p><strong>Fecha: </strong> {{ fecha || 'DD/MM/AAAA' }}</p>
                            <p class="line-clamp-2"><strong>Descripción: </strong> {{ descripcion || 'Breve resumen...' }}</p>
                        </div>
                    </div>
                    <div class="flex justify-between items-center mt-4">
                        <span class="font-bold text-amber-300">
                            ${{ valor || '0' }}
                        </span>
                        <span class="text-xs bg-blue-900 px-2 py-1 rounded">
                            Capacidad: {{ cantidadPersonas || '0' }}
                        </span>
                    </div>
                </div>
            </div>
        </div>


        <div class="mt-16 border-t border-gray-700 pt-12">
            <h2 class="text-3xl font-bold text-white mb-8 uppercase tracking-wide text-center lg:text-left">
                Panel de Control de Eventos
            </h2>
            
            <div v-if="!eventos || eventos.length === 0" class="text-center py-12 bg-gray-800 rounded-3xl text-gray-400">
                No hay eventos registrados. Crea uno arriba.
            </div>
            
            <div v-else class="grid grid-cols-1 gap-8">

                <div v-for="evento in eventos" :key="evento.id" class="bg-gray-800 rounded-3xl p-6 md:p-8 shadow-xl border border-gray-700 hover:border-gray-600 transition-all duration-300 flex flex-col gap-6 justify-between">
                    <div class="flex-grow space-y-4">
                        <div class="flex flex-wrap items-center gap-3">
                            <h3 class="text-2xl font-bold text-amber-300 uppercase tracking-wide">
                                {{ evento.titulo }}
                            </h3>
                            <span class="text-xs font-bold uppercase px-3 py-1 bg-amber-400/20 text-amber-300 rounded-full border border-amber-400/30">
                                ID: {{ evento.id }}
                            </span>
                        </div>
                        
                        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm text-gray-300">
                            <div class="flex items-center gap-2">
                                <UIcon name="i-lucide-map-pin" class="w-4 h-4 text-amber-400" />
                                <span class="capitalize"><strong>Lugar:</strong> {{ evento.lugar }}</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <UIcon name="i-lucide-calendar" class="w-4 h-4 text-amber-400" />
                                <span><strong>Fecha:</strong> {{ formatDate(evento.fecha) }}</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <UIcon name="i-lucide-clock" class="w-4 h-4 text-amber-400" />
                                <span><strong>Hora:</strong> {{ formatTime(evento.hora) }}</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <UIcon name="i-lucide-dollar-sign" class="w-4 h-4 text-amber-400" />
                                <span><strong>Valor:</strong> ${{ evento.valor }}</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <UIcon name="i-lucide-users" class="w-4 h-4 text-amber-400" />
                                <span><strong>Capacidad:</strong> {{ evento.usuarios?.length || 0 }} / {{ evento.cantidadPersonas }}</span>
                            </div>
                        </div>

  

                        <div v-if="evento.imagen" class="w-32 h-20 rounded-xl overflow-hidden border border-gray-700 bg-gray-900 mt-2">
                            <img :src="normalizeImagePath(evento.imagen)" :alt="evento.titulo" class="w-full h-full object-cover" />
                        </div>
                        


                        <div class="mt-6 border-t border-gray-700/50 pt-4">
                            <h4 class="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                                <UIcon name="i-lucide-users" class="w-5 h-5 text-amber-400" />
                                Usuarios Inscritos
                            </h4>
                            
                            <div v-if="!evento.usuarios || evento.usuarios.length === 0" class="text-sm text-gray-400 italic bg-gray-900/40 rounded-2xl p-4">
                                No hay usuarios inscritos en este evento todavía.
                            </div>
                            
                            <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div v-for="user in evento.usuarios" :key="user.id" class="bg-gray-900/50 border border-gray-700/50 rounded-2xl p-4 flex justify-between items-center gap-4 transition-all hover:bg-gray-950/50">
                                    <div class="space-y-1">
                                        <p class="font-bold text-white capitalize flex items-center gap-2">
                                            <UIcon name="i-lucide-user" class="w-4 h-4 text-amber-400" />
                                            {{ user.nombre }} {{ user.apellido }}
                                        </p>
                                        <p class="text-xs text-gray-400 line-clamp-2">
                                            <strong>Comentario:</strong> <span class="italic">"{{ user.comentario }}"</span>
                                        </p>
                                    </div>
                                    <button @click="deleteUser(user.id)" 
                                        class="text-xs font-semibold text-rose-400 hover:text-rose-300 bg-rose-950/30 hover:bg-rose-950/60 px-3 py-1.5 rounded-xl border border-rose-900/50 flex items-center gap-1 transition-all shrink-0 cursor-pointer">
                                        <UIcon name="i-lucide-user-minus" class="w-3.5 h-3.5" />
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    

                    <div class="flex justify-end border-t border-gray-700/50 pt-4">
                        <button @click="deleteEvent(evento.id)" 
                            class="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl flex items-center gap-2 transition-all shadow-lg hover:shadow-rose-600/20 active:scale-95 cursor-pointer">
                            <UIcon name="i-lucide-trash-2" class="w-4 h-4" />
                            Eliminar Evento
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
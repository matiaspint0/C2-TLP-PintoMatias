<script setup lang="ts">
import { computed } from 'vue'
import type { Evento } from '~/types/evento'

const { data: eventos, pending, error, refresh } = await useFetch<Evento[]>('/api/evento')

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
    
    const filtrados = proximoEvento.value 
        ? eventos.value.filter(e => e.id !== proximoEvento.value!.id)
        : eventos.value
        
    return [...filtrados].sort((a, b) => {
        const dateA = getEventDateTime(a).getTime()
        const dateB = getEventDateTime(b).getTime()
        return dateA - dateB
    })
})

const proximoEvento = computed(() => {
    if (!eventos.value || eventos.value.length === 0) return null
    
    const ahora = new Date()
    const hoySinHora = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate())
    

    const futuros = eventos.value.filter(e => {
        const fechaEv = new Date(e.fecha)
        const fechaEvSinHora = new Date(fechaEv.getFullYear(), fechaEv.getMonth(), fechaEv.getDate())
        return fechaEvSinHora >= hoySinHora
    })
    
    if (futuros.length > 0) {

        return futuros.sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime())[0]
    }
    

    return eventos.value[0]
})
</script>




<template>
    <div class="min-h-screen flex flex-col bg-transparent">

        <section v-if="proximoEvento" class="max-w-7xl mx-auto px-5 py-10 md:py-20 flex justify-center">
            <div class="flex flex-col md:flex-row-reverse items-center bg-gray-500 rounded-3xl shadow-2xl overflow-hidden max-w-4xl w-full">
     
                <div class="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center items-start">
                    <div class="text-white text-sm font-bold leading-normal mb-2 uppercase tracking-wide">
                        Siguiente Evento
                    </div>
     
                    <h1 class="text-white text-3xl font-black leading-tight mb-4 md:text-4xl uppercase">
                        {{ proximoEvento.titulo }}
                    </h1>
                    
                    <p class="text-white text-xl font-semibold mb-2">Lugar: {{ proximoEvento.lugar }}</p>
                    
                    <div class="text-white text-md space-y-1 mt-2">
                        <p><strong>Descripcion:</strong> {{ proximoEvento.descripcion }}</p>
                        <p><strong>Fecha:</strong> {{ formatDate(proximoEvento.fecha) }}</p>
                        <p><strong>Hora:</strong> {{ formatTime(proximoEvento.hora) }}</p>
                        <p><strong>Valor:</strong> ${{ proximoEvento.valor }}</p>
                        <p><strong>Cupos disponibles:</strong> {{ proximoEvento.cantidadPersonas }}</p>
                    </div>

                    <a href="/eventos"
                        class="mt-8 bg-white text-blue-500 px-4 py-2 rounded-2xl font-semibold text-lg hover:bg-blue-900 transition-colors w-fit block">
                        Más Eventos ➜
                    </a>
                    
                </div>
     
                <div class="w-full md:w-1/2 h-64 md:h-full self-stretch">
                    <img :src="normalizeImagePath(proximoEvento.imagen || '')" :alt="proximoEvento.titulo" class="w-full h-full object-cover">
                </div>
     
            </div>
        </section>

        <section v-else class="max-w-7xl mx-auto px-5 py-10 md:py-20 flex justify-center">
            <div class="flex flex-col md:flex-row-reverse items-center bg-gray-500 rounded-3xl shadow-2xl overflow-hidden max-w-4xl w-full">
     
                <div class="w-full p-8 md:p-12 flex flex-col justify-center items-center">
                    <div class="text-white text-sm font-bold leading-normal mb-2 uppercase tracking-wide self-start">
                        Siguiente Evento
                    </div>
     
                    <h1 class="text-white text-3xl font-black leading-tight mb-4 md:text-4xl text-center">
                        En espera para el siguiente evento.
                    </h1>
                    
                    <p class="text-white text-xl font-semibold text-center">Para mas detalles haga click en "Mas Eventos"</p>
 
                    <a href=""
                        class="mt-14 bg-white text-blue-500 px-4 py-2 rounded-2xl font-semibold text-lg hover:bg-blue-900 transition-colors w-fit block">
                        Más Información ➜
                    </a>
                    
                </div>
     
     
            </div>
        </section>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        
            <h2 class="text-3xl font-bold text-center text-white mb-12">Proximos eventos.</h2>
            
            <div v-if="eventosOrdenados.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

                <div v-for="evento in eventosOrdenados" :key="evento.id" class="bg-gray-500 rounded-3xl p-8 shadow-sm hover:shadow-xl transition-shadow flex flex-col justify-between text-white">
                    <div>
                        <h2 class="text-2xl font-semibold uppercase">{{ evento.titulo }}</h2>
                        <img :src="normalizeImagePath(evento.imagen || '')" :alt="evento.titulo" class="rounded-2xl mt-4 w-full h-48 object-cover">
                        <div class="mt-4 text-sm space-y-1">
                            <p><strong>Fecha: </strong> {{ formatDate(evento.fecha) }}</p>
                            <p><strong>Hora: </strong> {{ formatTime(evento.hora) }}</p>
                            <p><strong>Valor: </strong>{{ evento.valor }}</p>
                            <p><strong>Cupos disponibles: </strong>{{ evento.cantidadPersonas }}</p>
                        </div>
                    </div>
                    <a href="/eventos" class="inline-block mt-8 bg-white rounded-2xl text-blue-500 hover:bg-blue-900 hover:text-white transition-colors px-3 py-1 w-fit">Ver más</a>
                </div>
            </div>
            
            <div v-else class="text-center py-12">
                <p class="text-xl text-white font-semibold">No se encuentran eventos cercanos</p>
            </div>
            
            <h2 class="text-3xl font-bold text-center text-white mb-12 mt-8">Comentarios Destacados.</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                <div class="bg-gray-500 rounded-3xl p-8 shadow-sm hover:shadow-xl transition-shadow order-3 lg:order-1">
                
                    <h1 class="font-semibold">@Garcia_Prime</h1>
                    <h2> 15/04/2026 - 14:05</h2>
                    <p class="mt-6">Todo mi sueldo al Real Madrid. 🧏</p>
                </div>
                
                <div class="bg-gray-500 rounded-3xl p-8 shadow-sm hover:shadow-xl transition-shadow order-3 lg:order-1">
                    <h1 class="font-semibold">@armando_paredes</h1>
                    <h2> 11/04/2026 - 23:45</h2>
                    <p class="mt-6">La segunda ronda de la Formula Drift sera expectacular. 🚗</p>
                </div>

                <div class="bg-gray-500 rounded-3xl p-8 shadow-sm hover:shadow-xl transition-shadow order-3 lg:order-1">
                    <h1 class="font-semibold">@Xx_juanRoberto_xX</h1>
                    <h2> 15/04/2026 - 18:50</h2>
                    <p class="mt-6">el GYM esta muy bueno, recomendado. 👍</p>
                </div>
            </div>

        </section>
    

</div>

</template>
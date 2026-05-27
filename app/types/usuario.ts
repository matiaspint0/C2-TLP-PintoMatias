import type { Evento } from '~/types/evento'

export interface Usuario {
    id: number
    nombre: string
    apellido: string
    comentario: string
    eventoid: number
    evento: Evento
}
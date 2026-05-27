export interface Evento {
    id: number
    titulo: string
    lugar: string
    fecha: string
    hora: string
    descripcion: string
    imagen?: string
    valor: number
    cantidadPersonas: number
    usuarios?: any[]
}
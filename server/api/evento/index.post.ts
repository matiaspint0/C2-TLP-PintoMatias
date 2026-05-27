import { prisma } from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
    const body = await readBody(event)

    const { id, titulo, fecha, hora, lugar, imagen, descripcion, valor, cantidadPersonas } = body

    const idNormalizado = Number(id)
    const tituloNormalizado = typeof titulo === 'string' ? titulo.trim().toLowerCase() : ''
    const fechaNormalizada = fecha instanceof Date ? fecha : new Date(fecha)
    const horaNormalizada = hora instanceof Date ? hora : new Date(hora)
    const lugarNormalizado = typeof lugar === 'string' ? lugar.trim().toLowerCase() : ''
    const imagenNormalizada = typeof imagen === 'string' ? imagen.trim() : ''

    const descripcionNormalizada = typeof descripcion === 'string' ? descripcion.trim() : ''
    const valorNormalizado = Number(valor)
    const cantidadPersonasNormalizado = Number(cantidadPersonas)

    const data: any = {
        titulo: tituloNormalizado,
        fecha: fechaNormalizada,
        hora: horaNormalizada,
        lugar: lugarNormalizado,
        imagen: imagenNormalizada,
        descripcion: descripcionNormalizada,
        valor: valorNormalizado,
        cantidadPersonas: cantidadPersonasNormalizado,
    }

    // Solo agregar el id si es un número válido y mayor a 0 (evita enviar NaN al crear)
    if (!isNaN(idNormalizado) && idNormalizado > 0) {
        data.id = idNormalizado
    }

    const evento = await prisma.evento.create({
        data
    })

    return {
        ok: true, evento
    }
})
import { prisma } from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {

    const body = await readBody(event)
    const { id, nombre, apellido, comentario, eventoid } = body

    const idNormalizado = Number(id)
    const nombreNormalizado = typeof nombre === 'string' ? nombre.trim().toLowerCase() : ''
    const apellidoNormalizado = typeof apellido === 'string' ? apellido.trim().toLowerCase() : ''
    const comentarioNormalizado = typeof comentario === 'string' ? comentario.trim().toLowerCase() : ''
    const eventoidNormalizado = eventoid && !isNaN(Number(eventoid)) ? Number(eventoid) : null

    const data: any = {
        nombre: nombreNormalizado,
        apellido: apellidoNormalizado,
        comentario: comentarioNormalizado,
        eventoid: eventoidNormalizado,
    }

    // Solo agregar el id si es un número válido y mayor a 0 (de lo contrario, autoincrementa)
    if (!isNaN(idNormalizado) && idNormalizado > 0) {
        data.id = idNormalizado
    }

    const usuario = await prisma.usuario.create({
        data
    })

    return {
        ok: true, usuario
    }
})
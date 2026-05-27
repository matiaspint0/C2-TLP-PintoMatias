import { prisma } from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id')
    if (!id) {
        throw createError({
            statusCode: 400,
            statusMessage: 'ID no proporcionado'
        })
    }

    const eventId = Number(id)
    if (isNaN(eventId)) {
        throw createError({
            statusCode: 400,
            statusMessage: 'ID inválido'
        })
    }

    try {
        // Primero eliminamos los usuarios asociados al evento para evitar errores de llave foránea
        await prisma.usuario.deleteMany({
            where: { eventoid: eventId }
        })

        // Luego eliminamos el evento
        const evento = await prisma.evento.delete({
            where: { id: eventId }
        })

        return {
            ok: true,
            evento
        }
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            statusMessage: error.message || 'Error al eliminar el evento'
        })
    }
})

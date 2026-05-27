import { prisma } from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id')
    if (!id) {
        throw createError({
            statusCode: 400,
            statusMessage: 'ID no proporcionado'
        })
    }

    const usuarioId = Number(id)
    if (isNaN(usuarioId)) {
        throw createError({
            statusCode: 400,
            statusMessage: 'ID de usuario inválido'
        })
    }

    try {
        const usuario = await prisma.usuario.delete({
            where: { id: usuarioId }
        })

        return {
            ok: true,
            usuario
        }
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            statusMessage: error.message || 'Error al eliminar el usuario'
        })
    }
})

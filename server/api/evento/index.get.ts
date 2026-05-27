import { prisma } from '~~/server/utils/prisma'

export default defineEventHandler(async () => {
    return await prisma.evento.findMany({
        include: {
            usuarios: true
        },
        orderBy: { id: 'desc' }
    })
})
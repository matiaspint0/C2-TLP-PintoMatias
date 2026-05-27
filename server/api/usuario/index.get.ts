export default defineEventHandler(async () => {
    return await prisma.usuario.findMany({
        orderBy: { id: 'desc' },
        include: {
            evento: true
        }
    })
})
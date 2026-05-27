export const normalizeImagePath = (path: string): string => {
    if (!path) return ''

    // Reemplazar barras invertidas por barras diagonales
    let normalized = path.replace(/\\/g, '/')

    // Si contiene la carpeta "public" en la ruta, extraer el segmento posterior
    const publicIndex = normalized.toLowerCase().indexOf('/public/')
    if (publicIndex !== -1) {
        normalized = normalized.substring(publicIndex + 8)
    } else if (normalized.toLowerCase().startsWith('public/')) {
        normalized = normalized.substring(7)
    } else {
        const publicMatch = normalized.match(/\/public\//i)
        if (publicMatch && publicMatch.index !== undefined) {
            normalized = normalized.substring(publicMatch.index + 8)
        } else {
            const altPublicIndex = normalized.toLowerCase().indexOf('public/')
            if (altPublicIndex !== -1 && altPublicIndex > 0 && normalized[altPublicIndex - 1] === '/') {
                normalized = normalized.substring(altPublicIndex + 7)
            }
        }
    }

    // Eliminar puntos y barras inclinadas al inicio
    normalized = normalized.replace(/^\.?\.?\//, '')

    // Asegurar barra diagonal inicial si no es una URL completa (http, https, data:)
    if (!normalized.startsWith('/') && !normalized.startsWith('http://') && !normalized.startsWith('https://') && !normalized.startsWith('data:')) {
        normalized = '/' + normalized
    }

    return normalized
}

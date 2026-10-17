/** The four section surfaces (src/styles/surfaces.css). */
export const surfaces = ['paper', 'bone', 'rust', 'obsidian'] as const

export type Surface = (typeof surfaces)[number]

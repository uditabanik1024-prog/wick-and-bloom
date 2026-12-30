export const jars = {
  Classic: (_t: number) => 1,
  Frosted: (t: number) => 0.96 + 0.06 * t,
  Vintage: (t: number) => (t > 0.84 ? 0.9 : 1),
  Rounded: (t: number) => 0.82 + 0.34 * Math.sin(Math.PI * (0.08 + t * 0.84)),
}
export const H = 2.1
export const fonts = { Serif: 'Cormorant Garamond', Script: 'Dancing Script', Modern: 'Jost' }
export const initial = {
  jar: 'Classic' as keyof typeof jars, wax: 'Creamy' as 'Creamy' | 'Jelly', color: '#efe3cf',
  wick: 'Cotton' as 'Cotton' | 'Wood', flame: true,
  message: 'Made with love.', font: 'Script' as keyof typeof fonts, ink: '#5b403b', size: 72, paper: '#fbf6ec', labelY: 0.46,
  deco: [] as string[], box: '#d9b8b4', ribbon: '#8f9d82', to: 'For you', note: 'Made by hand, just for you.',
}
export type Design = typeof initial

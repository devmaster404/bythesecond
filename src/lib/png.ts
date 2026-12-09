/** Draw onto a dark canvas in the site's style and download it as a PNG. */
export async function savePng(name: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  await document.fonts.ready
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d')!
  g.fillStyle = '#121110'; g.fillRect(0, 0, w, h)
  g.fillStyle = '#c2410c'; g.fillRect(0, 0, w, 10)
  draw(g, w, h)
  g.font = '600 24px "Space Grotesk"'; g.fillStyle = '#9b948b'; g.textAlign = 'left'
  g.fillText('By The Second · bythesecond.pages.dev', 64, h - 48)
  const a = document.createElement('a'); a.download = name; a.href = c.toDataURL('image/png'); a.click()
}

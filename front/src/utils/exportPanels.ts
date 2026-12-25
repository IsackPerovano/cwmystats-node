import { toCanvas } from 'html-to-image'

async function capture(panel: HTMLElement) {
  // Expand scrollable tables in a separate copy without shifting the live charts.
  const holder = document.createElement('div')
  holder.style.cssText = 'position:fixed;left:-100000px;top:0;overflow-wrap:anywhere'
  holder.style.width = panel.offsetWidth + 'px'
  const copy = panel.cloneNode(true) as HTMLElement
  copy.style.minHeight = panel.offsetHeight + 'px'
  copy.querySelectorAll('.recharts-tooltip-wrapper').forEach(node => node.remove())
  holder.append(copy)
  document.body.append(holder)
  try {
    const scroller = copy.querySelector<HTMLElement>('.overflow-x-auto')
    if (scroller) holder.style.width = panel.offsetWidth + scroller.scrollWidth - scroller.clientWidth + 'px'
    return await toCanvas(copy, { pixelRatio: 2, backgroundColor: '#222327' })
  } finally {
    holder.remove()
  }
}

async function compose(grid: HTMLElement, username: string) {
  const logo = new Image()
  logo.src = '/cwmystats-logo.png'
  await logo.decode()

  const layout = getComputedStyle(grid)
  const columns = layout.gridTemplateColumns.split(' ').length
  const gap = parseFloat(layout.rowGap)
  const width = grid.offsetWidth + gap * 2
  const header = 96
  const rows = []
  const panels = Array.from(grid.children).filter(panel => panel instanceof HTMLElement)
  for (let i = 0; i < panels.length; i += columns) {
    const cards = []
    for (const panel of panels.slice(i, i + columns)) {
      const image = await capture(panel)
      // Fit expanded tables into their full-width row, even on narrow screens.
      cards.push({ image, width: panel.offsetWidth, height: image.height * panel.offsetWidth / image.width })
    }
    rows.push({ cards, height: Math.max(...cards.map(card => card.height)) })
  }
  const height = rows.reduce((h, row) => h + row.height + gap, header + gap)
  const canvas = document.createElement('canvas')
  // Limit memory use on mobile browsers.
  const scale = Math.min(2, 8192 / Math.max(width, height), Math.sqrt(12000000 / (width * height)))
  canvas.width = Math.ceil(width * scale)
  canvas.height = Math.ceil(height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  ctx.scale(scale, scale)
  ctx.fillStyle = '#16171b'
  ctx.fillRect(0, 0, width, height)
  const logoWidth = 40 * logo.naturalWidth / logo.naturalHeight
  ctx.drawImage(logo, (width - logoWidth) / 2, gap, logoWidth, 40)
  ctx.textAlign = 'center'
  ctx.font = '600 22px system-ui, sans-serif'
  ctx.fillStyle = '#ffffff'
  ctx.fillText(username, width / 2, gap + 70, width - gap * 2)

  let y = header + gap
  for (const row of rows) {
    let x = gap
    for (const card of row.cards) {
      ctx.drawImage(card.image, x, y, card.width, card.height)
      x += card.width + gap
    }
    y += row.height + gap
  }
  return canvas
}

function png(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG encoding failed'))))
}

async function pdf(snapshot: Blob) {
  const { PDFDocument } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const image = await doc.embedPng(await snapshot.arrayBuffer())
  const size = image.scale(0.5)
  doc.addPage([size.width, size.height]).drawImage(image, size)
  return new Blob([new Uint8Array(await doc.save())], { type: 'application/pdf' })
}

export async function exportPanels(grid: HTMLElement, username: string, format: 'png' | 'pdf') {
  const snapshot = await png(await compose(grid, username))
  const file = format === 'png' ? snapshot : await pdf(snapshot)
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = `CWMyStats-${username}.${format}`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
}

import { useState, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'

type Props = { panels: RefObject<HTMLDivElement | null>, username: string }

export function Downloads({ panels, username }: Props) {
  const { t } = useTranslation()
  const [status, setStatus] = useState<'preparing' | 'downloadError' | null>(null)

  async function download(format: 'png' | 'pdf') {
    const grid = panels.current
    if (!grid) return
    setStatus('preparing')
    try {
      const { exportPanels } = await import('../utils/exportPanels')
      if (grid.isConnected) await exportPanels(grid, username, format)
      setStatus(null)
    } catch {
      setStatus('downloadError')
    }
  }

  return (
    <div className="flex flex-wrap justify-end gap-2">
      {(['png', 'pdf'] as const).map(format => (
        <button type="button" key={format} disabled={status === 'preparing'}
          onClick={() => download(format)}
          className="flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#484950] bg-[#222327] px-3 text-sm font-semibold text-white hover:border-[#e46148] disabled:opacity-60 sm:flex-none">
          <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
          </svg>
          {t(format)}
        </button>
      ))}
      {status && <p role="status" className="w-full text-right text-sm text-white">{t(status)}</p>}
    </div>
  )
}

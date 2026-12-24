import { useRef, useState } from 'react'
import './App.css'
import { Downloads } from './Components/Downloads'
import { Cont_Tempo } from './Components/Charts/Cont_Tempo'
import { Cont_Linguagem } from './Components/Charts/Cont_Linguagem'
import { Cont_Rank } from './Components/Charts/Cont_Rank';
import { Cont_Dia } from './Components/Charts/Cont_Dia';
import { Cont_Ling_Tempo } from './Components/Charts/Cont_Ling_Tempo';
import { Ling_Rank } from './Components/Charts/Ling_Rank';
import { Cont_Tags } from './Components/Charts/Cont_Tags';
import { Cont_Tags_Tempo } from './Components/Charts/Cont_Tags_Tempo';
import { Tag_Ling_Rank } from './Components/Charts/Tag_Ling_Rank';
import { ConsultaDinamica } from './Components/ConsultaDinamica'
import { useTranslation } from 'react-i18next'

type Consulta = {
  Cont_Tempo: { periodo: string, count: number }[]
  Cont_Linguagem: { language: string, _count: { _all: number } }[]
  Cont_Rank: { rank: number, count: number }[]
  Cont_Dia: { periodo: string, count: number }[]
  Cont_Ling_Tempo: { periodo: string, language: string, count: number }[]
  Ling_Rank: { language: string, rank: number, count: number }[]
  Cont_Tags: { tag_name: string, count: number }[]
  Cont_Tags_Tempo: { periodo: string, tag_name: string, count: number }[]
  Tag_Ling_Rank: { language: string, tag_name: string, rank: number, count: number }[]
}

const App = () => {
  const { t, i18n } = useTranslation()
  const panels = useRef<HTMLDivElement>(null)
  const [dado, setDado] = useState('')
  const [username, setUsername] = useState('')
  const [dadoBack, setDadoBack] = useState<Consulta | null>(null)
  const [status, setStatus] = useState<'loading' | 'error' | 'pending' | null>(null)

  const Enviar = async () => {
    const nome = dado.trim()
    if (!nome || status === 'loading') return
    setDadoBack(null)
    setStatus('loading')
    try {
      const req = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/pesquisar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: nome }),
      })
      if (!req.ok) throw new Error(req.statusText)
      const { con }: { con: Consulta | null } = await req.json()
      if (!con?.Cont_Tempo.length) {
        setStatus('pending')
        return
      }
      setUsername(nome)
      setDadoBack(con)
      setStatus(null)
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="min-h-screen bg-[#16171b] px-2 pt-5 sm:px-4">
      <div className="mx-auto px-1 py-4 sm:px-4 max-w-6xl border-b-2 border-[#B1361E]">
        <header className="mb-4 flex flex-wrap items-center justify-end gap-3">
          <a
            href="https://github.com/IsackPerovano"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('github')}
            className="inline-flex items-center gap-1 py-2 text-sm text-[#D1D1D6] hover:text-white hover:underline"
          >
            GitHub
            <svg aria-hidden="true" className="size-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M4 12 12 4M4 4h8v8" />
            </svg>
          </a>
          <select
            aria-label={t('locale')}
            className="rounded-lg border border-[#34353A] bg-[#222327] p-2 text-sm text-white"
            value={i18n.language}
            onChange={event => void i18n.changeLanguage(event.target.value)}
          >
            <option value="en">English</option>
            <option value="pt-BR">Português (Brasil)</option>
          </select>
        </header>
        <img
          src="/cwmystats-logo.png"
          alt="CWMyStats"
          className="mx-auto mb-6 h-8 w-auto"
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          <div className="relative min-w-0 sm:flex-1">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-[#B8B8BF]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="10.5" cy="10.5" r="7.5" />
              <path d="m16 16 5 5" />
            </svg>
            <input
              className="h-12.5 w-full rounded-2xl border border-[#B8B8BF] pl-10 pr-3 placeholder:text-[#B8B8BF] text-white"
              placeholder={t('username')}
              aria-label={t('username')}
              type="text"
              value={dado}
              onChange={e => setDado(e.target.value)}
            />
          </div>
          <input
            onClick={Enviar}
            disabled={!dado.trim() || status === 'loading'}
            className="bg-[#B1361E] p-3 rounded-2xl text-white font-bold text-[18px]"
            type="button"
            value={t('search')}
          />
        </div>

        {status && <p role="status" className="mt-4 text-center text-white">{t(status)}</p>}
        {dadoBack && (
          <div className="mt-6 space-y-5 lg:space-y-6 [overflow-wrap:anywhere]">
            <Downloads panels={panels} username={username} />
            <div ref={panels} className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
              <Cont_Tempo data={dadoBack.Cont_Tempo} />
              <Cont_Linguagem data={dadoBack.Cont_Linguagem.map(({ language, _count }) => ({
                language, count: _count._all,
              }))} />
              <Cont_Rank data={dadoBack.Cont_Rank} />
              <Cont_Dia data={dadoBack.Cont_Dia} />
              <Cont_Ling_Tempo data={dadoBack.Cont_Ling_Tempo} />
              <Ling_Rank data={dadoBack.Ling_Rank} />
              <Cont_Tags data={dadoBack.Cont_Tags} />
              <Cont_Tags_Tempo data={dadoBack.Cont_Tags_Tempo} />
              <div className="lg:col-span-2">
                <Tag_Ling_Rank data={dadoBack.Tag_Ling_Rank} />
              </div>
            </div>
            <ConsultaDinamica username={username} opcoes={dadoBack} />
          </div>
        )}
      </div>
    </div>
  )
}

export default App

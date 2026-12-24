import { useEffect, useState } from 'react'
import { useChart } from '../i18n'
import { Tempo_Tag_Ling_Rank, type Analise } from './Charts/Tempo_Tag_Ling_Rank'

type Opcoes = {
  Cont_Tempo: { periodo: string | null }[]
  Cont_Linguagem: { language: string }[]
  Cont_Rank: { rank: number | null }[]
  Cont_Tags: { tag_name: string }[]
}

type Filtros = Partial<Record<'periodo' | 'language' | 'rank' | 'tag', string>>

export function ConsultaDinamica({ username, opcoes }: { username: string, opcoes: Opcoes }) {
  const { t, period } = useChart()
  const [filtros, setFiltros] = useState<Filtros>({})
  const [resultado, setResultado] = useState<Analise | 'loading' | 'error'>('loading')

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    async function consultar() {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/pesquisar/dinamica`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal,
          body: JSON.stringify({
            username,
            filtros: { ...filtros, rank: filtros.rank ? Number(filtros.rank) : undefined },
          }),
        })
        if (!response.ok) throw new Error(response.statusText)
        const { conDin } = await response.json()
        if (!signal.aborted) setResultado(conDin)
      } catch {
        if (!signal.aborted) setResultado('error')
      }
    }
    void consultar()
    return () => controller.abort()
  }, [username, filtros])

  const campos = {
    periodo: opcoes.Cont_Tempo.flatMap(({ periodo }) => periodo ? [periodo] : []),
    language: opcoes.Cont_Linguagem.map(item => item.language).sort(),
    rank: opcoes.Cont_Rank.flatMap(({ rank }) => rank && rank >= 1 && rank <= 8 ? [String(rank)] : []),
    tag: opcoes.Cont_Tags.map(item => item.tag_name),
  }

  return (
    <section className="rounded-lg border border-[#303136] bg-[#222327] p-4 sm:p-5 text-white">
      <h2 className="mb-2 text-base font-semibold">{t('analysis')}</h2>
      <p className="mb-5 text-[13px] text-[#B8B8BF]">{t('overview')}</p>
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(campos) as (keyof Filtros)[]).map(campo => (
          <label key={campo} className="min-w-0 text-[13px] text-[#D1D1D6]">
            {t(campo)}
            <select
              className="mt-1 block w-full min-h-11 rounded-lg text-base sm:text-sm border border-[#34353A] bg-[#16171B] p-2 text-white"
              value={filtros[campo] ?? ''}
              onChange={event => {
                setResultado('loading')
                setFiltros({ ...filtros, [campo]: event.target.value || undefined })
              }}
            >
              <option value="">{t('all')}</option>
              {campos[campo].map(value => (
                <option key={value} value={value}>
                  {campo === 'periodo' ? period(value) : campo === 'rank' ? t('kyu', { value }) : value}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {typeof resultado === 'string' || !resultado.total
        ? <p role="status">{t(typeof resultado === 'string' ? resultado : 'empty')}</p>
        : <Tempo_Tag_Ling_Rank data={resultado} />}
    </section>
  )
}

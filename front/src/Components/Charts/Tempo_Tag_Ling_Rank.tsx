import { useChart } from '../../i18n';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  LabelList,
} from 'recharts';

import { getRankColor } from '../../utils/rankColors';

export type Analise = {
  total: number;
  averageRank: number | null;
  Cont_Tempo: { periodo: string | null; count: number }[];
  Cont_Rank: { rank: number; count: number }[];
  Cont_Tags: { tag_name: string; count: number }[];
};

export const Tempo_Tag_Ling_Rank = ({ data }: { data: Analise }) => {
  const { t, count, decimal, period } = useChart();
  const { total, averageRank, Cont_Tempo: contTempo, Cont_Rank: contRank, Cont_Tags: tagData } = data;

  // Distribuição dos oito kyus
  const rankData = Array.from(
    { length: 8 },
    (_, index) => {

      const rank = 8 - index;

      return {
        rank,
        name: t('kyu', { value: rank }),

        count: contRank
          .filter((item) => Math.abs(item.rank) === rank)
          .reduce((acc, item) => acc + item.count, 0),

        fill: getRankColor(rank),
      };
    }
  );

  // Total de resoluções classificadas por kyu
  const rankTotal = rankData.reduce(
    (acc, item) => acc + item.count, 0
  );

  const maxTag = Math.max(
    1,
    ...tagData.map((item) => item.count)
  );

  return (
    <div className="w-full">

      {/* Indicadores gerais */}
      <div className="mb-6 flex items-center gap-10">

        <div>
          <p className="mb-1 text-xs text-[#96969E]">
            {t('completed')}
          </p>

          <span className="text-2xl font-bold text-white">
            {count(total)}
          </span>
        </div>

        <div>
          <p className="mb-1 text-xs text-[#96969E]">
            {t('average')}
          </p>

          <span className="text-2xl font-bold text-white">
            {averageRank !== null
              ? decimal(averageRank)
              : '—'}
          </span>
        </div>

      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Evolução mensal */}
        <div className="min-w-0">

          <h3 className="mb-4 text-sm font-semibold text-white">
            {t('monthly')}
          </h3>

          <div className="h-[250px] w-full">

            <ResponsiveContainer width="100%" height="100%">

              <BarChart
                data={contTempo}
                margin={{
                  top: 20,
                  right: 10,
                  left: -15,
                  bottom: 5,
                }}
              >

                <CartesianGrid
                  stroke="#34353A"
                  vertical={false}
                />

                <XAxis
                  dataKey="periodo" tickFormatter={period}
                  tick={{ fontSize: 11 }}
                  stroke="#96969E"
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis tickFormatter={count}
                  allowDecimals={false}
                  tick={{ fontSize: 11 }}
                  stroke="#96969E"
                  tickLine={false}
                  axisLine={false}
                />

                <Tooltip formatter={count} labelFormatter={period}
                  cursor={{ fill: '#ffffff08' }}
                  contentStyle={{
                    backgroundColor: '#16171B',
                    border: '1px solid #34353A',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: '#FFFFFF' }}
                  itemStyle={{ color: '#669DF6' }}
                />

                <Bar
                  dataKey="count"
                  name={t('katas')}
                  fill="#669DF6"
                  maxBarSize={45}
                  radius={[2, 2, 0, 0]}
                >
                  <LabelList formatter={count}
                    dataKey="count"
                    position="top"
                    fill="#D1D1D6"
                    fontSize={11}
                  />
                </Bar>

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

        {/* Distribuição de dificuldade */}
        <div className="min-w-0">

          <h3 className="mb-4 text-sm font-semibold text-white">
            {t('difficulty')}
          </h3>

          <div className="flex flex-col items-center gap-3 sm:flex-row">

            <div className="relative h-[250px] w-full sm:w-1/2">

              <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                  <Pie
                    data={rankData}
                    dataKey="count"
                    nameKey="name"
                    innerRadius="58%"
                    outerRadius="88%"
                    stroke="none"
                    startAngle={90}
                    endAngle={-270}
                  />

                  <Tooltip formatter={count}
                    contentStyle={{
                      backgroundColor: '#16171B',
                      border: '1px solid #34353A',
                      borderRadius: '8px',
                    }}
                    itemStyle={{ color: '#FFFFFF' }}
                  />

                </PieChart>

              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

                <span className="text-2xl font-bold text-white">
                  {count(rankTotal)}
                </span>

                <span className="text-xs text-[#96969E]">
                  {t('katas')}
                </span>

              </div>

            </div>

            {/* Legenda dos ranks */}
            <div className="flex w-full flex-col gap-3 sm:w-1/2">

              {rankData.map((item) => (
                <div
                  key={item.rank}
                  className="flex items-center justify-between gap-2 text-xs"
                >

                  <div className="flex items-center gap-2">

                    <span
                      className="h-3 w-3 rounded-sm"
                      style={{ backgroundColor: item.fill }}
                    />

                    <span className="whitespace-nowrap text-white">
                      {item.name}
                    </span>

                  </div>

                  <span className="whitespace-nowrap text-[#96969E]">
                    {count(item.count)} · {
                      rankTotal > 0
                        ? Math.round(
                            item.count / rankTotal * 100
                          )
                        : 0
                    }%
                  </span>

                </div>
              ))}

            </div>

          </div>

        </div>

      </div>

      {/* Tags praticadas */}
      <div className="mt-8">

        <h3 className="mb-5 text-sm font-semibold text-white">
          {t('practiced')}
        </h3>

        <div className="max-w-md space-y-4">
          {!tagData.length && <span className="text-xs text-[#96969E]">{t('noData')}</span>}

          {tagData.map((item) => (

            <div
              key={item.tag_name}
              className="flex items-center gap-3"
            >

              <span className="w-24 shrink-0 text-xs text-[#D1D1D6]">
                {item.tag_name}
              </span>

              <div className="h-3 flex-1 overflow-hidden rounded-sm bg-[#303136]">

                <div
                  className="h-full rounded-sm bg-[#669DF6]"
                  style={{
                    width: `${item.count / maxTag * 100}%`,
                  }}
                />

              </div>

              <span className="w-8 text-right text-xs text-[#D1D1D6]">
                {count(item.count)}
              </span>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
};
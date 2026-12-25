import { useState } from 'react';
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
  const [chartWidth, setChartWidth] = useState(0);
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
      <div className="mb-6 flex flex-wrap items-center gap-4 sm:gap-10">

        <div>
          <p className="mb-1 text-[13px] text-[#B8B8BF]">
            {t('completed')}
          </p>

          <span className="text-[28px] leading-tight font-bold text-white">
            {count(total)}
          </span>
        </div>

        <div>
          <p className="mb-1 text-[13px] text-[#B8B8BF]">
            {t('average')}
          </p>

          <span className="text-[28px] leading-tight font-bold text-white">
            {averageRank !== null
              ? decimal(averageRank)
              : '—'}
          </span>
        </div>

      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Evolução mensal */}
        <div className="min-w-0">

          <h3 className="mb-4 text-base font-semibold text-white">
            {t('monthly')}
          </h3>

          <div className="h-[280px] sm:h-[320px] w-full">

            <ResponsiveContainer width="100%" height="100%" onResize={setChartWidth}>

              <BarChart
                data={contTempo}
                margin={{
                  top: 20,
                  right: 16,
                  left: -4,
                  bottom: 5,
                }}
              >

                <CartesianGrid
                  stroke="#34353A"
                  vertical={false}
                />

                <XAxis
                  minTickGap={14}
                  dataKey="periodo" tickFormatter={period}
                  tick={{ fontSize: 12 }}
                  stroke="#B8B8BF"
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis tickFormatter={count}
                  allowDecimals={false}
                  tick={{ fontSize: 12 }}
                  stroke="#B8B8BF"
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
                  {contTempo.length * 36 <= chartWidth - 72 && (
                    <LabelList formatter={count}
                      dataKey="count"
                      position="top"
                      fill="#D1D1D6"
                      fontSize={12}
                    />
                  )}
                </Bar>

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

        {/* Distribuição de dificuldade */}
        <div className="min-w-0">

          <h3 className="mb-4 text-base font-semibold text-white">
            {t('difficulty')}
          </h3>

          <div className="flex flex-col items-center gap-3 sm:flex-row">

            <div className="relative h-[280px] sm:h-[320px] w-full sm:w-1/2">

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

                <span className="text-[28px] leading-tight font-bold text-white">
                  {count(rankTotal)}
                </span>

                <span className="text-[13px] text-[#B8B8BF]">
                  {t('katas')}
                </span>

              </div>

            </div>

            {/* Legenda dos ranks */}
            <div className="flex w-full flex-col gap-3 sm:w-1/2">

              {rankData.map((item) => (
                <div
                  key={item.rank}
                  className="flex items-center justify-between gap-2 text-[13px]"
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

                  <span className="whitespace-nowrap text-[#B8B8BF]">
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

        <h3 className="mb-5 text-base font-semibold text-white">
          {t('practiced')}
        </h3>

        <div className="max-w-md space-y-4">
          {!tagData.length && <span className="text-[13px] text-[#B8B8BF]">{t('noData')}</span>}

          {tagData.map((item) => (

            <div
              key={item.tag_name}
              className="flex items-center gap-3"
            >

              <span className="w-24 shrink-0 text-[13px] text-[#D1D1D6]">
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

              <span className="w-8 text-right text-[13px] text-[#D1D1D6]">
                {count(item.count)}
              </span>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
};
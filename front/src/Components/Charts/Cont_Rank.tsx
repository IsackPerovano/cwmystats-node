import { useChart } from '../../i18n';
import {
  PieChart,
  Pie,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

import { getRankColor } from '../../utils/rankColors';

type Props = {
  data: {
    rank: number;
    count: number;
  }[];
};

export const Cont_Rank = ({ data }: Props) => {
  const { t, count } = useChart();

  const total = data.reduce(
    (acc, item) => acc + item.count, 0
  );

    const sortedData = [...data]
        .sort((a, b) => Math.abs(b.rank) - Math.abs(a.rank))
        .map((item) => ({
            ...item,
            fill: getRankColor(item.rank),
        }));

  return (
    <div className="w-full rounded-lg border border-[#303136] bg-[#222327] p-4 sm:p-5">

      <h2 className="mb-2 text-base font-semibold text-white">
        {t('difficulty')}
      </h2>

      <span className="text-[13px] text-[#B8B8BF]">
        {t('byRank')}
      </span>

      <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">

        {/* Gráfico */}
        <div className="relative h-[260px] sm:h-[300px] w-full sm:w-3/5">

          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={sortedData}
                dataKey="count"
                nameKey="rank"
                innerRadius="58%"
                outerRadius="85%"
                stroke="none"
                startAngle={90}
                endAngle={-270}
                />

              <Tooltip
                labelStyle={{ color: '#FFFFFF' }}
                contentStyle={{
                  backgroundColor: '#16171B',
                  border: '1px solid #34353A',
                  borderRadius: '8px',
                }}
                itemStyle={{ color: '#FFFFFF' }}
                formatter={(value, name) => [
                  count(value),
                  Number(name) ? t('kyu', { value: Math.abs(Number(name)) }) : t('unranked'),
                ]}
              />

            </PieChart>
          </ResponsiveContainer>

          {/* Total central */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

            <span className="text-[28px] leading-tight font-bold text-white">
              {count(total)}
            </span>

            <span className="text-[13px] text-[#B8B8BF]">
              {t('katas')}
            </span>

          </div>
        </div>

        {/* Legenda */}
        <div className="flex w-full flex-col gap-3 sm:w-2/5">

          {Array.from({ length: 8 }, (_, index) => 8 - index)
            .map((rank) => (
              <div
                key={rank}
                className="flex items-center gap-2 text-[13px]"
              >
                <span
                  className="h-3 w-3 rounded-sm"
                  style={{
                    backgroundColor: getRankColor(rank),
                  }}
                />

                <span className="text-white">
                  {t('kyu', { value: rank })}
                </span>
              </div>
            ))}

        </div>

      </div>
    </div>
  );
};
import { useChart } from '../../i18n';
import {
  PieChart,
  Pie,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

import { getLanguageColor } from '../../utils/languageColors';

type Props = {
  data: {
    language: string;
    count: number;
  }[];
};

export const Cont_Linguagem = ({ data }: Props) => {
  const { t, count } = useChart();

  const total = data.reduce(
    (acc, item) => acc + item.count, 0
  );

  const chartData = data.map((item) => ({
  ...item,
  fill: getLanguageColor(item.language),
}));

  return (
    <div className="w-full rounded-lg border border-[#303136] bg-[#222327] p-4 sm:p-5">

      <h2 className="mb-4 text-base font-semibold text-white">
        {t('languages')}
      </h2>

      <div className="flex flex-col items-center gap-4 sm:flex-row">

        {/* Gráfico */}
        <div className="relative h-[260px] sm:h-[300px] w-full sm:w-1/2">

          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="count"
                nameKey="language"
                innerRadius="58%"
                outerRadius="85%"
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
        <div className="flex w-full flex-col gap-3 sm:w-1/2">

          {data.map((item) => (
            <div
              key={item.language}
              className="flex items-center justify-between gap-3 text-[13px]"
            >
              <div className="flex items-center gap-2">

                <span
                  className="h-3 w-3 rounded-sm"
                  style={{
                    backgroundColor: getLanguageColor(item.language),
                  }}
                />

                <span className="text-white">
                  {item.language}
                </span>

              </div>

              <span className="whitespace-nowrap text-[#B8B8BF]">
                {count(item.count)} · {
                  total > 0
                    ? Math.round((item.count / total) * 100)
                    : 0
                }%
              </span>

            </div>
          ))}

        </div>

      </div>
    </div>
  );
};
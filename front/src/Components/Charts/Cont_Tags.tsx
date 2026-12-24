import { useChart } from '../../i18n';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

type Props = {
  data: {
    tag_name: string;
    count: number;
  }[];
};

export const Cont_Tags = ({ data }: Props) => {
  const { t, count } = useChart();

  // Seleciona as 6 tags mais praticadas
  const chartData = [...data]
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return (
    <div className="w-full rounded-lg border border-[#303136] bg-[#222327] p-4">

      <h2 className="mb-2 text-sm font-semibold text-white">
        {t('topics')}
      </h2>

      <p className="mb-4 text-xs text-[#96969E]">
        {t('byTag')}
      </p>

      <div className="h-[250px] w-full">

        <ResponsiveContainer width="100%" height="100%">

          <RadarChart
            data={chartData}
            cx="50%"
            cy="50%"
            outerRadius="65%"
          >

            <PolarGrid
              stroke="#3B3C42"
            />

            <PolarAngleAxis
              dataKey="tag_name"
              tick={{
                fill: '#D1D1D6',
                fontSize: 11,
              }}
            />

            <PolarRadiusAxis
              domain={[0, 'auto']}
              tick={false}
              axisLine={false}
            />

            <Radar
              name={t('katas')}
              dataKey="count"
              stroke="#669DF6"
              fill="#669DF6"
              fillOpacity={0.25}
              strokeWidth={2}
              dot={{
                r: 3,
                fill: '#669DF6',
              }}
            />

            <Tooltip formatter={count}
              contentStyle={{
                backgroundColor: '#16171B',
                border: '1px solid #34353A',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#FFFFFF' }}
              itemStyle={{ color: '#669DF6' }}
            />

          </RadarChart>

        </ResponsiveContainer>

      </div>

      {/* Contagem de cada tag */}
      <div className="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-2">

        {chartData.map((item) => (
          <span
            key={item.tag_name}
            className="text-xs text-[#96969E]"
          >
            {item.tag_name}: {count(item.count)}
          </span>
        ))}

      </div>

    </div>
  );
};
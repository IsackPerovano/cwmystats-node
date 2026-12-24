import { useState } from 'react';
import { useChart } from '../../i18n';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
  LabelList,
} from 'recharts';

type Props = {
  data: {
    periodo: string;
    count: number;
  }[];
};

export const Cont_Tempo = ({ data }: Props) => {
  const [chartWidth, setChartWidth] = useState(0);
  const { t, count, period } = useChart();
  return (
    <div className="w-full rounded-lg border border-[#303136] bg-[#222327] p-4 sm:p-5">

      <h2 className="mb-4 text-base font-semibold text-white">
        {t('monthly')}
      </h2>

      <span className="text-[13px] text-[#B8B8BF]">
        {t('katas')}
      </span>

      <div className="h-[280px] sm:h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%" onResize={setChartWidth}>
          <BarChart
            data={data}
            margin={{ top: 20, right: 16, left: -4, bottom: 5 }}
          >
            <CartesianGrid
              stroke="#34353A"
              vertical={false}
            />

            <XAxis
              minTickGap={14}
              dataKey="periodo" tickFormatter={period}
              stroke="#B8B8BF"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12 }}
            />

            <YAxis tickFormatter={count}
              stroke="#B8B8BF"
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              tick={{ fontSize: 12 }}
            />

            <Tooltip formatter={count} labelFormatter={period}
              cursor={{ fill: '#ffffff08' }}
              contentStyle={{
                backgroundColor: '#16171B',
                border: '1px solid #34353A',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#FFFFFF' }}
              itemStyle={{ color: '#CC5833' }}
            />

            <Bar
              dataKey="count"
              name={t('katas')}
              fill="#CC5833"
              radius={[2, 2, 0, 0]}
              maxBarSize={50}
            >
              {data.length * 36 <= chartWidth - 72 && (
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
  );
};
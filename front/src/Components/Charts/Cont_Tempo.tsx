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
  const { t, count, period } = useChart();
  return (
    <div className="w-full rounded-lg border border-[#303136] bg-[#222327] p-4">

      <h2 className="mb-4 text-sm font-semibold text-white">
        {t('monthly')}
      </h2>

      <span className="text-xs text-[#96969E]">
        {t('katas')}
      </span>

      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 20, right: 10, left: -15, bottom: 5 }}
          >
            <CartesianGrid
              stroke="#34353A"
              vertical={false}
            />

            <XAxis
              dataKey="periodo" tickFormatter={period}
              stroke="#96969E"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11 }}
            />

            <YAxis tickFormatter={count}
              stroke="#96969E"
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              tick={{ fontSize: 11 }}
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
  );
};
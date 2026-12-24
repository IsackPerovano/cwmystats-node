import { useChart } from '../../i18n';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Legend,
} from 'recharts';

type Props = {
  data: {
    periodo: string;
    tag_name: string;
    count: number;
  }[];
};

const COLORS = [
  '#669DF6',
  '#FF9848',
  '#69D17C',
  '#ED85B6',
  '#EAC54F',
  '#9290D5',
];

export const Cont_Tags_Tempo = ({ data }: Props) => {
  const { t, count, decimal, period } = useChart();

  // Identifica os períodos
  const periods = [...new Set(
    data.map((item) => item.periodo)
  )];

  // Calcula o total de ocorrências de cada tag
  const tagTotals: Record<string, number> = {};

  data.forEach((item) => {
    tagTotals[item.tag_name] =
      (tagTotals[item.tag_name] ?? 0) + item.count;
  });

  // Seleciona as seis tags mais praticadas
  const tags = Object.keys(tagTotals)
    .sort((a, b) => tagTotals[b] - tagTotals[a])
    .slice(0, 6);

  const hasOthers = Object.keys(tagTotals).length > tags.length;

  const series = tags.map((tag, index) => ({
    name: tag,
    key: `tag_${index}`,
    color: COLORS[index],
  }));

  if (hasOthers) {
    series.push({
      name: t('others'),
      key: 'others',
      color: '#96969E',
    });
  }

  // Agrupa e transforma os valores em porcentagens
  const chartData = periods.map((periodo) => {

    const row: Record<string, string | number> = {
      periodo,
      others: 0,
    };

    series.forEach((item) => {
      row[item.key] = 0;
    });

    const monthData = data.filter(
      (item) => item.periodo === periodo
    );

    const total = monthData.reduce(
      (acc, item) => acc + item.count, 0
    );

    monthData.forEach((item) => {

      const index = tags.indexOf(item.tag_name);

      const key = index >= 0
        ? `tag_${index}`
        : 'others';

      row[key] = Number(row[key]) + item.count;
    });

    series.forEach((item) => {
      row[item.key] = total > 0
        ? (Number(row[item.key]) / total) * 100
        : 0;
    });

    return row;
  });

  return (
    <div className="w-full rounded-lg border border-[#303136] bg-[#222327] p-4">

      <h2 className="mb-2 text-sm font-semibold text-white">
        {t('topicsTime')}
      </h2>

      <p className="mb-4 text-xs text-[#96969E]">
        {t('topicsMonth')}
      </p>

      <div className="h-[280px] w-full">

        <ResponsiveContainer width="100%" height="100%">

          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -10, bottom: 5 }}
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

            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickFormatter={(value) => `${count(value)}%`}
              stroke="#96969E"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11 }}
            />

            <Tooltip labelFormatter={period}
              contentStyle={{
                backgroundColor: '#16171B',
                border: '1px solid #34353A',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#FFFFFF' }}
              formatter={(value) =>
                `${decimal(Number(value))}%`
              }
            />

            <Legend
              iconType="square"
              iconSize={10}
              wrapperStyle={{
                fontSize: '11px',
                paddingTop: '10px',
              }}
            />

            {series.map((item) => (
              <Area
                key={item.key}
                type="linear"
                dataKey={item.key}
                name={item.name}
                stackId="tags"
                stroke={item.color}
                fill={item.color}
                fillOpacity={0.85}
              />
            ))}

          </AreaChart>

        </ResponsiveContainer>

      </div>
    </div>
  );
};
import { useChart } from '../../i18n';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Legend,
  LabelList,
} from 'recharts';

import { getLanguageColor } from '../../utils/languageColors';

type Props = {
  data: {
    periodo: string;
    language: string;
    count: number;
  }[];
};

export const Cont_Ling_Tempo = ({ data }: Props) => {
  const { t, count, period } = useChart();

  // Identifica todas as linguagens utilizadas
  const languages = [...new Set(
    data.map((item) => item.language)
  )];

  // Identifica todos os períodos
  const periods = [...new Set(
    data.map((item) => item.periodo)
  )];

  // Agrupa as linguagens por período
  const chartData = periods.map((periodo) => {

    const row: Record<string, string | number> = {
      periodo,
      total: 0,
    };

    languages.forEach((language) => {
      row[language] = 0;
    });

    data
      .filter((item) => item.periodo === periodo)
      .forEach((item) => {
        row[item.language] =
          Number(row[item.language]) + item.count;

        row.total = Number(row.total) + item.count;
      });

    return row;
  });

  return (
    <div className="w-full rounded-lg border border-[#303136] bg-[#222327] p-4">

      <h2 className="mb-2 text-sm font-semibold text-white">
        {t('languagesTime')}
      </h2>

      <p className="mb-4 text-xs text-[#96969E]">
        {t('languagesMonth')}
      </p>

      <span className="text-xs text-[#96969E]">
        {t('katas')}
      </span>

      <div className="h-[280px] w-full">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart
            data={chartData}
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
            />

            <Legend
              iconType="square"
              iconSize={10}
              wrapperStyle={{
                fontSize: '11px',
                paddingTop: '10px',
              }}
            />

            {languages.map((language, index) => (

              <Bar
                key={language}
                dataKey={language}
                name={language}
                stackId="languages"
                fill={getLanguageColor(language)}
                maxBarSize={50}
              >

                {index === languages.length - 1 && (
                  <LabelList formatter={count}
                    dataKey="total"
                    position="top"
                    fill="#D1D1D6"
                    fontSize={11}
                  />
                )}

              </Bar>

            ))}

          </BarChart>

        </ResponsiveContainer>

      </div>
    </div>
  );
};
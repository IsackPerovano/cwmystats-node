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
  const [chartWidth, setChartWidth] = useState(0);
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
    <div className="w-full rounded-lg border border-[#303136] bg-[#222327] p-4 sm:p-5">

      <h2 className="mb-2 text-base font-semibold text-white">
        {t('languagesTime')}
      </h2>

      <p className="mb-4 text-[13px] text-[#B8B8BF]">
        {t('languagesMonth')}
      </p>

      <span className="text-[13px] text-[#B8B8BF]">
        {t('katas')}
      </span>

      <div className="min-h-[320px] sm:min-h-[360px] w-full" style={{ height: 260 + Math.ceil(languages.length / 3) * 26 }}>

        <ResponsiveContainer width="100%" height="100%" onResize={setChartWidth}>

          <BarChart
            data={chartData}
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
            />

            <Legend
              iconType="square"
              iconSize={10}
              wrapperStyle={{
                fontSize: '13px',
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

                {index === languages.length - 1 && periods.length * 36 <= chartWidth - 72 && (
                  <LabelList formatter={count}
                    dataKey="total"
                    position="top"
                    fill="#D1D1D6"
                    fontSize={12}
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
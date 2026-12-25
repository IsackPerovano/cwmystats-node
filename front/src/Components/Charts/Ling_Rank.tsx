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
} from 'recharts';

import { getRankColor } from '../../utils/rankColors';

type Props = {
  data: {
    rank: number;
    language: string;
    count: number;
  }[];
};

export const Ling_Rank = ({ data }: Props) => {
  const { t, count } = useChart();

  const languages = [...new Set(
    data.map((item) => item.language)
  )];

  // Agrupa os ranks em quatro categorias por linguagem
  const chartData = languages.map((language) => {

    const row = {
      language,
      beginner: 0,
      intermediate: 0,
      advanced: 0,
      expert: 0,
    };

    data
      .filter((item) => item.language === language)
      .forEach((item) => {

        const rank = Math.abs(item.rank);

        if (rank === 8 || rank === 7) {
          row.beginner += item.count;

        } else if (rank === 6 || rank === 5) {
          row.intermediate += item.count;

        } else if (rank === 4 || rank === 3) {
          row.advanced += item.count;

        } else if (rank === 2 || rank === 1) {
          row.expert += item.count;
        }
      });

    return row;
  });

  return (
    <div className="w-full rounded-lg border border-[#303136] bg-[#222327] p-4 sm:p-5">

      <h2 className="mb-2 text-base font-semibold text-white">
        {t('difficultyLanguage')}
      </h2>

      <p className="mb-4 text-[13px] text-[#B8B8BF]">
        {t('byLanguageRank')}
      </p>

      <span className="text-[13px] text-[#B8B8BF]">
        {t('katas')}
      </span>

      <div className="h-[320px] sm:h-[360px] w-full">
        <ResponsiveContainer width="100%" height="100%">

          <BarChart
            data={chartData}
            barGap={2}
            barCategoryGap="20%"
            margin={{ top: 15, right: 16, left: -4, bottom: 5 }}
          >

            <CartesianGrid
              stroke="#34353A"
              vertical={false}
            />

            <XAxis
              minTickGap={14}
              dataKey="language"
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

            <Tooltip formatter={count}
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

            <Bar
              dataKey="beginner"
              name={t('kyu', { value: '8–7' })}
              fill={getRankColor(8)}
              maxBarSize={30}
            />

            <Bar
              dataKey="intermediate"
              name={t('kyu', { value: '6–5' })}
              fill={getRankColor(6)}
              maxBarSize={30}
            />

            <Bar
              dataKey="advanced"
              name={t('kyu', { value: '4–3' })}
              fill={getRankColor(4)}
              maxBarSize={30}
            />

            <Bar
              dataKey="expert"
              name={t('kyu', { value: '2–1' })}
              fill={getRankColor(2)}
              maxBarSize={30}
            />

          </BarChart>

        </ResponsiveContainer>
      </div>
    </div>
  );
};
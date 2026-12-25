import { useChart } from '../../i18n';
type Props = {
  data: {
    language: string;
    tag_name: string;
    rank: number;
    count: number;
  }[];
};

// Define a intensidade da cor conforme o kyu médio
const getHeatColor = (average: number) => {

  const intensity = (8 - average) / 7;

  return `rgba(102, 157, 246, ${0.15 + intensity * 0.75})`;
};

export const Tag_Ling_Rank = ({ data }: Props) => {
  const { t, decimal } = useChart();

  // Identifica as linguagens
  const languages = [...new Set(
    data.map((item) => item.language)
  )];

  // Calcula a quantidade de ocorrências de cada tag
  const tagTotals: Record<string, number> = {};

  data.forEach((item) => {
    tagTotals[item.tag_name] =
      (tagTotals[item.tag_name] ?? 0) + item.count;
  });

  // Seleciona as seis tags mais praticadas
  const tags = Object.keys(tagTotals)
    .sort((a, b) => tagTotals[b] - tagTotals[a])
    .slice(0, 6);

  // Calcula o kyu médio de cada linguagem e tag
  const getAverageRank = (language: string, tag: string) => {

    const filtered = data.filter((item) =>
      item.language === language &&
      item.tag_name === tag &&
      Math.abs(item.rank) >= 1 &&
      Math.abs(item.rank) <= 8
    );

    const total = filtered.reduce(
      (acc, item) => acc + item.count, 0
    );

    if (total === 0) {
      return null;
    }

    const sum = filtered.reduce(
      (acc, item) =>
        acc + Math.abs(item.rank) * item.count,
      0
    );

    return sum / total;
  };

  return (
    <div className="w-full rounded-lg border border-[#303136] bg-[#222327] p-4 sm:p-5">

      <h2 className="mb-2 text-base font-semibold text-white">
        {t('skills')}
      </h2>

      <p className="mb-4 text-[13px] text-[#B8B8BF]">
        {t('matrix')}
      </p>

      <div className="overflow-x-auto">

        <table className="w-full border-separate border-spacing-1">

          <thead>
            <tr>
              <th />

              {tags.map((tag) => (
                <th
                  key={tag}
                  className="min-w-[80px] [overflow-wrap:normal] px-1 pb-2 text-center text-[13px] font-normal text-[#B8B8BF]"
                >
                  {tag}
                </th>
              ))}

            </tr>
          </thead>

          <tbody>

            {languages.map((language) => (

              <tr key={language}>

                <td className="whitespace-nowrap pr-3 text-[13px] text-[#D1D1D6]">
                  {language}
                </td>

                {tags.map((tag) => {

                  const average = getAverageRank(language, tag);

                  return (
                    <td
                      key={tag}
                      title={
                        average !== null
                          ? `${language} · ${tag}: ${t('kyu', { value: decimal(average, 2) })}`
                          : t('noData')
                      }
                      className="h-11 rounded-sm text-center text-[13px] text-white"
                      style={{
                        backgroundColor: average !== null
                          ? getHeatColor(average)
                          : '#303136',
                      }}
                    >
                      {average !== null
                        ? decimal(average)
                        : '—'}
                    </td>
                  );
                })}

              </tr>

            ))}

          </tbody>
        </table>

      </div>

      {/* Legenda */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">

        <span className="text-[13px] text-[#B8B8BF]">
          {t('intensity')}
        </span>

        <div className="flex items-center gap-1">

          <span className="mr-1 text-[13px] text-[#B8B8BF]">
            {t('kyu', { value: 8 })}
          </span>

          {[8, 7, 6, 5, 4, 3, 2, 1].map((rank) => (
            <div
              key={rank}
              className="h-3 w-3 rounded-sm"
              style={{
                backgroundColor: getHeatColor(rank),
              }}
            />
          ))}

          <span className="ml-1 text-[13px] text-[#B8B8BF]">
            {t('kyu', { value: 1 })}
          </span>

        </div>

      </div>
    </div>
  );
};
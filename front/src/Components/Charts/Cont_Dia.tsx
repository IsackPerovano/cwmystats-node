import { useChart, dateKey } from '../../i18n';
type Props = {
  data: {
    periodo: string;
    count: number;
  }[];
};

const COLORS = [
  '#16171B',
  '#14532D',
  '#15803D',
  '#16A34A',
  '#22C55E',
];

const getActivityColor = (count: number) => {
  if (count === 0) return COLORS[0];
  if (count <= 2) return COLORS[1];
  if (count <= 5) return COLORS[2];
  if (count <= 10) return COLORS[3];

  return COLORS[4];
};

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export const Cont_Dia = ({ data }: Props) => {
  const { t, locale, count } = useChart();

  const activity = new Map(
    data.filter(item => item.periodo).map((item) => [
      dateKey(item.periodo),
      item.count,
    ])
  );

  const today = new Date();
  const start = new Date(today);

  // Encontra a segunda-feira da semana atual
  const dayOfWeek = (today.getDay() + 6) % 7;

  // Volta 11 semanas
  start.setDate(today.getDate() - dayOfWeek - 77);

  // Gera as 12 semanas
  const weeks = Array.from({ length: 12 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => {

      const date = new Date(start);

      date.setDate(start.getDate() + week * 7 + day);

      const periodo = formatDate(date);

      return {
        periodo,
        count: activity.get(periodo) ?? 0,
        future: periodo > formatDate(today),
      };
    })
  );

  const days = weeks[0].map((day, index) => index % 2 ? '' :
    new Date(day.periodo + 'T12:00:00').toLocaleDateString(locale, { weekday: 'short' }));

  return (
    <div className="w-full rounded-lg border border-[#303136] bg-[#222327] p-4">

      <h2 className="mb-2 text-sm font-semibold text-white">
        {t('daily')}
      </h2>

      <p className="mb-4 text-xs text-[#96969E]">
        {t('weeks')}
      </p>

      <div className="overflow-x-auto">

        <div className="flex min-w-[280px] gap-2">

          {/* Dias da semana */}
          <div className="grid grid-rows-7 gap-1">

            {days.map((day, index) => (
              <div
                key={index}
                className="flex items-center text-[10px] text-[#96969E]"
              >
                {day}
              </div>
            ))}

          </div>

          {/* Calendário */}
          <div className="grid flex-1 grid-cols-12 gap-1">

            {weeks.map((week, index) => (
              <div
                key={index}
                className="grid grid-rows-7 gap-1"
              >

                {week.map((day) => (
                  <div
                    key={day.periodo}
                    title={t('day', {
                      date: new Date(day.periodo + 'T12:00:00').toLocaleDateString(locale),
                      value: count(day.count),
                    })}
                    className="aspect-square rounded-[3px] transition-opacity hover:opacity-70"
                    style={{
                      backgroundColor: getActivityColor(day.count),
                      visibility: day.future ? 'hidden' : 'visible',
                    }}
                  />
                ))}

              </div>
            ))}

          </div>
        </div>

        {/* Legenda */}
        <div className="mt-3 flex items-center justify-end gap-1">

          <span className="mr-1 text-[10px] text-[#96969E]">
            {t('less')}
          </span>

          {COLORS.map((color) => (
            <div
              key={color}
              className="h-3 w-3 rounded-[2px]"
              style={{ backgroundColor: color }}
            />
          ))}

          <span className="ml-1 text-[10px] text-[#96969E]">
            {t('more')}
          </span>

        </div>

      </div>
    </div>
  );
};
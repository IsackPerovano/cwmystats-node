export const LANGUAGE_COLORS: Record<string, string> = {
  javascript: '#F7DF1E',
  typescript: '#669DF6',
  python: '#69D17C',
  php: '#9290D5',
  java: '#FF9848',
  c: '#A8B9CC',
  cpp: '#ED85B6',
  csharp: '#A855F7',
  ruby: '#EF4444',
  go: '#22D3EE',
  rust: '#CE7950',
  sql: '#EAC54F',
  shell: '#84CC16',
  kotlin: '#6366F1',
  swift: '#F97316',
};

export const getLanguageColor = (language: string) => {
  return LANGUAGE_COLORS[language.toLowerCase()] ?? '#96969E';
};
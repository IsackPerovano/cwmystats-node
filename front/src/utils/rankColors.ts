export const RANK_COLORS: Record<number, string> = {
  [-8]: '#D1D5DB',
  [-7]: '#A3A3A3',
  [-6]: '#FACC15',
  [-5]: '#EAB308',
  [-4]: '#0EA5E9',
  [-3]: '#2563EB',
  [-2]: '#8B5CF6',
  [-1]: '#A855F7',
};

export const getRankColor = (rank: number) => {
  return RANK_COLORS[-Math.abs(rank)] ?? '#96969E';
};
export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const formatSeconds = (value: number) => {
  if (!value || value <= 0) return '0s';
  if (value < 60) return `${Math.round(value)}s`;

  const totalMinutes = Math.floor(value / 60);
  const seconds = Math.round(value % 60);
  if (totalMinutes < 60) {
    return `${totalMinutes}min ${seconds}s`;
  }

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes > 0 ? `${hours}h ${minutes}min` : `${hours}h`;
};

export const formatSecondsCompact = (value: number) => {
  if (!value || value <= 0) return '0s';
  if (value < 60) return `${Math.round(value)}s`;

  const totalMinutes = Math.round(value / 60);
  if (totalMinutes < 60) return `${totalMinutes}m`;

  const hours = value / 3600;
  return hours >= 10 ? `${Math.round(hours)}h` : `${hours.toFixed(1).replace(/\.0$/, '')}h`;
};

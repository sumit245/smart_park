import { format, formatDistanceToNow, isToday, isTomorrow } from 'date-fns';

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (isToday(date)) return `Today, ${format(date, 'HH:mm')}`;
  if (isTomorrow(date)) return `Tomorrow, ${format(date, 'HH:mm')}`;
  return format(date, 'EEE dd MMM, HH:mm');
}

export function formatTime(dateString: string): string {
  return format(new Date(dateString), 'HH:mm');
}

export function formatRelative(dateString: string): string {
  return formatDistanceToNow(new Date(dateString), { addSuffix: true });
}

export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

export function formatCO2(kg: number): string {
  if (kg < 1) return `${Math.round(kg * 1000)} g`;
  return `${kg.toFixed(1)} kg`;
}

export function formatDateRange(from: string, until: string): string {
  const start = new Date(from);
  const end = new Date(until);
  if (isToday(start)) {
    return `Today ${format(start, 'HH:mm')} – ${format(end, 'HH:mm')}`;
  }
  return `${format(start, 'dd MMM HH:mm')} – ${format(end, 'HH:mm')}`;
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).replace(/_/g, ' ');
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

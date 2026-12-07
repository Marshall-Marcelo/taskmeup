import {
  differenceInCalendarDays,
  differenceInCalendarMonths,
  differenceInCalendarWeeks,
  differenceInCalendarYears,
  differenceInHours,
  differenceInMinutes,
  differenceInSeconds,
  format,
} from 'date-fns';

type date = string | number | Date;
type nullDate = string | number | Date | null;

export function formatHumanReadableDate(date: date) {
  return format(date, 'MMMM d, yyyy');
}

export function formatHumanReadableDateWithTime(date: date) {
  return format(date, 'MMMM d, yyyy p');
}

export function formatDeadline(dueDate: nullDate) {
  if (!dueDate) {
    return 'No due date';
  }

  const daysRemaining = differenceInCalendarDays(dueDate, new Date());

  if (daysRemaining < 0) {
    return `Late by ${Math.abs(daysRemaining)} days`;
  }

  if (daysRemaining === 0) {
    return 'Due Today';
  }

  if (daysRemaining === 1) {
    return 'Due Tomorrow';
  }

  return `Due in ${daysRemaining} day/s`;
}

export function notificationTimeDateDisplay(date: date) {
  const now = new Date();

  const seconds = differenceInSeconds(now, date);
  const minutes = differenceInMinutes(now, date);
  const hours = differenceInHours(now, date);
  const days = differenceInCalendarDays(now, date);
  const weeks = differenceInCalendarWeeks(now, date);
  const months = differenceInCalendarMonths(now, date);
  const years = differenceInCalendarYears(now, date);

  if (years > 0) return `${years}y`;
  if (months > 0) return `${months}mo`;
  if (weeks > 0) return `${weeks}w`;
  if (days > 0) return `${days}d`;
  if (hours > 0) return `${hours}h`;
  if (minutes > 0) return `${minutes}m`;

  return `${Math.max(seconds, 0)}s`;
}

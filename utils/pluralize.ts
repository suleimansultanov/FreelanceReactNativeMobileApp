/**
 * Utility functions for Russian language pluralization
 */

/**
 * Returns the correct Russian plural form based on number
 * @param count - the number
 * @param one - form for 1 (проект)
 * @param few - form for 2-4 (проекта)
 * @param many - form for 5-20, 0 (проектов)
 */
export function pluralize(count: number, one: string, few: string, many: string): string {
  const absCount = Math.abs(count);
  const lastTwo = absCount % 100;
  const lastOne = absCount % 10;

  if (lastTwo >= 11 && lastTwo <= 19) {
    return many;
  }

  if (lastOne === 1) {
    return one;
  }

  if (lastOne >= 2 && lastOne <= 4) {
    return few;
  }

  return many;
}

/**
 * Returns "X проект/проекта/проектов"
 */
export function pluralizeProjects(count: number): string {
  const form = pluralize(count, 'проект', 'проекта', 'проектов');
  return `${count} ${form}`;
}

/**
 * Returns "X отзыв/отзыва/отзывов"
 */
export function pluralizeReviews(count: number): string {
  const form = pluralize(count, 'отзыв', 'отзыва', 'отзывов');
  return `${count} ${form}`;
}

/**
 * Returns "X отклик/отклика/откликов"
 */
export function pluralizeBids(count: number): string {
  const form = pluralize(count, 'отклик', 'отклика', 'откликов');
  return `${count} ${form}`;
}

/**
 * Returns "X день/дня/дней"
 */
export function pluralizeDays(count: number): string {
  const form = pluralize(count, 'день', 'дня', 'дней');
  return `${count} ${form}`;
}

/**
 * Returns "X месяц/месяца/месяцев"
 */
export function pluralizeMonths(count: number): string {
  const form = pluralize(count, 'месяц', 'месяца', 'месяцев');
  return `${count} ${form}`;
}

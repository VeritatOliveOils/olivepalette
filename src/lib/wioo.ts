/**
 * Producers confirmed as Women in Olive Oil members.
 * Add a producer's id here after membership is confirmed with WIOO.
 */
export const WIOO_PRODUCER_IDS: string[] = [
  "2e157c02-a14e-4f8f-bb28-d01c346c19cd", // Olivia LaBomba
  "840f4bed-03ba-4540-897e-1c6fe0ad1610", // Darmmess
];

export function isWiooMember(producerId?: string | null): boolean {
  return !!producerId && WIOO_PRODUCER_IDS.includes(producerId);
}

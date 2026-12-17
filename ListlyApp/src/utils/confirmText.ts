/** True when the typed confirmation equals the required text after trimming. */
export function matchesConfirmationText(
  typed: string,
  confirmationText: string,
): boolean {
  return typed.trim() === confirmationText;
}

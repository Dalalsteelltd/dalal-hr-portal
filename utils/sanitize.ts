/**
 * Sanitize text input to prevent injection attacks.
 * Strips HTML tags, trims whitespace, limits length.
 */
export function sanitizeInput(input: string, maxLength: number = 2000): string {
  return input
    .replace(/<[^>]*>/g, "") // strip HTML tags
    .replace(/[<>]/g, "")    // remove angle brackets
    .trim()
    .slice(0, maxLength);
}

/**
 * Validate employee ID format: alphanumeric, 3-20 chars.
 */
export function isValidEmployeeId(id: string): boolean {
  return /^[A-Za-z0-9]{3,20}$/.test(id);
}

export function cleanText(text: string): string {
  if (!text) return '';

  return text
    // Replace null bytes and non-printable control characters
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    // Normalize excessive newlines to double newlines
    .replace(/\n{3,}/g, '\n\n')
    // Remove repetitive blank spaces
    .replace(/[ \t]{2,}/g, ' ')
    // Normalize unicode spaces
    .replace(/\u00A0/g, ' ')
    .trim();
}

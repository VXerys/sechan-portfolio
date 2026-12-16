const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const NUMBER_RUN = /\+?\d[\d\s().-]{7,}\d/g;

export function findEmails(text: string): string[] {
  return text.match(EMAIL) ?? [];
}

// Phone numbers and ID numbers have at least 10 digits; year ranges such as "2023 - 2027" have 8.
export function findPhoneLike(text: string): string[] {
  return (text.match(NUMBER_RUN) ?? []).filter((run) => run.replace(/\D/g, "").length >= 10);
}

// Masks emails and phone or ID numbers before a question or answer is stored (AC-123, BR-035). Addresses the
// site itself publishes stay readable so the owner can still see which answers pointed visitors to him.
export function maskPersonalData(text: string, keepEmails: string[] = []): string {
  const keep = new Set(keepEmails.map((email) => email.toLowerCase()));
  return text
    .replace(EMAIL, (match) => (keep.has(match.toLowerCase()) ? match : "[email]"))
    .replace(NUMBER_RUN, (match) => (match.replace(/\D/g, "").length >= 10 ? "[number]" : match));
}

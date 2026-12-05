// Простой типограф: короткие слова не висят в конце строки, слова через дефис не рвутся.
const NBSP = String.fromCharCode(0xa0);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function typo(text: string): string {
  return esc(text)
    .replace(/(?<=^|[\s(«])([а-яёА-ЯЁ]{1,2}) /g, `$1${NBSP}`)
    .replace(/ —/g, `${NBSP}—`)
    .replace(/([^\s<>]+-[^\s<>]+)/g, '<span class="whitespace-nowrap">$1</span>');
}

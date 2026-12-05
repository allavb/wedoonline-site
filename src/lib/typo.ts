// Простой типограф: короткие слова не висят в конце строки, слова через дефис не рвутся.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function typo(text: string): string {
  return esc(text)
    .replace(/(^|[\s(«])([а-яёА-ЯЁ]{1,2})\s/g, '$1$2 ')
    .replace(/\s—/g, ' —')
    .replace(/(\S+-\S+)/g, '<span class="whitespace-nowrap">$1</span>');
}

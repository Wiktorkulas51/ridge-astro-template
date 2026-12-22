// Twarde spacje po jednoliterowych spójnikach i przyimkach oraz między liczbą a jednostką,
// żeby nagłówki i akapity nie zostawiały sierot na końcu wiersza (polska typografia).
const SHORT_WORD = /(^|[\s(„"])([aiouwzAIOUWZ]|\d+[,.]?\d*)\s+/g;

export function keepShortWords(text: string): string {
  if (!text) return text;
  // Dwa przebiegi, bo dopasowania na siebie zachodzą („w 48 h”).
  return text.replace(SHORT_WORD, '$1$2 ').replace(SHORT_WORD, '$1$2 ');
}

const NUMBER_GROUP = /(\d)\s(\d{3})(?!\d)/g;
const NUMBER_UNIT = /(\d)\s+(h|zł|PLN|km|min|lat|dni|m²)(?=$|[\s.,)])/g;

/** Pełny zestaw dla treści z danych: krótkie słowa oraz liczby z jednostkami. */
export function noOrphans(text: string): string {
  return keepShortWords(text).replace(NUMBER_GROUP, "$1\u00a0$2").replace(NUMBER_UNIT, "$1\u00a0$2");
}

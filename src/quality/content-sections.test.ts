import fs from 'node:fs';
import path from 'node:path';
import { load } from 'cheerio';
import { describe, expect, it } from 'vitest';
import { defaultLocale, locales } from '../i18n/config';
import { routePath, type RouteId } from '../i18n/routes';

const distRoot = path.resolve('dist');
const hasBuild = fs.existsSync(distRoot);
// Każda strona składa się z innych komponentów Ridge, więc sprawdzamy jej własne selektory.
// Dane z JSON-a muszą trafić do HTML-a, a sekcje, których widok celowo nie pokazuje, mają swoje odpowiedniki.
type Kind = 'story' | 'notes' | 'service' | 'catalog' | 'cards';
const baseCases: { route: RouteId; dataFile: string; kind: Kind }[] = [
  { route: 'about', dataFile: 'about.json', kind: 'story' },
  { route: 'contact', dataFile: 'contact.json', kind: 'notes' },
  { route: 'service-two', dataFile: 'services-service-two.json', kind: 'service' },
  { route: 'service-three', dataFile: 'services-service-three.json', kind: 'service' },
  { route: 'service-one', dataFile: 'services-service-one.json', kind: 'service' },
  { route: 'services', dataFile: 'services.json', kind: 'catalog' },
  { route: 'work', dataFile: 'work.json', kind: 'cards' },
];
const pageCases = locales.flatMap((locale) => baseCases.map((item) => ({ ...item, locale, path: routePath(item.route, locale) })));

function getRenderedRoute(routePathname: string): string {
  return path.join(distRoot, ...routePathname.split('/').filter(Boolean), 'index.html');
}

// Składnik typografii zamienia spację po krótkim słowie na twardą spację (U+00A0). `\s` w JS obejmuje ją, więc wystarczy zwykła normalizacja.
const squeeze = (value: string) => value.replace(/\s+/g, ' ').trim();

type Section = { heading: string; body: string };
type PageData = {
  sections: Section[];
  intro: string[];
  scope: { title: string; items: string[] };
  materialsTable: { title: string; columns: string[]; rows: string[][] };
  faq: { title: string; items: { question: string; answer: string }[] };
  items: { town: string; title: string; scope: string; material: string; area: string; duration: string; year: string }[];
};

describe.skipIf(!hasBuild)('shared content sections rendered output', () => {
  it.each(pageCases)('$path renders JSON content in its Ridge components', ({ path: routePathname, locale, dataFile, kind }) => {
    const outputPath = getRenderedRoute(routePathname);
    // Tłumaczenie może jeszcze nie istnieć, wtedy strona renderuje się z języka domyślnego.
    const localePath = path.resolve('src/data', locale, 'pages', dataFile);
    const dataPath = fs.existsSync(localePath) ? localePath : path.resolve('src/data', defaultLocale, 'pages', dataFile);
    const pageData = JSON.parse(fs.readFileSync(dataPath, 'utf8')) as PageData;
    const $ = load(fs.readFileSync(outputPath, 'utf8'));

    expect(fs.existsSync(outputPath)).toBe(true);

    if (kind === 'story') {
      // O nas: każda sekcja to wiersz historii z nagłówkiem i akapitem.
      const rows = $('.rg-story__row');
      expect(rows).toHaveLength(pageData.sections.length);
      pageData.sections.forEach((section, index) => {
        const row = rows.eq(index);
        expect(squeeze(row.find('h2').text())).toBe(squeeze(section.heading));
        expect(squeeze(row.find('p').text())).toBe(squeeze(section.body));
      });
      return;
    }

    if (kind === 'notes') {
      // Kontakt: pierwsza notka to oględziny, po niej sekcje z JSON-a w tej samej kolejności.
      const notes = $('.rg-contact-notes > div');
      expect(notes).toHaveLength(pageData.sections.length + 1);
      pageData.sections.forEach((section, index) => {
        const note = notes.eq(index + 1);
        expect(squeeze(note.find('dt').text())).toBe(squeeze(section.heading));
        expect(squeeze(note.find('dd').text())).toBe(squeeze(section.body));
      });
      return;
    }

    if (kind === 'service') {
      // Strona usługi: intro, zakres prac, tabela materiałów i pytania zastępują dawne sekcje Ridgea.
      const intro = $('.rg-detail__intro p');
      expect(intro).toHaveLength(pageData.intro.length);
      pageData.intro.forEach((paragraph, index) => {
        expect(squeeze(intro.eq(index).text())).toBe(squeeze(paragraph));
      });

      expect(squeeze($('.rg-detail__scope h2').text())).toBe(squeeze(pageData.scope.title));
      const scopeItems = $('.rg-detail__scope li');
      expect(scopeItems).toHaveLength(pageData.scope.items.length);
      pageData.scope.items.forEach((item, index) => {
        expect(squeeze(scopeItems.eq(index).text())).toBe(squeeze(item));
      });

      const table = $('.rg-materials__table');
      expect(squeeze(table.find('thead th').map((_, node) => $(node).text()).get().join('|'))).toBe(
        pageData.materialsTable.columns.map(squeeze).join('|'),
      );
      const tableRows = table.find('tbody tr');
      expect(tableRows).toHaveLength(pageData.materialsTable.rows.length);
      pageData.materialsTable.rows.forEach((row, index) => {
        const cells = tableRows.eq(index).find('th, td').map((_, node) => squeeze($(node).text())).get();
        expect(cells).toEqual(row.map(squeeze));
      });

      const questions = $('.rg-faq__item');
      expect(questions).toHaveLength(pageData.faq.items.length);
      pageData.faq.items.forEach((item, index) => {
        const question = questions.eq(index);
        expect(squeeze(question.find('summary > span').first().text())).toBe(squeeze(item.question));
        expect(squeeze(question.find('p').text())).toBe(squeeze(item.answer));
      });
      return;
    }

    if (kind === 'catalog') {
      // Katalog usług: każdy dział ma opis z sekcji JSON-a w tej samej kolejności.
      const groups = $('.rg-group');
      expect(groups).toHaveLength(pageData.sections.length);
      pageData.sections.forEach((section, index) => {
        expect(squeeze(groups.eq(index).find('.rg-group__text').text())).toBe(squeeze(section.body));
      });
      return;
    }

    // Realizacje: każda pozycja to karta zlecenia z miejscowością, opisem i polami z wyceny.
    const cards = $('.rg-cards__grid .rg-card');
    expect(cards).toHaveLength(pageData.items.length);
    pageData.items.forEach((item, index) => {
      const card = cards.eq(index);
      expect(squeeze(card.find('.rg-card__place').text())).toBe(squeeze(`${item.town}, ${item.year}`));
      expect(squeeze(card.find('h2').text())).toBe(squeeze(item.title));
      expect(squeeze(card.find('.rg-card__scope').text())).toBe(squeeze(item.scope));
      const facts = card.find('.rg-card__facts dd').map((_, node) => squeeze($(node).text())).get();
      expect(facts).toEqual([item.material, item.area, item.duration].map(squeeze));
    });
  });
});

const legalCases = locales.flatMap((locale) =>
  (['cookies', 'privacy-policy', 'terms'] as const).map((route) => ({ locale, route, path: routePath(route, locale) })),
);

describe.skipIf(!hasBuild)('legal documents rendered output', () => {
  it.each(legalCases)('$path renders every section with company data filled in', ({ path: routePathname, locale, route }) => {
    const pageData = JSON.parse(fs.readFileSync(path.resolve('src/data', locale, 'pages', `${route}.json`), 'utf8')) as { body: string };
    const html = fs.readFileSync(getRenderedRoute(routePathname), 'utf8');
    const $ = load(html);
    const headings = pageData.body.split('\n').filter((line) => line.startsWith('## '));

    expect($('.legal-doc__body h2')).toHaveLength(headings.length);
    expect(html).not.toMatch(/\{\{[A-Z_]+\}\}/);
    expect($('.legal-doc__nav [aria-current="page"]')).toHaveLength(1);
  });
});

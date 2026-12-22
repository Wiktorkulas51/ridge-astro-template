# Ridge, free Astro template

**Industry:** Roofing company

Ridge is a website template for roofing and sheet metal companies, with a roof cross-section that explains each layer and its material, a roof cost estimator that turns the roof area, scope and material into a price range and working days, a map of recent jobs across the region and a process from the inspection to the handover. Slate ink, copper flashing and warm paper with condensed Bebas Neue headings give the website a sturdy, craftsman character.

[![Ridge homepage](docs/screenshot.webp)](https://webscale.pl/preview/ridge/)

- **Live preview:** https://webscale.pl/preview/ridge/
- **Template page:** https://webscale.pl/en/astro-templates/ridge/

Built with Astro, Tailwind CSS v4 and TypeScript. English is served at `/` and Polish at `/pl/`.

## What is included

- Hero with a rating, a free quote and an emergency call button
- Roof cross-section with the job and material of each layer
- Roof cost estimator with area, scope and material, showing a price range and working days
- Services with prices per square metre
- Map of recent jobs with scope, duration and material
- Written warranty band
- Process from the inspection to the handover with the time of each stage
- Service pages with a material table and FAQ with FAQPage structured data
- Customer reviews, to be replaced with genuine testimonials
- Contact section and quote form
- Polish and English versions
- Desktop, tablet and mobile layouts

## Run it in 3 steps

You need Node.js 22.12 or newer.

1. Download the ZIP from the **Code** menu, or clone the repository, and open the folder in a terminal.
2. Install the dependencies:

   ```bash
   npm ci
   ```

3. Start the local server and open the address shown in the terminal:

   ```bash
   npm run dev
   ```

`npm run build` writes the finished website to `dist/`. See [DEPLOYMENT.md](DEPLOYMENT.md) for hosting.

## Where to change the content

| What | Where |
| --- | --- |
| Company name, address, phone, e-mail | `src/data/<locale>/global/company.json` |
| Page titles and descriptions | `src/data/<locale>/global/seo.json` |
| Menu and footer | `src/data/<locale>/navigation/` |
| Homepage sections | `src/data/<locale>/sections/` |
| Subpages | `src/data/<locale>/pages/` |
| Photos | `public/images/` |
| Colors and fonts | `src/styles/`, start with `themes.css` and `tailwind-theme.css` |
| Website address and languages | `site.config.mjs` |

`<locale>` is `en` or `pl`. More details are in [CUSTOMIZATION.md](CUSTOMIZATION.md) and [CONTENT-GUIDE.md](CONTENT-GUIDE.md). If you work with an AI coding tool, start with [AI-QUICKSTART.md](AI-QUICKSTART.md).

The contact form does not send messages until you set `endpoint` in `src/data/<locale>/global/form-messages.json`.

## Replace before publishing

Everything in this template is fictional and must be replaced or verified before publication:

- Company name, address, phone number, e-mail address and social media links.
- Reviews, numbers, prices, team names and qualifications.
- Photographs. They are AI generated and show fictional people and places.
- Privacy policy, terms and cookie policy. Have a lawyer prepare or review them.
- Warranty terms for roofing work and certificates for roofing materials.

## Checks

```bash
npm run ai:check
npm run build
```

## License

Ridge is free for personal and commercial websites, including websites for your clients. You may not sell the template itself. See [LICENSE.md](LICENSE.md) for the full terms and [ASSETS-LICENSES.md](ASSETS-LICENSES.md) for images, fonts and icons.

The footer contains a link to [WebScale](https://webscale.pl/). We would appreciate it if you kept it, but you may remove it.

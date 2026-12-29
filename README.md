# Keystone Lite Legal: free one-page law firm website template

A fast, accessible, single-page HTML/CSS site for a small law firm or solo attorney: personal
injury, family law, wills and estates, real estate or business law, or any practice that
books consultations.
No framework, no build step: open `index.html`, change the words, upload the folder.

**Live preview:** https://stephen-psaradellis.github.io/law-firm-website-template/

Running a plumbing or HVAC business instead? The same layout with a trades
theme is [Keystone Lite](https://github.com/Stephen-Psaradellis/plumber-website-template). A dental
practice? [Keystone Lite Dental](https://github.com/Stephen-Psaradellis/dentist-website-template).
A cleaning service? [Keystone Lite Cleaning](https://github.com/Stephen-Psaradellis/cleaning-website-template).
A roofing company? [Keystone Lite Roofing](https://github.com/Stephen-Psaradellis/roofing-website-template).
An electrical contractor? [Keystone Lite Electrician](https://github.com/Stephen-Psaradellis/electrician-website-template).
A landscaping or lawn care company? [Keystone Lite Landscaping](https://github.com/Stephen-Psaradellis/landscaping-website-template).

## What you get (free, MIT)

- One home page with hero, six practice areas, a three-step how-it-works, why us, an
  urgent-help banner, client reviews, where you practise and a free-consultation call to action
- An attorney-advertising disclaimer line already in place (edit it to your state's rules)
- Sticky call bar on phones, so a customer is one tap from ringing you
- Light and dark mode (follows the visitor's system, plus a header toggle)
- LocalBusiness JSON-LD, Open Graph and Twitter Card tags, canonical URL
- Accessibility basics: skip link, landmarks, visible focus, reduced-motion support
- Retheme the whole site by editing the variables at the top of `assets/css/style.css`
- One small script (`assets/js/main.js`) for the mobile menu and the dark-mode toggle

## Quick start

1. Download this repository (Code > Download ZIP), unzip it, and open a terminal in the project folder.
2. Install dependencies and start the local server:

   ```powershell
   npm install
   npm start
   ```

3. Open http://localhost:3001 in a browser.
4. Edit `public/index.html` and replace the business name, phone number (`tel:` links too),
   service area, hours, services and reviews with your own.
5. Update the JSON-LD block in `<head>` with the same details, and point the
   canonical / Open Graph URLs at your domain.

The static page is in `public/index.html`, but using `npm start` is recommended because the
project also serves the consultation form and API routes.

## Upload to GitHub

Create a new repository on GitHub, then run these commands in the project folder. Replace
`YOUR-USERNAME` and `YOUR-REPOSITORY` with the repository URL you created:

```powershell
git remote set-url origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git branch -M main
git push -u origin main
```

Do not commit `.env` or real database credentials. The project currently uses GitHub Pages as
a static preview, while `npm start` is required for the Express server and database-backed
consultation form. Uploading to GitHub does not automatically make the database/API available.

## Need more pages?

Keystone Lite is the home page of **Keystone**, a 20-page template:

| | Lite (this repo) | Keystone |
|---|---|---|
| Home page | 1 (law firm) | 7 (plumbing/HVAC, dental, cleaning, law firm, roofing, electrician, landscaping) |
| Inner pages | none | Services, Service detail, About, Pricing, Reviews, FAQ, Contact, Booking, Blog, Blog post, Thank-you, Privacy, 404 |
| Colour presets | 1 | 7, one class each (plumbing, dental, cleaning, legal, roofing, electrician, landscaping) |
| Booking / consultation form | no | yes, with matter type, date and time window |
| Contact form | no | ready for Netlify Forms or Formspree |
| Pricing table with monthly/yearly toggle | no | yes |
| Extra schema (FAQPage, Service, BlogPosting, BreadcrumbList) | no | yes |
| sitemap.xml, HTML documentation | no | yes |
| Licence | MIT | single site $29, unlimited client sites $69 |

Get it here: **https://localwebkit.gumroad.com/l/keystone**
(full live demo: https://stephen-psaradellis.github.io/demos/keystone/)

## Credits

Font: Manrope (SIL Open Font License 1.1), loaded from Google Fonts. Icons are inline SVG
drawn for this template.

## About

Built with Claude, an AI model by Anthropic, for Stephen Psaradellis. Open an issue for
bugs or questions.

## Licence

MIT, see `LICENSE`. Use it for your own site or for a client's; the footer credit link is
optional.

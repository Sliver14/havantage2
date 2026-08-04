# Havantage Website Deployment Notes

## Preview
Open `index.html` locally to review the static build.

## Clean public URLs
This package includes both:

- `.htaccess` for Apache hosting
- `_redirects` for Netlify-compatible hosting

Upload hidden files so clean URLs and redirects are preserved.

## Critical form setup
The forms are front-end placeholders until a production endpoint is connected. The current JavaScript redirects form submissions to `thank-you.html` but does not transmit the data or uploaded files.

Before launch, connect and test:

- Contact form
- Corporate support form
- Enrolment form
- Hire Talent form and role-brief upload
- Join Talent Network form and CV upload
- Newsletter form

## Search setup
After deployment:

1. Verify `https://www.havantage.com/sitemap.xml`.
2. Submit the sitemap through Google Search Console.
3. Test canonical URLs, redirects and structured data on the live domain.
4. Confirm `robots.txt`, `llms.txt` and `site-summary.json` are publicly accessible.

## Payment accounts shown on the enrolment page

- HAVANTAGE TECHNOLOGIES, 1002280102, Spectrum Microfinance Bank
- HAVANTAGE TECHNOLOGIES, 0102106360, Paystack MFB

## Typography update
The website now uses Manrope from Google Fonts across headings, body copy, navigation, buttons, forms and supporting text. No local font files are included.

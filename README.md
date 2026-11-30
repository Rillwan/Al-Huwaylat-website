# Al Huwaylat Electronics - Website (all six pages)

Premium multi-page website for Al Huwaylat Electronics, Ras Al Khaimah (https://huwaylat.com/).
Pages: Home (`index.html`), About Us (`about.html`), Hemaya CCTV & Certificates (`hemaya.html`), Products (`products.html`),
Services (`services.html`) and Contact (`contact.html`), with the shared design system, scripts and SEO files.

## Motion and interaction features
- Curtain preloader: the logo fills with colour while a percentage counts up, then the curtain opens. Shown on the first visit, on every page reload and when a page is opened directly. It is skipped only when moving between pages of the site by clicking links.
- Entrance reveals: masked word-by-word headings, clip-path image reveals, staggered cards. `data-reveal="left | right | scale"` changes direction.
- Parallax: image parallax (`data-parallax`), depth layers (`data-speed` on any element), moving rings and hero grid.
- Hover: cursor-follow tilt and glow on cards, magnetic buttons, sliding navigation highlight, image zoom, arrow animations.
- Credentials marquee on the homepage, sticky image stage on the Services page, scroll progress bar, back-to-top button.
- Everything switches off under `prefers-reduced-motion` and on touch devices where relevant.

## Stack
- HTML5, CSS3, vanilla JavaScript (ES6+), no framework
- Tailwind CSS v4 (browser build, `@theme` tokens in each page head)
- GSAP 3.12.5 + ScrollTrigger, Motion 11.18.2 (Motion.dev), Lucide 0.469.0
- Google Fonts: Plus Jakarta Sans, Noto Kufi Arabic
- All libraries load from CDN (prototype setup)

## Run locally
Open `index.html` in a browser, or serve the folder for best results:

    python3 -m http.server 8080
    # then open http://localhost:8080

An internet connection is needed for the CDN libraries, fonts and placeholder images.

## Folder structure
    index.html            Homepage
    about.html            About Us (story, timeline, recognition)
    hemaya.html           Hemaya CCTV: services, process, sectors, FAQ
    products.html         Product catalogue with category filter and search
    services.html         Services (six detailed service sections)
    contact.html          Contact cards, enquiry form, hours, map
    css/style.css         Design tokens usage, base, components (mobile-first)
    css/responsive.css    All breakpoints
    css/animations.css    Animation start states, keyframes, reduced-motion rules
    js/config.js          Image URLs and contact details (edit here)
    js/navigation.js      Header, active link, mobile menu
    js/animations.js      GSAP / ScrollTrigger motion system
    js/main.js            Images, icons, preloader, magnetic and tilt hovers, page transitions
    js/services.js        Services page sticky image stage
    js/products.js        Products filter and search
    js/contact.js         Form validation, WhatsApp and email hand-off
    assets/logo/          Original logo file (unaltered)
    assets/icons/         Favicon and app icons
    manifest.json, robots.txt, sitemap.xml, favicon.ico

## Replace images
All images are placeholders (Unsplash URLs) set in one place: `js/config.js`, inside `images`.
1. Put your file in `assets/images/`, for example `assets/images/hero.webp`.
2. Change the matching value: `hero: "assets/images/hero.webp"`.
Keep the same aspect ratio as the old image. Use WebP, around 1400px wide for the hero and 1200px for cards.
Images that fail to load fall back to a soft grey-blue block, so nothing shows as broken.

## Customize content
- Text: edit `index.html` directly.
- Colours and fonts: the `@theme` block near the top of `index.html` (`--color-navy`, `--color-brand`, and so on).
- Phone, WhatsApp and email: search the HTML for `971504880120`, `97172364715` and `services@huwaylat.com`. Also update `js/config.js`.
- Map: the Google Maps embed uses a text search for the showroom address. Replace the iframe `src` with the share/embed link from Google Maps for an exact pin.

## Deploy
Upload the folder contents to the web root of huwaylat.com (any static host: cPanel, Netlify, Cloudflare Pages, Vercel static, GitHub Pages).
After deployment:
1. Check https://huwaylat.com/sitemap.xml and https://huwaylat.com/robots.txt open correctly.
2. Submit the sitemap in Google Search Console.
3. The social sharing image is `assets/images/og-image.jpg` (1200 x 630). After deploying, test it with the Facebook Sharing Debugger or LinkedIn Post Inspector, because platforms cache old previews.
4. For production, replace the Tailwind browser build with a compiled CSS file, and host GSAP, Motion and Lucide locally.

## Contact form
There is no server, so the form never pretends to submit. After validation it opens WhatsApp with the enquiry pre-filled,
or the visitor's email app (mailto). Links such as `contact.html?service=hemaya` or `contact.html?product=Subwoofers&category=car-audio` pre-fill the form.
If you later add a backend (for example Formspree or your own API), replace the `sendWhatsApp` / `sendEmail` handlers in `js/contact.js`.

## Products
Product cards are plain HTML in `products.html` (generated from the category lists provided). No prices, stock status or model numbers are shown.
To add an item, copy a `.pcard` block and keep its `data-category`, `data-name` (lowercase) and `data-label` attributes.

## Notes
- `prefers-reduced-motion` is respected: animations are disabled and content shows immediately.
- The logo is used unaltered. In the header it is only displayed trimmed of white margin using CSS.
- No prices, ratings, reviews, or product models are used anywhere.

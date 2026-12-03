# Photographer — landing page

**Live:** https://martinn25.github.io/photographer-landing/

![Preview](docs/preview.png)

Responsive HTML / CSS / JavaScript landing page for a portrait & film photographer.
Coded from my own Figma design (Behance: "Maksym Figma", 2022).

**Stack:** plain HTML5, CSS3 and vanilla JavaScript. No frameworks, no build step.

## Features
- Preloader with a percentage counter
- Hero with outlined title, letter-by-letter reveal and parallax photo
- Background vertical grid lines (from the original design)
- Scroll reveal animations, animated counters, word-by-word quote highlight
- Portfolio gallery with staggered parallax columns, category filter and a lightbox (keyboard + swipe)
- Services list with an image preview that follows the cursor
- Custom cursor and magnetic buttons (desktop only)
- Contact form with front-end validation
- Mobile menu, fully responsive down to 320px
- Respects `prefers-reduced-motion`, keyboard focus states, semantic markup

## Structure
```
photographer/
├── index.html
├── css/style.css
├── js/main.js
└── assets/img/
```

## Run locally
Open `index.html` in a browser, or serve the folder:
```
python -m http.server 5500
```

## Notes
- The photographer name, texts and prices are placeholders for the demo.
- Photos: Unsplash (free licence).
- The contact form is front-end only. Connect it to Formspree, EmailJS or a backend in `js/main.js`.

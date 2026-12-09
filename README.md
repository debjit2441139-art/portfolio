# 🎮 ARIA.DEV — Game Artist Portfolio

A professional, gaming-themed interactive artist portfolio website built with vanilla HTML, CSS, and JavaScript.

## ✨ Features

- **Dark Gaming Aesthetic** — Deep navy/purple color scheme with neon cyan accents
- **Animated Particle System** — Connected particle field in the background
- **Hero Section** — Animated title reveal, counter stats, typing effect
- **Portfolio Gallery** — Filterable grid with lightbox viewer (supports keyboard/swipe navigation)
- **Spine Animation Section** — Dedicated video cards ready for your Spine 2D exports
- **Skills Tree** — Animated skill bars with achievement cards
- **Contact Form** — Client-side validated form with toast notifications
- **Cursor Glow Effect** — Smooth glow that follows the mouse
- **Fully Responsive** — Mobile, tablet, desktop optimized
- **Scroll Animations** — Intersection Observer-based reveal animations

## 📁 Project Structure

```
game-artist-portfolio/
├── index.html       # Main page (all sections)
├── style.css        # Full design system & animations
├── app.js           # All interactive JavaScript
├── assets/          # Your images and videos go here
│   ├── avatar.png   # Your profile photo
│   ├── work_1.png   # Portfolio piece 1
│   ├── work_2.png   # Portfolio piece 2
│   └── ...          # Up to work_6.png supported
└── README.md        # This file
```

## 🚀 Getting Started

1. **Open** `index.html` in any modern browser — no build step needed!
2. **Replace placeholder content** with your real info:
   - Name, bio, contact details in `index.html`
   - Your portfolio images in `assets/`
   - Social media links
3. **Add Spine animations** (see below)

## 🎬 Adding Spine 2D Animations

The "ANIMATIONS" section has 4 video card slots. To add your Spine videos:

1. Export your Spine animation as MP4 (or WebM for better web support)
2. Place the file in `assets/` — e.g. `assets/my_animation.mp4`
3. In `index.html`, find the Spine card and replace the `<div class="spine-placeholder">` with:

```html
<video autoplay loop muted playsinline>
  <source src="assets/my_animation.mp4" type="video/mp4" />
  <source src="assets/my_animation.webm" type="video/webm" />
</video>
```

## 🖼️ Adding Portfolio Images

Place your images in the `assets/` folder named:
- `work_1.png` through `work_6.png`

Then update the `src` attribute in each portfolio card in `index.html`.

## 🎨 Customization

### Change Artist Name
Search for `ARIA CHEN` and `ARIA.DEV` in `index.html` and replace with your name.

### Change Colors
Edit the CSS variables in `style.css` under `:root`:
```css
--accent-cyan:   #00d4ff;  /* Main neon accent */
--accent-gold:   #f5c542;  /* Gold highlights */
--accent-purple: #9b5de5;  /* Secondary accent */
```

### Add More Portfolio Cards
Copy a `.portfolio-card` div in `index.html` and update the `data-category`, `data-index`, image src, and text content.

## 📤 Deployment

Since this is plain HTML/CSS/JS, you can host it on:
- **GitHub Pages** — Free, easy
- **Netlify** — Drag & drop deploy
- **Vercel** — `npx vercel` deploy
- **Any static web host**

## 📄 License
Free to use and customize for your personal portfolio.

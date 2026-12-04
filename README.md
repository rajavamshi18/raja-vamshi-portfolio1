# Raja Vamshi Ranga - Java Full Stack Developer Portfolio

React + Vite + Tailwind portfolio with an interactive hero character that reacts to the cursor:

- Cursor on the left or right third: she looks that way for about 2.6 seconds, then goes back to working.
- Cursor in the center: she notices you, moves the headset to her neck, waves, and points down to the portfolio.
- Mobile: no left/right zones; the greeting plays when the hero is visible, and tapping replays it.

Until real character frames are added, the hero renders a 3D Three.js placeholder character driven by the same state machine.

## Run

```powershell
$env:NODE_OPTIONS="--use-system-ca"   # needed on the Nokia network so npm trusts the corporate proxy certificate
npm install
npm run dev
```

`npm run build` outputs a static site to `dist/` (deployable to GitHub Pages, Netlify or Vercel).

## Edit content

All text lives in `src/data/profile.js`. Replace every entry marked `PLACEHOLDER` (email, socials, projects, experience). To add a resume, put `resume.pdf` in `public/` and set `resumeUrl: '/resume.pdf'`.

## Use your own character animation

1. Generate one continuous character video (locked camera, same character and lighting) following the sequence: working, look left, look right, notice the visitor, headset to neck, wave, point down.
2. Re-order or trim it so the frames are grouped into four segments: working loop, look-left reaction, look-right reaction, greeting.
3. Export frames into `public/hero-frames/`, for example with ffmpeg:

   ```powershell
   ffmpeg -i character.mp4 -vf "fps=24,scale=1400:-1" -c:v libwebp -quality 80 public/hero-frames/frame_%04d.webp
   ```

4. Copy `public/hero-frames/manifest.example.json` to `manifest.json` and set `count`, `fps` and each segment's `[firstFrame, lastFrame]` (0-based positions in the sequence).

When `manifest.json` exists, the hero switches from the 3D placeholder to the frame sequence automatically.

## Structure

- `src/hero/heroDirector.js` - zone and state machine (working, lookLeft, lookRight, greeting) and the contextual messages
- `src/hero/Character3D.jsx` - Three.js placeholder character
- `src/hero/FrameSequenceHero.jsx` - canvas frame-sequence player
- `src/hero/Hero.jsx` - hero layout, cursor zones, mobile behaviour
- `src/components/Sections.jsx` - About, Skills, Projects, Experience, Contact

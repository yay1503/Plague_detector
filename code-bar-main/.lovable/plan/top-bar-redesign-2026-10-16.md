# Top bar redesign

Only the top bar changes. Nothing else on the page is touched.

## What it will look like
- **Medium bar** (about 72px tall) across the full width, charcoal background (#1a1a1a) with a thin #2d2d2d line along the bottom.
- **Left:** a square image of code lines turning into germs, done as a gritty two-color illustration (charcoal and ember orange #e85d3a). It's hand-drawn, not glossy 3D, and has no glow.
- **Beside it:** a large "Plague Detector" title in Space Mono bold. "Plague" is off-white and "Detector" is ember orange. Under it is a small Rubik tagline in grey (#4a4a4a tone): "C++ plagiarism detection".
- **Right:** a plain GitHub icon with the word "GitHub". It turns ember orange when you point at it.
- **Removed:** the "v1.0" tag, the purple icon and any gradients or glow.

## Image
- Generate 2 versions of the code-to-germs image first and show them to you so you can pick one before it goes in the bar.

## Technical details
- Load Space Mono and Rubik from Google Fonts in the root head. Add charcoal and ember color tokens to styles.css.
- Rewrite `src/components/Header.tsx` using the tokens. Keep the `githubUrl` prop.
- Save the image to `src/assets/`.

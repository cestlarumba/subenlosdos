import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// Icons: emblem tightly cropped (icon-source.png) on the paper background.
// Regenerate with `npm run icons` (writes next to the source, then moves into public/).
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { background: '#F8F5EA' } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { background: '#F8F5EA' } },
  },
  images: ['assets/brand/icon-source.png'],
});

/**
 * builder-registry.ts — Aurexon GmbH v7.31
 *
 * Registers every custom component with Builder.io.
 * Import `BUILDER_REGISTERED_COMPONENTS` into BuilderContent.tsx
 * and pass it to the <Content customComponents={...} /> prop.
 *
 * SDK docs: https://www.builder.io/c/docs/custom-components-intro
 */



// Import all custom components here
import DynamicBackground from '@/components/DynamicBackground';

// ─────────────────────────────────────────────────────────────────────────────
// DynamicBackground
// ─────────────────────────────────────────────────────────────────────────────

const dynamicBackgroundRegistration = {
  component: DynamicBackground,
  name: 'DynamicBackground',
  friendlyName: 'Dynamic Background (Image / Video)',
  description:
    'A section wrapper with an absolute-positioned, full-bleed image or video background. Add any Builder.io blocks inside — they render on top.',

  // Make this a valid section wrapper in the visual editor
  canHaveChildren: true,

  // Sensible default size in the editor canvas
  defaultStyles: {
    position: 'relative',
    minHeight: '400px',
    display: 'block',
  },

  inputs: [
    // ── 1. Background type toggle ───────────────────────────────────────────
    {
      name: 'backgroundType',
      friendlyName: 'Background Type',
      type: 'string',
      // `enum` renders as a segmented toggle / dropdown in the Builder UI
      enum: [
        { label: '🖼  Image', value: 'image' },
        { label: '🎬  Video', value: 'video' },
      ],
      defaultValue: 'image',
      required: true,
      helperText: 'Choose whether to display a static image or an auto-playing video.',
    },

    // ── 2. Image URL — only shown when type === 'image' ─────────────────────
    {
      name: 'imageUrl',
      friendlyName: 'Background Image',
      type: 'file',
      // Builder will show its media picker for these file types
      allowedFileTypes: ['jpeg', 'jpg', 'png', 'webp', 'avif', 'svg', 'gif'],
      // showIf is evaluated by Builder.io with options.get() syntax
      showIf: `options.get('backgroundType') === 'image'`,
      helperText:
        'Upload via Builder CDN or paste any HTTPS image URL. Recommended: ≥ 1920 × 1080 px.',
    },

    // ── 3. Video URL — only shown when type === 'video' ─────────────────────
    {
      name: 'videoUrl',
      friendlyName: 'Background Video',
      type: 'file',
      allowedFileTypes: ['mp4', 'webm', 'ogg'],
      showIf: `options.get('backgroundType') === 'video'`,
      helperText:
        'Upload via Builder CDN or paste any HTTPS video URL. Use H.264 MP4 for broadest browser support. Keep under 10 MB for fast load.',
    },

    // ── 4. Optional overlay ─────────────────────────────────────────────────
    {
      name: 'overlayClass',
      friendlyName: 'Colour Overlay (Tailwind)',
      type: 'string',
      defaultValue: '',
      helperText:
        'Optional Tailwind class for a colour overlay, e.g. "bg-black/40" or "bg-gradient-to-b from-ink/80 to-transparent".',
    },
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// Export — add more registrations to this array as you build new components
// ─────────────────────────────────────────────────────────────────────────────

export const BUILDER_REGISTERED_COMPONENTS = [
  dynamicBackgroundRegistration,
  // e.g. priceTicker, heroSection, …
];

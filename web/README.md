# Scam Shield UI

An interactive React 18 demo of a trilingual SMS and WhatsApp message checker. It uses local examples and simulated verdicts for interface testing. It does not connect to a detection API or submit reports. Do not use the scores to assess real messages.

## Local preview

With Node.js 22 or newer, run `npm ci`, then `npm run dev`. To test a production build, run `npm run build` followed by `npm run preview`. The static build is in `dist/`.

## Try the interface

- Select Bank block or Prize scam for a high-risk example, or Safe OTP for a low-risk example. Enter a single unfamiliar link for the caution state.
- Select highlighted words for explanations. Save a result card without the message, or open Report to preview the consent flow.
- In Play, swipe left for scam or right for safe. The buttons also work with a keyboard.
- Switch between English, Roman Urdu and Urdu in the header or About. Urdu uses a right-to-left layout. Motion follows the system's reduced-motion preference.

All fonts are bundled locally. The game and lessons are original examples for this prototype.

## Animated falcon

The falcon, wings, scarf and props use procedural WebGL meshes and a small custom renderer. Tap the falcon for a wave or a wink. Selecting an example, scanning, answering a question or opening a lesson triggers a reaction. On About, change the language to animate the lock. The palette of the mountain landscape changes between tabs.

The renderer pauses offscreen and when the browser tab is hidden. With reduced motion enabled, the scene is static. Browsers without WebGL use local WebP stills rendered from the same models. No remote graphics libraries or fonts are needed.

# Umbral Atlas

Unofficial Russian and English discovery map for Princes of Darkness, a Crusader Kings III mod. Based on PoD 1.21.2 and Russian translation 26.03.9. Names and game terms belong to their respective creators.

## Local use

Use Node.js 24. Run `npm ci` and `npm run dev`. Run `npm test` to validate the dataset, then `npm run build` and `npm run preview`. Optional browser checks use `npm run test:browser` with local Chrome.

## Updates

Edit `src/atlas.json` for worlds, outgoing discoveries, coordinates, abilities and rewards. Translations are ordered RU, EN. Update `src/notes.json`, shared rules in `src/guide.ts`, version labels in `src/main.ts` and the references under `audit/`. Review the expected counts in the tests.

## GitHub Pages

Enable GitHub Actions under Settings → Pages. Push to `master` or run the Publish atlas workflow manually. Only `dist/` is deployed. Assets use relative paths. Inter and Merriweather licenses are included.

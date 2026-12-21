# Hamdan Esmail

My portfolio opens on the Sharjah waterfront at the current UAE time. The trophy cabinet tells the stories behind my three wins. Playable projects and a short bio follow.

## Preview

Open `index.html` directly, or run a static server from this directory.

```sh
python -m http.server 4173 --bind 127.0.0.1
```

Visit [the local site](http://127.0.0.1:4173/). Serving the files enables the original Three.js guide on the [Nine Worlds](worlds.html) page. When opened locally as a file, the tour uses its built-in flat guide.

## Explore the skyline

Use the clock in the lower left to preview sunrise, day, sunset or night. Choose **Live in Sharjah** to return to the current scene. A reload also returns to live mode.

`js/skyline.js` uses the device clock, the Asia/Dubai time zone and the approximate coordinates of Sharjah. The four scenes change at dawn, the end of morning golden hour, the start of evening golden hour and dusk. [SunCalc 1.9.0](https://github.com/mourner/suncalc) calculates these times locally. The script and its [license](vendor/suncalc.LICENSE.txt) are in `vendor/`. The site checks each minute and when the tab becomes visible. It never asks for the visitor’s location.

The original sunset files are `img/sharjah.webp` and `img/sharjah-mobile.webp`. The other pairs add `-sunrise`, `-day` or `-night` after `sharjah`. See `css/skyline.css` for the contrast changes and reduced motion settings.

## Explore the trophy cabinet

Select a trophy with a tap, click or the left and right arrow keys. Home and End jump to the first and last awards. Copy the address after selecting a trophy to share that entry. The three fragments are `#trophy-hackerrank`, `#trophy-ayn` and `#trophy-ecohome`. Open the supporting photos and certificate at full size or press Escape to close them.

Edit each story inside its matching article in `index.html`. The trophy illustrations share one image, `img/trophies.webp`. Presentation and behavior live in `css/cabinet.css` and `js/cabinet.js`. With JavaScript off, visitors get the sunset scene and all three stories in sequence.

## Pages

- [Home](index.html) uses `css/portfolio.css` and `js/portfolio.js`. Project entries use native `details` elements with stable IDs. A link such as `index.html#aloud` opens the relevant project. Photos are normal links enhanced with a keyboard-accessible dialog.
- [Orchestrate](orchestrate.html) uses `css/story.css` and `js/budget.js`. Its example uses fictional numbers and runs entirely on the device. No competition files, private implementation or remote model are involved.
- [Nine Worlds](worlds.html) preserves the original gallery and its keyboard shortcuts, themes, 3D character and motion preferences. Its code lives in `css/site.css`, `js/site.js` and `js/guide.js`.
- [404](404.html) is the missing-page fallback.

## Updating the site

Edit the five project rows directly in `index.html`. To add another project, copy one disclosure and change its ID, links, title, type, index, text and screenshot. Keep the screenshot width and height accurate. The date, story and score for HackerRank appear on both the homepage and the story page.

The current public origin is [hamdanesmail.vercel.app](https://hamdanesmail.vercel.app/). If that changes, update the canonical URL and social metadata in the HTML files. The site requires no build step, credentials or server-side functions.

## Art and credits

The portrait, voxel guide, event photos, school announcement and certificate are personal assets. The Sharjah-inspired desktop and mobile illustrations and pixel trophies were created with OpenAI image generation. The profile banner and social image use the sunset scene. Fonts are served locally. Each has its OFL license in `fonts/`. The original Three.js license is in `vendor/`.

The project previews come from [Aloud](https://github.com/HamdanEsmail/aloud), [The Keeper’s Lantern](https://github.com/HamdanEsmail/keepers-lantern), [Dubai property prices](https://github.com/HamdanEsmail/dubai-property-prices), [FirstRole](https://github.com/HamdanEsmail/firstrole) and [Falaj](https://github.com/HamdanEsmail/falaj). Falaj’s Al Ain Oasis photography credits and CC BY-SA license links are on [the project page](https://falaj.falaj.workers.dev/).


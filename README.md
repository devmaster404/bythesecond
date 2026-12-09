<p align="center">
  <a href="https://bythesecond.pages.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/wordmark-dark.png" />
    <img src=".github/readme/wordmark.png" alt="By The Second" width="340" />
  </picture>
  </a>
</p>

<p align="center"><em>Watch the world, by the second.</em></p>

<p align="center">
  <a href="https://bythesecond.pages.dev"><img src="https://img.shields.io/badge/live-bythesecond.pages.dev-24292f?style=flat" alt="live: bythesecond.pages.dev" /></a>
  &nbsp;
  <a href="https://pages.cloudflare.com"><img src="https://img.shields.io/badge/hosted%20on-Cloudflare%20Pages-f38020?style=flat" alt="hosted on: Cloudflare Pages" /></a>
  &nbsp;
  <a href="https://github.com/devmaster404/bythesecond/actions/workflows/deploy.yml"><img src="https://github.com/devmaster404/bythesecond/actions/workflows/deploy.yml/badge.svg" alt="Deploy" /></a>
  &nbsp;
  <img src="https://img.shields.io/badge/154-live%20counters-24292f?style=flat" alt="154: live counters" />
  &nbsp;
  <img src="https://img.shields.io/badge/React-+%20Vite-24292f?style=flat" alt="React: + Vite" />
</p>

<p align="center">
  <a href="https://bythesecond.pages.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/hero-dark.jpg" />
    <img src=".github/readme/hero.jpg" alt="By The Second homepage" width="100%" />
  </picture>
  </a>
</p>

**By The Second** turns public yearly totals into 154 live counters on one clock: babies born, Google searches, billionaire fortunes, national debt, CO2, coffee. Every counter starts at zero when you arrive, and a game lets you spend a billionaire’s money.

<table>
  <tr>
    <td width="50%"><img src=".github/readme/desktop-1.jpg" alt="By The Second on desktop" /></td>
    <td width="50%"><img src=".github/readme/desktop-2.jpg" alt="By The Second on desktop, further down" /></td>
  </tr>
</table>
<p align="center">
  <img src=".github/readme/phone-1.jpg" alt="By The Second on a phone" width="24%" />
  &nbsp;&nbsp;
  <img src=".github/readme/phone-2.jpg" alt="By The Second on a phone, further down" width="24%" />
</p>

## Try it

**[bythesecond.pages.dev](https://bythesecond.pages.dev)**, free, in any browser.

<details>
<summary>Run it locally</summary>

```bash
npm ci
npm run dev
```
`npm test` checks the rate maths.
</details>

## How it works

1. **One formula.** Each figure is a public yearly estimate divided over 31,536,000 seconds.
2. **Every number is sourced.** Each counter’s (i) shows its source and year, for example UN World Population Prospects 2024 or the US Treasury deficit for FY2024.
3. **Since you arrived.** Counters start at zero on load, so you watch what happened during your visit.
4. **Spend a fortune.** Pick a billionaire and buy things with their money.

## The pieces

| Path | What it is |
| --- | --- |
| `src/data/counters.ts` | Every counter, its yearly figure and source. |
| `src/pages/` | Home, categories, Spend, Settings and more. |
| `src/lib/` | The clock, formatting and share images. |
| `public/` | Fonts, robots, sitemap and redirects. |

## Deploys

Every push to `main` runs [`deploy.yml`](.github/workflows/deploy.yml), which builds the site (`npm run build`) and publishes it to the `bythesecond` Cloudflare Pages project with Wrangler. The site lives at [bythesecond.pages.dev](https://bythesecond.pages.dev).

## Common Questions

**Is this live data?**  
No. They are rounded public estimates spread evenly over the year, each with its source and year shown.

<sub>Made by RTX Studios. More: [Days Until](https://github.com/devmaster404/days-until) · [App Dock](https://github.com/devmaster404/app-dock) · [BeatMyUI](https://github.com/devmaster404/beatmyui) · [Higher or Lower](https://github.com/devmaster404/higherorlower) · [Inflation Time Machine](https://github.com/devmaster404/inflationtime) · [Laptop Finder](https://github.com/devmaster404/laptopfinder) · [PC Build Planner](https://github.com/devmaster404/pcbuildplanner) · [Rigscope](https://github.com/devmaster404/rigscope) · [Salary Compare](https://github.com/devmaster404/salarycompare) · [The Cage](https://github.com/devmaster404/thecage) · [Who Knows](https://github.com/devmaster404/whoknows-app).</sub>

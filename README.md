# The World in One Day — 25 November

[![make.fun · news-image-20261125](https://make.fun/badge/news-image-20261125.svg)](https://make.fun/bounty/news-image-20261125?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261125)
[![rank](https://make.fun/badge/news-image-20261125/robbyensoe/the-world-in-one-day-25/rank.svg)](https://make.fun/bounty/news-image-20261125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261125)
[![reward](https://make.fun/badge/news-image-20261125/robbyensoe/the-world-in-one-day-25/reward.svg)](https://make.fun/bounty/news-image-20261125?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261125)

**Wednesday 25 November 2026, on one page.**

`entry.png` is a front page that sums up the world's news of Wednesday
25 November 2026 — the day two oil tankers struck naval mines and burned
in the Strait of Hormuz, China's Shenzhou-24 docked at Tiangong with the
station's first foreign astronaut, and the Houthis claimed a strike on
Saudi Arabia's largest oil refinery. Thirteen stories, one image:
Hormuz, Tiangong, Ras Tanura, the flooded Bogor gold mine, Washington's
new tariffs on 14 partners, the overnight strikes on Ukraine, the AI
rout's wild Wednesday, Champions League night, and the day's smaller
print.

## How it runs

`main.ts` (Node 22, standard library only) verifies the image is a
complete PNG/JPEG within the gate's limits (≤1 MiB, ≤1024×1024) and
copies it to `/output/entry.png`:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The artwork is original editorial illustration; every headline was
typeset programmatically so the text stays crisp. Story selection and
sources are listed in `SOURCES.md`. Built for the make.fun bounty
[Sum up 25 November's world news in one image](https://make.fun/bounty/news-image-20261125).

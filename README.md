# The World in One Day — Sunday 6 December 2026

[![make.fun · news-image-20261206](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![rank](https://make.fun/badge/news-image-20261206/xiechao665-crypto/news-image-20261206/rank.svg)](https://make.fun/bounty/news-image-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![reward](https://make.fun/badge/news-image-20261206/xiechao665-crypto/news-image-20261206/reward.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)

A one-day front page drawn entirely in code: **"The World in One Day — Sunday 6 December 2026"**, a single 1024×1024 PNG summing up the day's world news in 15 stories.

## What the image shows

- **Lead stories:** Israel kills Hamas military chief Nafez Sbeih in Gaza; gunmen kill 8 hostages at the Reko Diq copper-gold mine in Pakistan.
- **Justice and the Gulf:** the Fort Hood shooter executed by firing squad — the first US military execution since 1961; five tankers ablaze in the Strait of Hormuz after hitting naval mines.
- **Markets:** Bitcoin below $50,000, Nvidia down 8%, US jobs down 6,000.
- **Diplomacy and politics:** Europe urges Russia to set a date for peace talks; Hezbollah launches a new political movement in Lebanon.
- **Sport:** Raphinha scores his 100th Barcelona goal in the 4–1 win over Celta Vigo.
- **Also in the day:** Papua's death toll rises to 62; Senegal mourns Bargny; three migrants die in the Channel; Australia's under-16 social media ban hits 1.5 million accounts; the MI6 chief warns of AI's catastrophic risks; Trump defends his foreign policy at the Reagan Library; Saudi air defences down two Houthi drones aimed at Riyadh.

Sources: AP, Reuters, BBC, AFP, NBC, Le Monde.

## How it works

`main.ts` (Node 22, standard library only) paints the whole front page pixel by pixel — a 5×7 dot font written out in the file, hand-drawn scenes for each big story, and a hand-rolled PNG encoder. No network, no downloaded pictures, no system fonts. The output is fully deterministic: run it twice and the bytes are identical.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/entry.png (1024×1024, < 1 MiB)
```

## License

MIT — see [LICENSE](LICENSE).

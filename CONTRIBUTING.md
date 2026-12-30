# Contributing · 參與電機勇者

歡迎回報公式、選項與題意錯誤。開 Issue 時請附科目、題型、題幹開頭、目前答案及你的計算。畫面問題請附瀏覽器、螢幕大小及重現步驟，先移除個資。

## Add practice material

Use original questions in Traditional Chinese. Do not upload scans, answer keys or copied exam text. State assumptions such as transistor region, phasor convention and lossless media explicitly. Use only trusted plain text. The renderer uses HTML strings, so avoid HTML tags and untrusted imports.

1. In `game/choices.js`, append a row to the relevant `add(subject,type,sourceIndex,text)` block. 0 is electronics and 1 is electromagnetics. Add a new descriptive entry to `sources` for a new source. An empty URL is allowed. Keep source references accurate.
2. Each row uses `number|prompt|A|B|C|D|answer|explanation`. Use uppercase letters in order, such as `B` or `AC`. For example, a new single-choice question could be written as follows.

   ```text
   1|理想 6 V 電源串接 2 kΩ 與 4 kΩ，4 kΩ 兩端的電壓大小為何？|1 V|2 V|3 V|4 V|D|串聯電流為 1 mA，乘以 4 kΩ 得 4 V。
   ```

3. In `game/quests.js`, separate derivations with a blank line. Use `title|problem|space-separated symbols` then one row per step with `lhs|prompt|rhs|hint|reason`. Keep symbols consistent and add a corresponding enemy label in `game/play.js`.
4. Append new items so existing progress indices remain stable. Update counts in the README. Run `npm test` with Node 24 and check both a correct and an incorrect answer in the browser. Describe the expected result in your pull request.

## Code map

- `game/play.js` controls user input, progress, review and room UI.
- `game/rush.js` controls sampling, score and shields. `game/formula.js` evaluates math expressions.
- `game/battle.js`, `game/heroes.js` and `game/sound.js` draw the arena and play short sound effects.
- `game/rooms.js`, `server.mjs` and `rooms.sql` implement local two-player rooms.

Contribute only material you can share under the project's MIT license.

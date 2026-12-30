# ⚡ 電機勇者 · EE Quest

A Traditional Chinese practice game for electronics and electromagnetics. Solve problems to attack, build a streak for a shield, and revisit the steps you missed.

電機勇者把電子學和電磁學練習做成像素風對戰。想快速找弱點就玩單選、多選，想練計算過程就切到公式推導。每科有獨立的進度和錯題本。

| 科目 | 單選 | 多選 | 推導 | 例題主題 |
| --- | ---: | ---: | ---: | --- |
| 電子學 | 25 | 25 | 21 關、81 步 | MOS、差動對、回授、頻率響應 |
| 電磁學 | 25 | 25 | 21 關、84 步 | 邊界條件、傳輸線、極化、波導 |

## Run locally · 在電腦上玩

Use [Node.js 24](https://nodejs.org/). Download and unzip the source, open a terminal in the folder containing `package.json`, then run the following command. No package installation, database setup or API key is required.

```sh
node server.mjs
```

開啟 [http://127.0.0.1:8080/](http://127.0.0.1:8080/)。Windows 可以在解壓後的資料夾點一下網址列，輸入 `cmd`，按 Enter，再執行上面的指令。按 Ctrl+C 關閉伺服器。

- **連續練習**　選科目與題型，每次從題池抽題。答錯的題目會進錯題本，練對後移除。
- **公式推導**　只輸入等號右邊。以含源極退化電阻的共源級為例，增益可寫成 `-gm*RD/(1+gm*RS)` 或 `-RD/(1/gm+RS)`。判分會以數值取樣比對，無法證明所有符號恆等式。
- **好友對戰**　同一台電腦上用兩個獨立瀏覽器視窗，例如一般與無痕視窗。房主選題型並開房，另一人輸入六位數房號，房主再開始。選擇題每局五題，限時五分鐘。

## Hosting and privacy

Static hosting such as GitHub Pages supports solo play. To enable it, publish the root of the main branch with Pages and open the URL GitHub provides. Opening the HTML file directly may block ES modules.

The optional Node server listens only on the local loopback address. Rooms use in-memory SQLite and disappear when you stop the server. Browser storage holds solo progress and audio preferences. A tab's session storage holds its current room key. There is no account system. Use this for practice, not proctored exams. The client includes the answer key.

## Tests and contributions

```sh
npm test
```

The tests cover question structure, answer selection, equivalent formula inputs, room lifecycle, scoring, HTTP assets and two-player synchronization. They do not establish the academic accuracy of every explanation. See [CONTRIBUTING.md](CONTRIBUTING.md) to report a correction or write a new question.

本專案使用 AI 協助開發與撰寫題目。題庫依常見考點自行改寫，題目中的校名及題號只標示考點來源，解答適用於遊戲內題目。未收錄原始試卷、私人網站資料或原版音樂。

[MIT License](LICENSE) · External exam papers remain with their respective rights holders.

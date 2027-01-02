# Kairo DevTools

Five small backend calculators you can run offline. Try changing the host port of a Docker service from 8088 to 9090. Which address changes for a worker on the same network?

## On call at 03:17

**Checkout p95 is 4.8 seconds.** CPU is at 23%, all 40 database connections are busy, and 1,240 requests are waiting. What would you check before increasing the pool size?

[Investigate the incident in English](https://kairo-developer-tools.pages.dev/backend-incident-simulator/#pool) · [Xử lý sự cố bằng tiếng Việt](https://kairo-developer-tools.pages.dev/mo-phong-su-co-backend/#pool)

Try one of five free simulations in your browser. Inspect the evidence, choose a fix and check whether the service recovers. No login or installation required.

## Three debugging questions

<details>
<summary>1. The worker uses web:80. The host changes to 9090. What needs a new URL?</summary>

Only the host caller changes to `localhost:9090`. The peer still calls `web:80` on the shared Compose network. In **Docker ports**, change just the host port and compare all three addresses.

</details>

<details>
<summary>2. Two parallel calls take 320 ms and 200 ms. You cut 220 ms from the slower one. How much faster is the response?</summary>

You save **120 ms**. After the change, the 200 ms branch finishes last. With 40 ms each for setup and rendering, total latency falls from 400 to 280 ms. Try entering 100 for A in **HTTP latency**.

</details>

<details>
<summary>3. Free space doubles from 1 to 2 MiB. You still have 45 free inodes. How many more 4 KiB files can you create?</summary>

**Zero additional files** compared with the first limit. The estimated capacity stays at 45 files. Each new file consumes an inode. In **Linux inodes**, set free inodes to 600 to see the byte limit take over.

</details>

## Practice online

[12 free backend interview questions](https://kairo-developer-tools.pages.dev/backend-interview/#github) · [Luyện phỏng vấn backend bằng tiếng Việt](https://kairo-developer-tools.pages.dev/phong-van-backend/#github) · [Interactive labs](https://kairo-developer-tools.pages.dev/)

The practice page includes a printable review and a free Markdown worksheet with explanations. The GitHub link label separates referrals to the optional bundle. Your score and answers stay in the browser.

## Run offline

**Download the ZIP from Code, extract it and open `index.html` in a browser.** Keep `tools.js` beside it. The calculators use no dependencies, network requests, analytics or persistent storage. The online exercises open a separate website.

| Tool | Example | Expected result |
| --- | --- | --- |
| HTTP latency | Setup 40 ms, parallel branches 320 and 200 ms, render 40 ms | 400 ms total. Reducing the 200 ms branch alone saves 0 ms. |
| Docker ports | `web` publishes `8088:80` | Host uses `localhost:8088`. A peer uses `web:80`. |
| C++ layout | Field widths 1, 8, 2 | 24 bytes including 13 bytes of padding. Order 8, 2, 1 needs 16 bytes. |
| Linux inodes | 1 MiB free, 45 free inodes, 4 KiB allocated per file | At most 45 new files under these assumptions. |
| SQL index prefix | Equality on shop, descending sort on day | `(shop, day)` matches both. `(shop, id, day)` matches the leading equality only. |

## Use the functions

Run `node test.cjs` from this directory with Node.js 18 or newer.

```js
const { latency, endpoints } = require('./tools.js')
console.log(latency(40, 320, 200, 40))
console.log(endpoints('web', 9090, 80).peer) // web:80
```

## Model limits

- HTTP assumes simultaneous starts after setup and a join before rendering.
- Compose assumes a shared bridge network, local port publishing and a process listening on all container interfaces.
- The layout model aligns each field to its width and the whole record to its widest field. Check the target ABI before changing code.
- The file estimate assumes a single mount, one inode per file, fixed allocation, no additional metadata costs or quotas.
- SQL checks column order for one equality and one sort on a simple B-tree with compatible collation. It never runs a query or predicts the optimizer's choice.

## License

[MIT](LICENSE)

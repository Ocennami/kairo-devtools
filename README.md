# Kairo DevTools

Five small backend calculators you can run offline. Try changing the host port of a Docker service from 8088 to 9090. Which address changes for a worker on the same network?

**Download the ZIP from Code, extract it and open `index.html` in a browser.** Keep `tools.js` beside it. The calculators use no dependencies, network requests, analytics or persistent storage. The practice links below open a separate website.

| Tool | Example | Expected result |
| --- | --- | --- |
| HTTP latency | Setup 40 ms, parallel branches 320 and 200 ms, render 40 ms | 400 ms total. Reducing the 200 ms branch alone saves 0 ms. |
| Docker ports | `web` publishes `8088:80` | Host uses `localhost:8088`. A peer uses `web:80`. |
| C++ layout | Field widths 1, 8, 2 | 24 bytes including 13 bytes of padding. Order 8, 2, 1 needs 16 bytes. |
| Linux inodes | 1 MiB free, 45 free inodes, 4 KiB allocated per file | At most 45 new files under these assumptions. |
| SQL index prefix | Equality on shop, descending sort on day | `(shop, day)` matches both. `(shop, id, day)` matches the leading equality only. |

## Practice online

[12 free backend interview questions](https://kairo-developer-tools.pages.dev/backend-interview/) · [Luyện phỏng vấn backend bằng tiếng Việt](https://kairo-developer-tools.pages.dev/phong-van-backend/) · [Interactive labs](https://kairo-developer-tools.pages.dev/)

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

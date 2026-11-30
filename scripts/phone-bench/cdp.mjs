// A tiny DevTools client for the Chrome tab on the phone:  node cdp.mjs <script.js>
// The script file is the body of an async function with `send` (a DevTools command), `evaluate` (run JS in the page), `events`, `sleep`
// and `fs` in scope; what it returns is printed. It only talks to the tab whose URL starts with http://localhost:3000 (the game, served
// by `npm run dev` on this Mac and reached from the phone through `adb reverse`), never to any other tab. bench.sh sets up the port 9333.
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(new URL("../../package.json", import.meta.url).pathname);
const WebSocket = require("ws");
const list = await (await fetch("http://localhost:9333/json")).json();
const target = list.find((t) => t.type === "page" && t.url.startsWith("http://localhost:3000"));
if (!target) { console.error("no localhost:3000 tab on the phone"); process.exit(2); }
const ws = new WebSocket(target.webSocketDebuggerUrl, { perMessageDeflate: false });
await new Promise((res) => ws.on("open", res));
let id = 0; const pending = new Map(); const events = [];
ws.on("message", (m) => { const d = JSON.parse(m); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } else events.push(d); });
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expression) => { const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); return r.result?.result?.value ?? r.result; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const body = fs.readFileSync(process.argv[2], "utf8");
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const out = await new AsyncFunction("send", "evaluate", "events", "sleep", "fs", body)(send, evaluate, events, sleep, fs);
console.log(typeof out === "string" ? out : JSON.stringify(out, null, 1));
ws.close();

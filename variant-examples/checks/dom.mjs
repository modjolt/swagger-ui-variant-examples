// Loads a built Swagger UI bundle in jsdom (no browser needed).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function open(root, spec, options = {}, appDir = process.cwd()) {
  const { JSDOM, VirtualConsole } = createRequire(path.resolve(appDir, "package.json"))("jsdom");
  const errors = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", (e) => errors.push(String(e.detail?.stack || e.message)));
  vc.on("error", (...a) => errors.push(a.map(String).join(" ").slice(0, 400)));
  const dom = new JSDOM(`<!doctype html><body><div id="swagger-ui"></div></body>`, {
    url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc,
  });
  const w = dom.window;
  const sent = [];
  w.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.structuredClone ??= structuredClone;
  w.TextEncoder ??= TextEncoder;
  w.TextDecoder ??= TextDecoder;
  w.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
  w.Element.prototype.scrollIntoView ??= () => {};
  w.eval(fs.readFileSync(path.join(root, "swagger-ui-bundle.js"), "utf8"));
  w.ui = w.SwaggerUIBundle({
    spec: structuredClone(spec), dom_id: "#swagger-ui", docExpansion: "full",
    presets: [w.SwaggerUIBundle.presets.apis], layout: "BaseLayout",
    requestInterceptor: (r) => { sent.push({ url: r.url, method: r.method, body: r.body }); return r; },
    ...options,
  });
  const doc = w.document;
  const $ = (s, el = doc) => el.querySelector(s);
  const $$ = (s, el = doc) => [...el.querySelectorAll(s)];
  const norm = (s) => (s || "").replace(/[\s​]+/g, " ").trim();
  const waitFor = async (fn, what, ms = 20000) => {
    const end = Date.now() + ms;
    for (;;) {
      let v;
      try { v = fn(); } catch {}
      if (v) return v;
      if (Date.now() > end) throw new Error(`waited for ${what}\n${errors.slice(0, 3).join("\n")}\n${doc.body.textContent.slice(0, 300)}`);
      await sleep(25);
    }
  };
  const op = (m, p) => $$(".opblock").find((o) =>
    norm($(".opblock-summary-method", o)?.textContent) === m &&
    norm($(".opblock-summary-path", o)?.textContent).replace(/ /g, "") === p);
  const setValue = (el, v) => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value").set.call(el, v);
    el.dispatchEvent(new w.Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
  };
  const click = (el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true, cancelable: true }));
  return { w, doc, $, $$, waitFor, norm, op, setValue, click, sleep, errors, sent };
}

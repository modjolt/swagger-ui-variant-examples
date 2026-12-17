// Loads the built Swagger UI bundle in jsdom (Swagger UI's own test dependency, no browser) and uses it
// on small API definitions, as OpenAPI 3.0 and 3.1.
//
//   node variants.mjs responses      a response with oneOf/anyOf offers one example per variant   (proof)
//   node variants.mjs requests       so does a request body, and Execute sends the chosen one     (proof)
//   node variants.mjs nested         so does a property whose schema has oneOf/anyOf              (proof)
//   node variants.mjs discriminator  each example carries its own discriminator value             (proof)
//   node variants.mjs unchanged      without variants, or with examples written by the author,
//                                    the page is identical to stock (stock-dom.json)              (guard)
//   node variants.mjs record         writes stock-dom.json (run on stock only)
//
// Needs the bundle built into $MODJOLT_BUILD/app (the build command does that).
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { open } from "./dom.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BASELINE = path.join(HERE, "stock-dom.json");
const ROOT = path.join(process.env.MODJOLT_BUILD || process.env.APEX_BUILD || "", "app");
const mode = process.argv[2];

const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema, more = {}) => ({ "application/json": { schema, ...more } });
const answer = (content) => ({ responses: { 200: { description: "ok", content } } });
const body = (content) => ({ requestBody: { content }, responses: { 200: { description: "ok" } } });
const define = (version, paths, schemas) => ({
  openapi: version, info: { title: "Check", version: "1" }, servers: [{ url: "http://localhost" }],
  paths, components: { schemas },
});

const schemas = {
  Card: { type: "object", properties: { number: { type: "string", example: "4242" }, secret: { type: "string", writeOnly: true } } },
  Bank: { type: "object", xml: { name: "bank-account" }, properties: { iban: { type: "string" }, booked: { type: "boolean", readOnly: true } } },
  Wallet: { title: "Digital wallet", type: "object", properties: { email: { type: "string", format: "email" } } },
  Payment: { oneOf: [ref("Card"), ref("Bank"), ref("Wallet")] },
  Cat: { type: "object", required: ["kind"], properties: { kind: { type: "string" }, lives: { type: "integer" } } },
  Dog: { type: "object", required: ["kind"], properties: { kind: { type: "string" }, tricks: { type: "integer" } } },
  Mapped: { oneOf: [ref("Cat"), ref("Dog")], discriminator: { propertyName: "kind", mapping: { feline: "#/components/schemas/Cat", canine: "Dog" } } },
  Unmapped: { oneOf: [ref("Cat"), ref("Dog")], discriminator: { propertyName: "kind" } },
};

const CARD_IN = { number: "4242", secret: "string" };
const CARD_OUT = { number: "4242" };
const BANK_IN = { iban: "string" };
const BANK_OUT = { iban: "string", booked: true };
const WALLET = { email: "user@example.com" };

const start = async (version, paths, defs = schemas) => {
  const page = await open(ROOT, define(version, paths, defs));
  await page.waitFor(() => page.$(".opblock .response"), "the operations");
  await page.sleep(300);
  return page;
};
const select = (page, scope) => page.$("select.examples-select-element", scope);
const options = (page, scope) => [...(select(page, scope)?.options ?? [])].map((o) => o.textContent);
const choose = async (page, scope, label) => {
  const option = [...(select(page, scope)?.options ?? [])].find((o) => o.textContent === label);
  assert.ok(option, `there is no "${label}" in the Examples dropdown`);
  page.setValue(select(page, scope), option.value);
  await page.sleep(80);
};
const shown = (page, scope) => page.$("textarea", scope)?.value ?? page.$("pre", scope)?.textContent;
const shownJson = (page, scope) => JSON.parse(shown(page, scope));
const response = (page, p, m = "GET") => page.$(".responses-wrapper", page.op(m, p));
const request = (page, p) => page.$(".opblock-section-request-body", page.op("POST", p));

const tests = {
  async responses(version) {
    const page = await start(version, {
      "/ref": { get: answer(json(ref("Payment"))) },
      "/any": { get: answer(json({ anyOf: [ref("Bank"), { type: "string" }, { type: "object", properties: { a: { type: "integer" } } }] })) },
      "/two": { get: { responses: { 200: { description: "ok", content: json(ref("Payment")) }, 400: { description: "no", content: json({ oneOf: [ref("Cat"), ref("Dog")] }) } } } },
    });
    const at = () => response(page, "/ref");
    assert.deepEqual(options(page, at()), ["Card", "Bank", "Digital wallet"]);
    assert.deepEqual(shownJson(page, at()), CARD_OUT);
    await choose(page, at(), "Bank");
    assert.deepEqual(shownJson(page, at()), BANK_OUT);
    await choose(page, at(), "Digital wallet");
    assert.deepEqual(shownJson(page, at()), WALLET);

    assert.deepEqual(options(page, response(page, "/any")), ["Bank", "string", "Option 3"]);
    await choose(page, response(page, "/any"), "Option 3");
    assert.deepEqual(shownJson(page, response(page, "/any")), { a: 0 });

    // every status code keeps its own choice
    const row = (code) => page.$(`tr.response[data-code="${code}"]`, page.op("GET", "/two"));
    await choose(page, row(400), "Dog");
    assert.deepEqual(shownJson(page, row(400)), { kind: "string", tricks: 0 });
    assert.deepEqual(shownJson(page, row(200)), CARD_OUT);
  },

  async requests(version) {
    const page = await start(version, {
      "/pay": { post: body({ ...json(ref("Payment")), "application/xml": { schema: { oneOf: [ref("Card"), ref("Bank")] } } }) },
    });
    const at = () => request(page, "/pay");
    assert.deepEqual(options(page, at()), ["Card", "Bank", "Digital wallet"]);
    assert.deepEqual(shownJson(page, at()), CARD_IN);

    const press = async (selector) => {
      const button = await page.waitFor(() => page.$(selector, page.op("POST", "/pay")), selector);
      page.click(button);
      await page.sleep(150);
    };
    const execute = async () => {
      const before = page.sent.length;
      await press(".execute");
      await page.waitFor(() => page.sent.length > before, "the request");
      return page.sent.at(-1).body;
    };
    await press(".try-out__btn");
    assert.ok(page.$("textarea", at()), "the body can be edited");
    assert.deepEqual(JSON.parse(await execute()), CARD_IN);
    await choose(page, at(), "Bank");
    assert.deepEqual(shownJson(page, at()), BANK_IN);
    assert.deepEqual(JSON.parse(await execute()), BANK_IN);

    // what the user typed is sent, stays available, and the variants are still there
    page.setValue(page.$("textarea", at()), `{"iban":"DE1"}`);
    await page.sleep(100);
    assert.equal(await execute(), `{"iban":"DE1"}`);
    assert.deepEqual(options(page, at()), ["[Modified value]", "Card", "Bank", "Digital wallet"]);
    await choose(page, at(), "Digital wallet");
    assert.deepEqual(JSON.parse(await execute()), WALLET);
    await choose(page, at(), "[Modified value]");
    assert.equal(await execute(), `{"iban":"DE1"}`);

    const xml = await start(version, { "/pay": { post: body({ "application/xml": { schema: { oneOf: [ref("Card"), ref("Bank")] } } }) } });
    assert.match(shown(xml, request(xml, "/pay")), /<Card>\s*<number>4242<\/number>/);
    await choose(xml, request(xml, "/pay"), "Bank");
    assert.match(shown(xml, request(xml, "/pay")), /<bank-account>\s*<iban>string<\/iban>/);
  },

  async nested(version) {
    const order = (method) => ({ type: "object", properties: { id: { type: "integer" }, details: { type: "object", properties: { method } } } });
    const page = await start(version, {
      "/order": { get: answer(json(order(ref("Payment")))), post: body(json(order(ref("Payment")))) },
      "/both": { get: answer(json({ type: "object", properties: { from: { oneOf: [ref("Card"), ref("Bank")] }, to: { oneOf: [ref("Bank"), ref("Wallet")] } } })) },
    });
    const at = () => response(page, "/order");
    assert.deepEqual(options(page, at()), ["details.method: Card", "details.method: Bank", "details.method: Digital wallet"]);
    await choose(page, at(), "details.method: Bank");
    assert.deepEqual(shownJson(page, at()), { id: 0, details: { method: BANK_OUT } });
    await choose(page, request(page, "/order"), "details.method: Bank");
    assert.deepEqual(shownJson(page, request(page, "/order")), { id: 0, details: { method: BANK_IN } });

    const both = () => response(page, "/both");
    assert.deepEqual(options(page, both()), ["from: Card", "from: Bank", "to: Digital wallet"]);
    await choose(page, both(), "to: Digital wallet");
    assert.deepEqual(shownJson(page, both()), { from: CARD_OUT, to: WALLET });
  },

  async discriminator(version) {
    const page = await start(version, {
      "/mapped": { get: answer(json(ref("Mapped"))) },
      "/unmapped": { get: answer(json(ref("Unmapped"))) },
    });
    const mapped = () => response(page, "/mapped");
    assert.deepEqual(shownJson(page, mapped()), { kind: "feline", lives: 0 });
    await choose(page, mapped(), "Dog");
    assert.deepEqual(shownJson(page, mapped()), { kind: "canine", tricks: 0 });
    await choose(page, response(page, "/unmapped"), "Dog");
    assert.deepEqual(shownJson(page, response(page, "/unmapped")), { kind: "Dog", tricks: 0 });
  },
};

const snapshot = async (version) => {
  const nullable = version.startsWith("3.1")
    ? { anyOf: [{ type: "string" }, { type: "null" }] }
    : { anyOf: [{ type: "string" }] };
  const page = await start(version, {
    "/plain": { post: { ...body(json(ref("Card"))), ...answer(json(ref("Bank"))), requestBody: { content: json(ref("Card")) } } },
    "/authored": { post: {
      requestBody: { content: json(ref("Payment"), { examples: { mine: { value: { a: 1 } }, other: { summary: "Other", value: { b: 2 } } } }) },
      ...answer(json(ref("Payment"), { example: { c: 3 } })),
    } },
    "/schema-example": { get: answer(json({ oneOf: [ref("Card"), ref("Bank")], example: { d: 4 } })) },
    "/single": { get: answer(json({ oneOf: [ref("Card")] })) },
    "/primitive": { get: answer(json({ type: "object", properties: { id: { oneOf: [{ type: "string" }, { type: "integer" }] }, note: nullable } })) },
    "/list": { get: answer(json({ type: "array", items: ref("Payment") })) },
    "/form": { post: body({ "application/x-www-form-urlencoded": { schema: ref("Card") } }) },
    "/param": { get: { parameters: [{ name: "q", in: "query", schema: { oneOf: [{ type: "string" }, { type: "integer" }] } }], responses: { 204: { description: "none" } } } },
  });
  // the ids of the tabs are random on every load
  return page.$$(".opblock").map((o) => o.outerHTML.replace(/(id|for|aria-controls|aria-labelledby)="[\w+/]{7}="/g, '$1="?"'));
};

if (!fs.existsSync(path.join(ROOT, "swagger-ui-bundle.js"))) {
  console.error(`no built bundle at ${ROOT} (run the build first)`);
  process.exit(2);
}
try {
  if (mode === "record" || mode === "unchanged") {
    const now = { "3.0.3": await snapshot("3.0.3"), "3.1.0": await snapshot("3.1.0") };
    if (mode === "record") fs.writeFileSync(BASELINE, JSON.stringify(now, null, 1) + "\n");
    else assert.deepEqual(now, JSON.parse(fs.readFileSync(BASELINE, "utf8")));
  } else if (tests[mode]) {
    for (const version of ["3.0.3", "3.1.0"]) await tests[mode](version);
  } else {
    console.error("usage: node variants.mjs responses|requests|nested|discriminator|unchanged|record");
    process.exit(2);
  }
  console.log(`OK: ${mode}`);
  process.exit(0);
} catch (e) {
  console.error(`FAIL: ${e.stack || e}`);
  process.exit(1);
}

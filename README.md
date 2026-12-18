# Swagger UI with an example for every oneOf and anyOf variant

<!-- modjolt:generated start -->
<img src="images/modjolt-mark.png" alt="ModJolt" width="160">

**Official [ModJolt](https://github.com/modjolt/modjolt) mod.** ModJolt: you describe the feature you want in an app, Claude Code builds it, and ModJolt keeps it working when the app updates. Not endorsed by the Swagger UI project or SmartBear.

![The original Swagger UI shows one example for a payment. With the mod, an Examples menu switches the request between Card, BankTransfer and GiftCard, and the response between Receipt and ConfirmationNeeded](images/variant-examples.gif)

**Try it now, nothing to install:** download [`swagger-ui-edition.html`](https://github.com/modjolt/swagger-ui-variant-examples/releases/latest/download/swagger-ui-edition.html) (4 MB) and open it in your browser. Switch between the original and the changed Swagger UI, and open your own OpenAPI file in it. Your file stays on your computer.

When a schema in [Swagger UI](https://github.com/swagger-api/swagger-ui) **5.36.0** has `oneOf` or `anyOf`, only the first variant gets an example. With this mod every variant has one, in responses and in request bodies, and the Examples menu that Swagger UI already has switches between them. You do not change your API definition.

It answers [Multiple responses using oneOf attribute do not appear in UI](https://github.com/swagger-api/swagger-ui/issues/3803): 391 votes on 2026-12-17, open since 2017. It also answers [the same request for request bodies](https://github.com/swagger-api/swagger-ui/issues/10765).

**Asked for in** [swagger-ui #3803](https://github.com/swagger-api/swagger-ui/issues/3803) ([our answer](https://github.com/swagger-api/swagger-ui/issues/3803#issuecomment-7801113221)), [swagger-ui #10765](https://github.com/swagger-api/swagger-ui/issues/10765).

## Install

**Runs on macOS.** Not tried on Linux yet.

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** Paste:

```text
Give me swagger-api/swagger-ui with this exact mod: https://github.com/modjolt/swagger-ui-variant-examples/tree/f6a4a74df5339bd6022c48ea7af6bd80802c4dfd/variant-examples and nothing else. Use ModJolt from its Claude Code plugin; if ModJolt is not installed, stop and ask me to run /plugin install modjolt --marketplace modjolt/modjolt first. Use a fresh copy of the Swagger UI version the mod names. Before the install, run modjolt config install "npm ci --ignore-scripts" in that copy, and set the build command with modjolt config build to exactly this: export NODE_ENV=production BABEL_ENV=production; mkdir -p "$MODJOLT_BUILD/app" && BROWSERSLIST_ENV=isomorphic-production node_modules/.bin/webpack --config webpack/bundle.js --output-path "$MODJOLT_BUILD/app" && BROWSERSLIST_ENV=browser-production node_modules/.bin/webpack --config webpack/stylesheets.js --output-path "$MODJOLT_BUILD/app" && node_modules/.bin/shx sed -i "s/\*zoom/zoom/g" "$MODJOLT_BUILD/app/swagger-ui.css" (the checks need the built files). Show me what the mod changes and stop for my own approval before any third-party code runs. Then open the working app.
```

Nothing from the mod runs until you approve it in your own terminal. The link is pinned to commit `f6a4a74df5339bd6022c48ea7af6bd80802c4dfd`.

## What it does and does not do

- **Names.** The menu shows the `title` of each variant, or the name of its schema.
- **Try it out.** The variant you choose is what Execute sends. What you typed stays available as "[Modified value]", as with examples written by hand.
- **Inside a schema.** A property with variants works too, up to three levels deep: `method: Card`, `method: BankTransfer`.
- **The discriminator is right.** Swagger UI 5.36.0 can leave the discriminator property out of the example, or show `"string"`. Here it has the value from `mapping`, or the name of the schema.
- **XML.** The root element is named after the variant.
- **Your own examples win.** If the definition has `example`, `examples` or `default`, nothing changes.

**Five changes in one copy.** The demo page and the two files in the [release](https://github.com/modjolt/swagger-ui-variant-examples/releases/latest) hold this mod and our four other Swagger UI mods:

| Request | Votes | Mod |
|---|---|---|
| [An example for every variant](https://github.com/swagger-api/swagger-ui/issues/3803) | 391 | this one |
| [Required OAuth scopes on every operation](https://github.com/swagger-api/swagger-ui/issues/5062) | 98 | [oauth-scopes](https://github.com/modjolt/swagger-ui-oauth-scopes) |
| [Links to schemas](https://github.com/swagger-api/swagger-ui/issues/1369) | 67 | [model-links](https://github.com/modjolt/swagger-ui-model-links) |
| [A padlock that is closed until you log in](https://github.com/swagger-api/swagger-ui/issues/4402) | 64 | [lock-icon](https://github.com/modjolt/swagger-ui-lock-icon) |
| [Parameter examples as placeholders](https://github.com/swagger-api/swagger-ui/issues/5776) | 59 | [example-placeholders](https://github.com/modjolt/swagger-ui-example-placeholders) |

**Use it in your own page.** If you serve the files of `swagger-ui-dist` 5.36.0 yourself, put `swagger-ui-bundle.js` and `swagger-ui.css` from the release in place of yours. `parameterExamplesAsPlaceholders: false` turns the last change off.

**Work in Swagger UI itself.** [Pull request 11054](https://github.com/swagger-api/swagger-ui/pull/11054) is open and does this for request bodies. This mod was written separately, and also covers responses, properties inside a schema and the discriminator.

**Limits.** A menu has at most 50 variants. When several properties have variants, the menu changes one of them at a time. A list whose items have variants still shows one of each in the same example, as before. Forms (`multipart`, `x-www-form-urlencoded`) with fields have no menu.

**Without ModJolt.** It is an ordinary patch. With Node.js 22:

```bash
git clone --depth 1 -b v5.36.0 https://github.com/swagger-api/swagger-ui.git swagger-ui-variant-examples-app
cd swagger-ui-variant-examples-app
curl -fsSL https://raw.githubusercontent.com/modjolt/swagger-ui-variant-examples/main/variant-examples/patch.diff | git apply
npm ci --ignore-scripts
npm run build:bundle
```

The result is `dist/swagger-ui-bundle.js`.

**Tests.** The checks load the built Swagger UI, choose variants in the menus, press Execute and read what is sent, with OpenAPI 3.0 and 3.1. Each of the four abilities fails in plain 5.36.0 and works with the mod. Pages without variants, or with examples written by hand, are the same as before, character for character. Swagger UI's own unit tests pass. It was also tried on parts of the public API definitions of Discord and OpenAI (menus appear) and of GitHub, Adyen and Petstore (pages unchanged).

**Create.** Ask Claude to extend this mod and keep these checks. That stays on your machine until you share it.

**Share.** A mod you publish is a community mod under your name. It is not an official ModJolt mod.

## Checks and the tested code

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. | 2026-12-17, on a Mac, with ModJolt 0.4.0-rc.6. Code: Swagger UI v5.36.0, mod tree `f6a4a74df5339bd6022c48ea7af6bd80802c4dfd`. Evidence: `variant-examples/images/variant-examples.gif` in that tree. Checks: `responses`, `requests`, `nested`, `discriminator` and `stock-unchanged`. |
| Linux | The app can run on Linux. | Not recorded. |

Checked with Node.js 22. The build makes swagger-ui-bundle.js and swagger-ui.css in about 15 seconds. The checks need no browser.

## Licence

Independent mod, not endorsed by the Swagger UI project or SmartBear; the code change follows Swagger UI's Apache-2.0 licence ([UPSTREAM-LICENSE](variant-examples/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

Made with [ModJolt](https://github.com/modjolt/modjolt). Make the feature. Keep the change. Share the feature, not the fork.
<!-- modjolt:generated end -->

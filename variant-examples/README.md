<!-- modjolt:generated start -->

# swagger-api/swagger-ui: I want Swagger UI to show an example for every oneOf and anyOf variant, in…

**ModJolt**

A community mod. Not reviewed by ModJolt. Not endorsed by swagger-ui.

I want Swagger UI to show an example for every oneOf and anyOf variant, in responses and in request bodies, with a menu to choose between them (swagger-api/swagger-ui#3803, #10765)

No evidence has been approved.

## Use

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** There is no link to paste. The request appears when the mod is published. Until then this copy is the mod.

To run it yourself: approve it in your own terminal, then `modjolt use`.

Nothing from the mod runs until you approve it in your own terminal. ModJolt is tested with Node.js 20, 22 and 24.

## Share

Nothing is sent until you approve a publish plan in your own terminal. The repository would be under your GitHub account. The description would not call it an official ModJolt mod.

## Where it runs, and what was checked

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. The checks ran the app on the host. | Code: commit `d157bfe09171` (from tag `v5.36.0`), mod content `9c74511677ee`. Environment: macOS 27.3 (Apple silicon), on the host. Checks: responses passed, requests passed, nested passed, discriminator passed, stock-unchanged passed. Date: 2026-12-17. ModJolt 0.4.0-rc.6. |
| Linux | Not recorded. | Not recorded. |

ModJolt has not reviewed this mod. The author's own verification is not assumed: ModJolt runs every check again on your machine when you import it. The checks ran with Node 22.22.1.

## What it does and does not do

It changes these files of swagger-api/swagger-ui at commit `d157bfe09171` (from tag `v5.36.0`):

- `src/core/components/response.jsx`
- `src/core/plugins/oas3/components/request-body.jsx`
- `src/core/utils/variant-examples.js`
- `test/unit/core/utils/variant-examples.js`

| Check | What it shows | Command |
|---|---|---|
| `responses` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/variants.mjs" responses` |
| `requests` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/variants.mjs" requests` |
| `nested` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/variants.mjs" nested` |
| `discriminator` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/variants.mjs" discriminator` |
| `stock-unchanged` | guard: passed with and without the mod | `node "$MODJOLT_CHECKS/variants.mjs" unchanged` |

The app's own tests: run by the author with this mod (`modjolt test`): the app's own tests pass with your mods.

It does not touch your existing copies of swagger-ui or their data: your agent fetches a fresh copy. Undo restores code, not data the app stored while the mod ran. A check proves the behaviour it tests, not that the code is safe.

**Safety.** Someone else's code. Its checks, dependency install and build then run in the operating system's sandbox and with no network (the dependency download alone reaches package registries, and runs no scripts; the dependencies' install scripts, the app's own lifecycle scripts such as `prepare`, and builds then run sandboxed without network). The app then runs with your own rights.

## Licence

- Upstream: [swagger-api/swagger-ui](https://github.com/swagger-api/swagger-ui), Apache-2.0; its licence file: [UPSTREAM-LICENSE](UPSTREAM-LICENSE) (`LICENSE`). The change follows the upstream licence.
- This repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)), unless their creator says otherwise.
- This mod: ModJolt
- Independent of the swagger-api/swagger-ui project. Licence notices stay if the credit below is removed.

<!-- modjolt:generated end -->

Made with [ModJolt](https://github.com/modjolt/modjolt). This line may be removed. The licence notice stays.

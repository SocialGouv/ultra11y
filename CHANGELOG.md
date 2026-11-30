# Changelog

All notable changes to this project are documented here, generated automatically from the Conventional Commits by semantic-release.

## [9.7.1](https://github.com/SocialGouv/ultra11y/compare/v9.7.0...v9.7.1) (2026-11-30)


### Bug Fixes

* **audit:** find untracked files when --since/--changed runs from a package subdirectory ([#241](https://github.com/SocialGouv/ultra11y/issues/241)) ([2f06b36](https://github.com/SocialGouv/ultra11y/commit/2f06b36ad5556488d38497bbcec80af125fd9142))

# [9.7.0](https://github.com/SocialGouv/ultra11y/compare/v9.6.6...v9.7.0) (2026-11-30)


### Features

* **review:** adjudicate only what a pull request changes (verify --manual --since) ([#240](https://github.com/SocialGouv/ultra11y/issues/240)) ([a3823fa](https://github.com/SocialGouv/ultra11y/commit/a3823fa287a448a588c9b00419776d02785ca3a5))

## [9.6.6](https://github.com/SocialGouv/ultra11y/compare/v9.6.5...v9.6.6) (2026-11-25)


### Bug Fixes

* **axe:** axe-core's own French locale under --lang fr ([#239](https://github.com/SocialGouv/ultra11y/issues/239)) ([40013cd](https://github.com/SocialGouv/ultra11y/commit/40013cd08dc1aa0196f114c170dd4d14036f1c81)), closes [#238](https://github.com/SocialGouv/ultra11y/issues/238)

## [9.6.5](https://github.com/SocialGouv/ultra11y/compare/v9.6.4...v9.6.5) (2026-11-25)


### Bug Fixes

* **report:** French default text, sample pages counted as pages with their journey states folded in, distinct no-page labels ([#237](https://github.com/SocialGouv/ultra11y/issues/237)) ([b802ee3](https://github.com/SocialGouv/ultra11y/commit/b802ee35b29a30005ebb23d712b4ea4c24c604f2)), closes [#232](https://github.com/SocialGouv/ultra11y/issues/232) [#232](https://github.com/SocialGouv/ultra11y/issues/232)

## [9.6.4](https://github.com/SocialGouv/ultra11y/compare/v9.6.3...v9.6.4) (2026-11-25)


### Bug Fixes

* **adjudicate:** grounded page verdicts on still-manual criteria, absence-based page NA, findings not shown on a page ([#234](https://github.com/SocialGouv/ultra11y/issues/234)) ([60d7c84](https://github.com/SocialGouv/ultra11y/commit/60d7c84853013326c389e9773a7ac0f6442d6552)), closes [#231](https://github.com/SocialGouv/ultra11y/issues/231)

## [9.6.3](https://github.com/SocialGouv/ultra11y/compare/v9.6.2...v9.6.3) (2026-11-25)


### Bug Fixes

* **adjudicate:** decision protocols in every brief, whole methodologies, adjudication.md by RGAA criterion ([#236](https://github.com/SocialGouv/ultra11y/issues/236)) ([39bcaed](https://github.com/SocialGouv/ultra11y/commit/39bcaed4702c9934bef01dcbd2e9bfacb278488c))

## [9.6.2](https://github.com/SocialGouv/ultra11y/compare/v9.6.1...v9.6.2) (2026-11-25)


### Bug Fixes

* **cli:** first-run ledger, real invocation in hints, render and journey messages, one retry on a closed browser ([#235](https://github.com/SocialGouv/ultra11y/issues/235)) ([8e58705](https://github.com/SocialGouv/ultra11y/commit/8e58705235c38ebba4b8299098c2a90a27d4069a)), closes [#233](https://github.com/SocialGouv/ultra11y/issues/233)

## [9.6.1](https://github.com/SocialGouv/ultra11y/compare/v9.6.0...v9.6.1) (2026-11-25)


### Bug Fixes

* **adjudicate:** one evidence class per content across pages, on-topic subjects, the verdict contract written once ([#228](https://github.com/SocialGouv/ultra11y/issues/228)) ([10c46bb](https://github.com/SocialGouv/ultra11y/commit/10c46bbe586f15d3280b61d022f4b2f95987c8ef)), closes [#222](https://github.com/SocialGouv/ultra11y/issues/222)
* **documents:** one entry per PDF content, and docs aligned with the code ([#227](https://github.com/SocialGouv/ultra11y/issues/227)) ([f98e79d](https://github.com/SocialGouv/ultra11y/commit/f98e79da7cc436c686031bcd577d98209bcfc357)), closes [#225](https://github.com/SocialGouv/ultra11y/issues/225) [#225](https://github.com/SocialGouv/ultra11y/issues/225)
* **scan:** discovery and scan check HTTP status, follow only harmless redirects, resolve links against the landing URL ([#229](https://github.com/SocialGouv/ultra11y/issues/229)) ([c2ede49](https://github.com/SocialGouv/ultra11y/commit/c2ede49724fe2391659f50d367f4c73b427a51e6)), closes [#224](https://github.com/SocialGouv/ultra11y/issues/224)
* **verify:** exit 1 on an incomplete fold and name the criterion on every refusal line ([#226](https://github.com/SocialGouv/ultra11y/issues/226)) ([e4b638c](https://github.com/SocialGouv/ultra11y/commit/e4b638cee3147419264ccbd675f7e9fe32155f2e)), closes [#223](https://github.com/SocialGouv/ultra11y/issues/223)

# [9.6.0](https://github.com/SocialGouv/ultra11y/compare/v9.5.0...v9.6.0) (2026-11-25)


### Features

* **report:** opt-in DSFR theme read from the audited project ([#221](https://github.com/SocialGouv/ultra11y/issues/221)) ([364e894](https://github.com/SocialGouv/ultra11y/commit/364e894f749a4b3f22ceea4d9101fefd40fcaeb5))

# [9.5.0](https://github.com/SocialGouv/ultra11y/compare/v9.4.0...v9.5.0) (2026-11-25)


### Features

* French by default for everything user-facing (CLI, reports, README, site, skills) ([#220](https://github.com/SocialGouv/ultra11y/issues/220)) ([393e5e5](https://github.com/SocialGouv/ultra11y/commit/393e5e52c6bcbc3da669fc8b6f2e1326a0e5f9db))

# [9.4.0](https://github.com/SocialGouv/ultra11y/compare/v9.3.0...v9.4.0) (2026-11-25)


### Features

* **serve:** local results server with audit history, evolution and static export ([#219](https://github.com/SocialGouv/ultra11y/issues/219)) ([75ad7c0](https://github.com/SocialGouv/ultra11y/commit/75ad7c09ca27d2c44f0d2e7766d2d373d345e656))

# [9.3.0](https://github.com/SocialGouv/ultra11y/compare/v9.2.0...v9.3.0) (2026-11-25)


### Features

* **rgaa:** decide every criterion: media and screen-reader probes, coverage matrix, application map ([#218](https://github.com/SocialGouv/ultra11y/issues/218)) ([9cb0f85](https://github.com/SocialGouv/ultra11y/commit/9cb0f85caeca3efcdcea4421202ea9058718fe24)), closes [#208](https://github.com/SocialGouv/ultra11y/issues/208)

# [9.2.0](https://github.com/SocialGouv/ultra11y/compare/v9.1.0...v9.2.0) (2026-11-25)


### Features

* **review:** render only the pages a pull request touches, block only on new non-conformities ([#216](https://github.com/SocialGouv/ultra11y/issues/216)) ([168f232](https://github.com/SocialGouv/ultra11y/commit/168f23234f20b86f3490e30111bc37c76f6197aa)), closes [#209](https://github.com/SocialGouv/ultra11y/issues/209)

# [9.1.0](https://github.com/SocialGouv/ultra11y/compare/v9.0.2...v9.1.0) (2026-11-25)


### Features

* **render:** snapshot rendered components in Chromium and show them in the report ([#217](https://github.com/SocialGouv/ultra11y/issues/217)) ([d626da9](https://github.com/SocialGouv/ultra11y/commit/d626da9507eae4c722cb042b664efa200f99dd36)), closes [#210](https://github.com/SocialGouv/ultra11y/issues/210)

## [9.0.2](https://github.com/SocialGouv/ultra11y/compare/v9.0.1...v9.0.2) (2026-11-25)


### Bug Fixes

* **scan:** the stateful scan e2e no longer races the input-overflow measure ([#206](https://github.com/SocialGouv/ultra11y/issues/206)) ([#207](https://github.com/SocialGouv/ultra11y/issues/207)) ([fde7972](https://github.com/SocialGouv/ultra11y/commit/fde79723fb9b0d83f25dc7c5f76dcf4128bf423d))

## [9.0.1](https://github.com/SocialGouv/ultra11y/compare/v9.0.0...v9.0.1) (2026-11-25)


### Bug Fixes

* **rgaa:** an image with no alt attribute is a non-conformity, never a mere candidate ([#203](https://github.com/SocialGouv/ultra11y/issues/203)) ([#205](https://github.com/SocialGouv/ultra11y/issues/205)) ([c0d1890](https://github.com/SocialGouv/ultra11y/commit/c0d18902f56e51fa2b2a2168feef9636696cb25b))

# [9.0.0](https://github.com/SocialGouv/ultra11y/compare/v8.5.1...v9.0.0) (2026-11-25)


* feat!: RGAA is the only standard ultra11y shows, WCAG stays as internal mapping ([#202](https://github.com/SocialGouv/ultra11y/issues/202)) ([ff820ce](https://github.com/SocialGouv/ultra11y/commit/ff820ce53aa328ee2dac1b786b8c6e9559367291)), closes [#194](https://github.com/SocialGouv/ultra11y/issues/194) [#194](https://github.com/SocialGouv/ultra11y/issues/194)


### BREAKING CHANGES

* the default standard is RGAA 4.1.2 and no WCAG report,
grid or rate is produced any more. `--standard wcag` exits 2, `audit --json`
writes the RGAA document (engine result under `core`), reports are named
rgaa-YYYY-MM-DD.md, output defaults to French without a repo language, and
the `pack` command and `--pack`/`--override`/`--guidance` flags are removed.

## [8.5.1](https://github.com/SocialGouv/ultra11y/compare/v8.5.0...v8.5.1) (2026-11-25)


### Bug Fixes

* **snapshot:** dropped behaviour entries never read as absence, and journey steps count only the page's own timers ([#198](https://github.com/SocialGouv/ultra11y/issues/198)) ([#200](https://github.com/SocialGouv/ultra11y/issues/200)) ([c3f3894](https://github.com/SocialGouv/ultra11y/commit/c3f3894d350aee26925ed6af2be5e3fc7714304e))

# [8.5.0](https://github.com/SocialGouv/ultra11y/compare/v8.4.0...v8.5.0) (2026-11-25)


### Features

* **adjudicate:** a verdict can settle each page on its own evidence ([#199](https://github.com/SocialGouv/ultra11y/issues/199)) ([90155d0](https://github.com/SocialGouv/ultra11y/commit/90155d08aad45af155418e1f0188634cf5e15624)), closes [#197](https://github.com/SocialGouv/ultra11y/issues/197) [#197](https://github.com/SocialGouv/ultra11y/issues/197)

# [8.4.0](https://github.com/SocialGouv/ultra11y/compare/v8.3.0...v8.4.0) (2026-11-24)


### Features

* **snapshot:** the page's JS behaviour is recorded and reaches the criteria it decides ([#195](https://github.com/SocialGouv/ultra11y/issues/195)) ([b7a98c9](https://github.com/SocialGouv/ultra11y/commit/b7a98c95186ec69a4d52acdcb7d09f626fe368c0)), closes [#190](https://github.com/SocialGouv/ultra11y/issues/190) [#190](https://github.com/SocialGouv/ultra11y/issues/190) [#190](https://github.com/SocialGouv/ultra11y/issues/190) [#190](https://github.com/SocialGouv/ultra11y/issues/190)

# [8.3.0](https://github.com/SocialGouv/ultra11y/compare/v8.2.0...v8.3.0) (2026-11-24)


### Bug Fixes

* **scan:** autofocus no longer fakes a missing focus, reflow reports clipped content, consent placeholders are tagged ([#193](https://github.com/SocialGouv/ultra11y/issues/193)) ([8379e87](https://github.com/SocialGouv/ultra11y/commit/8379e8747d57f510ed9f556b6ddc141cde7233a7)), closes [#184](https://github.com/SocialGouv/ultra11y/issues/184) [#184](https://github.com/SocialGouv/ultra11y/issues/184)


### Features

* **journey:** the agent writes journeys, ultra11y replays them with axe and keyboard checks ([#192](https://github.com/SocialGouv/ultra11y/issues/192)) ([1846ed2](https://github.com/SocialGouv/ultra11y/commit/1846ed219f8d833d6e6f006b67d5b01c46d24c3e)), closes [#189](https://github.com/SocialGouv/ultra11y/issues/189) [#189](https://github.com/SocialGouv/ultra11y/issues/189)

# [8.2.0](https://github.com/SocialGouv/ultra11y/compare/v8.1.0...v8.2.0) (2026-11-24)


### Bug Fixes

* **adjudicate:** briefs print the RGAA definitions whole, the ones that decide the verdict included ([#188](https://github.com/SocialGouv/ultra11y/issues/188)) ([fc77b04](https://github.com/SocialGouv/ultra11y/commit/fc77b047120bf6538c0e1c7b9a313818e96576fe)), closes [#182](https://github.com/SocialGouv/ultra11y/issues/182) [#182](https://github.com/SocialGouv/ultra11y/issues/182)


### Features

* **pages:** a deterministic RGAA sample proposal, the same site gives the same pages ([#187](https://github.com/SocialGouv/ultra11y/issues/187)) ([0287591](https://github.com/SocialGouv/ultra11y/commit/02875913a1ef738a3c80521718489159dfc580aa)), closes [#185](https://github.com/SocialGouv/ultra11y/issues/185) [#185](https://github.com/SocialGouv/ultra11y/issues/185)

# [8.1.0](https://github.com/SocialGouv/ultra11y/compare/v8.0.0...v8.1.0) (2026-11-24)


### Features

* **adjudicate:** RGAA guidance for 9.4, 10.10, 10.11, 6.1, 12.3, a severity rubric and 8.7 candidates ([#183](https://github.com/SocialGouv/ultra11y/issues/183)) ([#186](https://github.com/SocialGouv/ultra11y/issues/186)) ([cfa2385](https://github.com/SocialGouv/ultra11y/commit/cfa23856a64f84c53479794e2f9437d00d195076))

# [8.0.0](https://github.com/SocialGouv/ultra11y/compare/v7.2.0...v8.0.0) (2026-11-24)


* feat!: ultra11y renders the HTML itself and no longer reads the project's tests ([#181](https://github.com/SocialGouv/ultra11y/issues/181)) ([6e9b3ac](https://github.com/SocialGouv/ultra11y/commit/6e9b3ac0e7976d4d3ce00dcdc8f1cf6b7989b345)), closes [#178](https://github.com/SocialGouv/ultra11y/issues/178) [#178](https://github.com/SocialGouv/ultra11y/issues/178)


### BREAKING CHANGES

* the ultra11y/vitest and ultra11y/jest exports, `capture
write`, render --setup and render --scaffold are removed, .snap files are no
longer audited, and `render [<dir>]` now runs the snapshot engine.

# [7.2.0](https://github.com/SocialGouv/ultra11y/compare/v7.1.0...v7.2.0) (2026-11-23)


### Features

* **scan:** one pinned axe-core for scan and ultra11y/playwright, and every discovered route accounted for ([#177](https://github.com/SocialGouv/ultra11y/issues/177)) ([d7dfc69](https://github.com/SocialGouv/ultra11y/commit/d7dfc69c1aec1bab1fcd8b75a5bdc0b4ea01c64a)), closes [#170](https://github.com/SocialGouv/ultra11y/issues/170) [#170](https://github.com/SocialGouv/ultra11y/issues/170)

# [7.1.0](https://github.com/SocialGouv/ultra11y/compare/v7.0.0...v7.1.0) (2026-11-23)


### Features

* audit what the app renders from its unit tests, Jest/Vitest snapshots and ultra11y/jest, ultra11y/vitest ([#176](https://github.com/SocialGouv/ultra11y/issues/176)) ([e0245ea](https://github.com/SocialGouv/ultra11y/commit/e0245eabde8f0c7ef5fbbefd659f206843593fb2)), closes [#169](https://github.com/SocialGouv/ultra11y/issues/169) [#169](https://github.com/SocialGouv/ultra11y/issues/169)

# [7.0.0](https://github.com/SocialGouv/ultra11y/compare/v6.0.0...v7.0.0) (2026-11-23)


* feat!: ultra11y is a skill and a test-runner library, nothing else ([#172](https://github.com/SocialGouv/ultra11y/issues/172)) ([d76223d](https://github.com/SocialGouv/ultra11y/commit/d76223d7b667740558be43a88691d403990f9665)), closes [#168](https://github.com/SocialGouv/ultra11y/issues/168) [#168](https://github.com/SocialGouv/ultra11y/issues/168)


### BREAKING CHANGES

* the mcp, dev, judge, affected and import commands, audit
--lite, --format sarif|github, init --ci, the --baseline gate, render --e2e,
pages --diff, scan --runtime docker and the remediation formats are removed.

# [6.0.0](https://github.com/SocialGouv/ultra11y/compare/v5.59.0...v6.0.0) (2026-11-23)


* feat!: remove the GitHub Action and the GitLab CI path, CI audits run through iterion ([#165](https://github.com/SocialGouv/ultra11y/issues/165)) ([#167](https://github.com/SocialGouv/ultra11y/issues/167)) ([06039ba](https://github.com/SocialGouv/ultra11y/commit/06039bab05b486947094d1ddc17755a3b69f8fe1))


### BREAKING CHANGES

* the GitHub Action (`uses: SocialGouv/ultra11y@vN`) and the
GitLab CI template are no longer shipped. Existing pins on older tags keep
working; new CI setups should run iterion's rgaa-audit bot.

# [5.59.0](https://github.com/SocialGouv/ultra11y/compare/v5.58.5...v5.59.0) (2026-11-23)


### Features

* **orchestrate:** harness-neutral batches and prompts, the Workflow script rendered from them ([#158](https://github.com/SocialGouv/ultra11y/issues/158)) ([#166](https://github.com/SocialGouv/ultra11y/issues/166)) ([b22eb8d](https://github.com/SocialGouv/ultra11y/commit/b22eb8d250a3e2331f5844d4fd8d79688f80d7c2))

## [5.58.5](https://github.com/SocialGouv/ultra11y/compare/v5.58.4...v5.58.5) (2026-11-23)


### Bug Fixes

* **pages:** each page's RGAA rate is conforming ÷ (conforming + non-conforming), with what stays open beside it ([#156](https://github.com/SocialGouv/ultra11y/issues/156)) ([#163](https://github.com/SocialGouv/ultra11y/issues/163)) ([9bf495f](https://github.com/SocialGouv/ultra11y/commit/9bf495f7e370839019c530e7de3a191ea33337b4))

## [5.58.4](https://github.com/SocialGouv/ultra11y/compare/v5.58.3...v5.58.4) (2026-11-23)


### Bug Fixes

* **rules:** a <head> rendered by an App Router layout with a metadata title is not a missing title ([#149](https://github.com/SocialGouv/ultra11y/issues/149)) ([#152](https://github.com/SocialGouv/ultra11y/issues/152)) ([d122c93](https://github.com/SocialGouv/ultra11y/commit/d122c938c99aada36a27e6a460b24abfd8441cdf))

## [5.58.3](https://github.com/SocialGouv/ultra11y/compare/v5.58.2...v5.58.3) (2026-11-09)


### Bug Fixes

* **pages:** each page gets its own rate, and PDFKit is recommended for untagged PDFs ([a9fc2ad](https://github.com/SocialGouv/ultra11y/commit/a9fc2adc678a6ea59d47d6cfd09ab10897783669)), closes [#148](https://github.com/SocialGouv/ultra11y/issues/148)

## [5.58.2](https://github.com/SocialGouv/ultra11y/compare/v5.58.1...v5.58.2) (2026-11-09)


### Bug Fixes

* **pages:** a non-conformity the agent ruled stays on the pages it was found on ([1804790](https://github.com/SocialGouv/ultra11y/commit/180479046e729627d308bceac17ee7069ac73c8b))

## [5.58.1](https://github.com/SocialGouv/ultra11y/compare/v5.58.0...v5.58.1) (2026-11-03)


### Bug Fixes

* **lite:** a page new to the baseline gates, and a route outside the sample is named ([#147](https://github.com/SocialGouv/ultra11y/issues/147)) ([d29cc62](https://github.com/SocialGouv/ultra11y/commit/d29cc62712b5378ec7d6150cd6132832662a19c6))

# [5.58.0](https://github.com/SocialGouv/ultra11y/compare/v5.57.5...v5.58.0) (2026-11-03)


### Features

* **lite:** a per-pull-request rendered regression gate — affected pages only, engine only, new findings only ([#145](https://github.com/SocialGouv/ultra11y/issues/145)) ([b24519c](https://github.com/SocialGouv/ultra11y/commit/b24519c30aacf917bf5d7c56edbec6fc23e6165c))

## [5.57.5](https://github.com/SocialGouv/ultra11y/compare/v5.57.4...v5.57.5) (2026-11-02)


### Bug Fixes

* **rules:** silence three static false findings seen on egapro — a title read into a caption, a dl group a component returns, a Next <Link> ([#137](https://github.com/SocialGouv/ultra11y/issues/137)) ([9b27d73](https://github.com/SocialGouv/ultra11y/commit/9b27d73e6034f9c41b1bb689a7cd83dd5676b8f0))

## [5.57.4](https://github.com/SocialGouv/ultra11y/compare/v5.57.3...v5.57.4) (2026-11-02)


### Bug Fixes

* **capture:** wait for a page to stop loading before collecting, mark a capture that never did, and add a full-page screenshot ([#135](https://github.com/SocialGouv/ultra11y/issues/135)) ([#143](https://github.com/SocialGouv/ultra11y/issues/143)) ([4b64b34](https://github.com/SocialGouv/ultra11y/commit/4b64b347bad5744098138511988ef8d5949803d3))

## [5.57.3](https://github.com/SocialGouv/ultra11y/compare/v5.57.2...v5.57.3) (2026-11-02)


### Bug Fixes

* **verify:** a partial worklist reports its coverage gaps as notInWorklist, not as rejections ([#136](https://github.com/SocialGouv/ultra11y/issues/136)) ([ce2bea5](https://github.com/SocialGouv/ultra11y/commit/ce2bea53775a1928de69e1b56ab7cdab87f8c866))

## [5.57.2](https://github.com/SocialGouv/ultra11y/compare/v5.57.1...v5.57.2) (2026-11-02)


### Bug Fixes

* **adjudicate:** briefs name only the capture files that exist, the 9.1 example follows the RGAA glossary, the contract documents the recommendation shape, and veraPDF's PDF/UA result rides along when installed ([#141](https://github.com/SocialGouv/ultra11y/issues/141)) ([c062557](https://github.com/SocialGouv/ultra11y/commit/c062557b315ae1a4e0d0dbb3b1c5aa37623854a9))
* **probes:** zoom and text-spacing report only what the stress changes, catch controls slid under another element, wait for relayout; reflow names the widening box ([#134](https://github.com/SocialGouv/ultra11y/issues/134)) ([#142](https://github.com/SocialGouv/ultra11y/issues/142)) ([f2240cd](https://github.com/SocialGouv/ultra11y/commit/f2240cd02d467529a84ff4053264f30790cee555))

## [5.57.1](https://github.com/SocialGouv/ultra11y/compare/v5.57.0...v5.57.1) (2026-11-02)


### Bug Fixes

* **adjudicate:** text subjects read rendered text; media, colour, contrast, form and site-map subjects harvest their real population ([#140](https://github.com/SocialGouv/ultra11y/issues/140)) ([d06af64](https://github.com/SocialGouv/ultra11y/commit/d06af64c7f1e37f7a7d2d7b8c63e9124bbb123a5))

# [5.57.0](https://github.com/SocialGouv/ultra11y/compare/v5.56.2...v5.57.0) (2026-11-02)


### Features

* **opencode:** one plugin file gates and registers skills on both OpenCode 1.x and 2.x ([#126](https://github.com/SocialGouv/ultra11y/issues/126)) ([364ab67](https://github.com/SocialGouv/ultra11y/commit/364ab67b2af2f0b9fb839c35ee80b73542a1f56d))

## [5.56.2](https://github.com/SocialGouv/ultra11y/compare/v5.56.1...v5.56.2) (2026-11-02)


### Bug Fixes

* **probes:** ignore a framework's dev-tools overlay in the focus walk, so 2.4.7 and 2.4.11 are measured in dev mode ([#128](https://github.com/SocialGouv/ultra11y/issues/128)) ([cc24c81](https://github.com/SocialGouv/ultra11y/commit/cc24c81d8e7cf2da84ef3dbe38a19927174f1dd6))

## [5.56.1](https://github.com/SocialGouv/ultra11y/compare/v5.56.0...v5.56.1) (2026-11-02)


### Bug Fixes

* **pdf:** text detection stays incomplete on unresolved references and deep forms, ASCII85 decodes under the stream cap, any /Encrypt is unreadable ([#122](https://github.com/SocialGouv/ultra11y/issues/122)) ([c1df165](https://github.com/SocialGouv/ultra11y/commit/c1df1652dde1c7d7d7e03147c8d3b753d547a5ea))

# [5.56.0](https://github.com/SocialGouv/ultra11y/compare/v5.55.5...v5.56.0) (2026-11-02)


### Features

* **pdf:** reach real-world documents — route links, behind a login, from the Playwright fixture, in the HTML report ([#119](https://github.com/SocialGouv/ultra11y/issues/119)) ([7ec6dec](https://github.com/SocialGouv/ultra11y/commit/7ec6decc5cbb7aaaf5615f4cf18cfc4f22c12f4c))

## [5.55.5](https://github.com/SocialGouv/ultra11y/compare/v5.55.4...v5.55.5) (2026-11-02)


### Bug Fixes

* **report:** report --json carries the pack's own conformance rate, operands and resolved standard, and ultra11y_fold stays inside its cwd ([#125](https://github.com/SocialGouv/ultra11y/issues/125)) ([66e704b](https://github.com/SocialGouv/ultra11y/commit/66e704b2cdd16b61edbc52e82bfbc3b85a2a7f2b))

## [5.55.4](https://github.com/SocialGouv/ultra11y/compare/v5.55.3...v5.55.4) (2026-11-02)


### Bug Fixes

* **collector:** count the elements a <noscript> reparses into, so analytics pixels no longer void the style digest ([#123](https://github.com/SocialGouv/ultra11y/issues/123)) ([a2a90e9](https://github.com/SocialGouv/ultra11y/commit/a2a90e913b5ee79314117234ea94df74e2ac9dbb))

## [5.55.3](https://github.com/SocialGouv/ultra11y/compare/v5.55.2...v5.55.3) (2026-11-02)


### Bug Fixes

* **axe-map,rendered:** axe label-title-only is never a blocking 4.1.2 failure; nontext-contrast skips hidden inputs and glyph-identified icon buttons ([#121](https://github.com/SocialGouv/ultra11y/issues/121)) ([5407d12](https://github.com/SocialGouv/ultra11y/commit/5407d128b061174a39427e464d36e3ace5496fcc))

## [5.55.2](https://github.com/SocialGouv/ultra11y/compare/v5.55.1...v5.55.2) (2026-11-02)


### Bug Fixes

* **rules:** a fragment inside a list, a bound id or labelledby, an sr-only label and a nested figure's caption are no longer findings ([#120](https://github.com/SocialGouv/ultra11y/issues/120)) ([cecd78e](https://github.com/SocialGouv/ultra11y/commit/cecd78ee0b91994f0cc160b5aa3f338391562f48))

## [5.55.1](https://github.com/SocialGouv/ultra11y/compare/v5.55.0...v5.55.1) (2026-11-02)


### Bug Fixes

* **report:** the CLI partial-audit warning and report --json say what the report says, with a remedy that fits the run ([#110](https://github.com/SocialGouv/ultra11y/issues/110)) ([d74601f](https://github.com/SocialGouv/ultra11y/commit/d74601ff81da61cb6ae2c7658e0fb3b343a9d7b1))

# [5.55.0](https://github.com/SocialGouv/ultra11y/compare/v5.54.4...v5.55.0) (2026-11-02)


### Features

* **pdf:** audit downloadable PDF documents as RGAA 13.3 evidence ([#98](https://github.com/SocialGouv/ultra11y/issues/98)) ([5e81f38](https://github.com/SocialGouv/ultra11y/commit/5e81f38e56e3a76bfcd3a85d5f48434f265b31d7))

## [5.54.4](https://github.com/SocialGouv/ultra11y/compare/v5.54.3...v5.54.4) (2026-11-02)


### Bug Fixes

* **adjudicate:** stop handing the adjudicator the presentational children of role="img" ([#109](https://github.com/SocialGouv/ultra11y/issues/109)) ([ebc8b85](https://github.com/SocialGouv/ultra11y/commit/ebc8b855ee60bebe19dce821375d778218013f8a))

## [5.54.3](https://github.com/SocialGouv/ultra11y/compare/v5.54.2...v5.54.3) (2026-11-02)


### Bug Fixes

* **rules:** list-structure no longer reports the <li>s of a fragment returned to the caller ([#107](https://github.com/SocialGouv/ultra11y/issues/107)) ([f46aa76](https://github.com/SocialGouv/ultra11y/commit/f46aa76e066191c1ecbe57b23278d3373ae05dcb))

## [5.54.2](https://github.com/SocialGouv/ultra11y/compare/v5.54.1...v5.54.2) (2026-11-02)


### Bug Fixes

* **collector,rendered:** align capture ordinals with the reparse; stop rendered false positives on DSFR links, text buttons and disabled controls ([#105](https://github.com/SocialGouv/ultra11y/issues/105)) ([c306466](https://github.com/SocialGouv/ultra11y/commit/c30646695c2f7e96fcbaedbe2b146ef9f6730702))

## [5.54.1](https://github.com/SocialGouv/ultra11y/compare/v5.54.0...v5.54.1) (2026-11-02)


### Bug Fixes

* **rgaa:** check rgaa 1.9.1 — a captioned <figure> must carry role figure|group and an aria-label identical to its figcaption ([#99](https://github.com/SocialGouv/ultra11y/issues/99)) ([ab537a4](https://github.com/SocialGouv/ultra11y/commit/ab537a4179f34321ee03b2a8c551b6bab3a3fc33))

# [5.54.0](https://github.com/SocialGouv/ultra11y/compare/v5.53.0...v5.54.0) (2026-11-02)


### Features

* **mcp:** ultra11y_fold — apply an adjudication over MCP as verify --apply does ([#102](https://github.com/SocialGouv/ultra11y/issues/102)) ([a706e98](https://github.com/SocialGouv/ultra11y/commit/a706e98d35fbe99bf3d1e0c57d2fe9e9be3dfe54))

# [5.53.0](https://github.com/SocialGouv/ultra11y/compare/v5.52.0...v5.53.0) (2026-11-02)


### Features

* **orchestrate:** a generic orchestration manifest of the adjudication loop ([#95](https://github.com/SocialGouv/ultra11y/issues/95)) ([fbc3a9c](https://github.com/SocialGouv/ultra11y/commit/fbc3a9c46484f0e190bdabfa636c40ddb7b578d8))

# [5.52.0](https://github.com/SocialGouv/ultra11y/compare/v5.51.2...v5.52.0) (2026-11-02)


### Features

* **adjudicate:** decidedBy: human — a named human auditor's verdict in the ledger and the reports ([#93](https://github.com/SocialGouv/ultra11y/issues/93)) ([9776ea3](https://github.com/SocialGouv/ultra11y/commit/9776ea3c1933f16ac00434300c5cf23e374cdf23))

## [5.51.2](https://github.com/SocialGouv/ultra11y/compare/v5.51.1...v5.51.2) (2026-11-02)


### Bug Fixes

* **forms:** stop reporting a field labelled through aria-labelledby={expr} or a caller's <label htmlFor> as « sans étiquette » ([#96](https://github.com/SocialGouv/ultra11y/issues/96)) ([afc54f2](https://github.com/SocialGouv/ultra11y/commit/afc54f20c25b616c4be3025ca3285235ca719320))

## [5.51.1](https://github.com/SocialGouv/ultra11y/compare/v5.51.0...v5.51.1) (2026-11-02)


### Bug Fixes

* **rules:** flag a form field whose aria-label overrides its visible <label> (rgaa 11.2.5 / wcag 2.5.3) ([#91](https://github.com/SocialGouv/ultra11y/issues/91)) ([0805e3b](https://github.com/SocialGouv/ultra11y/commit/0805e3bcdae7d0c84391acc975a9ddda31c79b2a))

# [5.51.0](https://github.com/SocialGouv/ultra11y/compare/v5.50.1...v5.51.0) (2026-11-02)


### Features

* **verify:** a read-only counter-review summary that keeps contested engine decisions unresolved ([#92](https://github.com/SocialGouv/ultra11y/issues/92)) ([6b0709b](https://github.com/SocialGouv/ultra11y/commit/6b0709bb40ef6925e30820c38d8b0990498bb637))

## [5.50.1](https://github.com/SocialGouv/ultra11y/compare/v5.50.0...v5.50.1) (2026-11-02)


### Bug Fixes

* **orchestrate:** generate and apply the report trial from one run context ([#89](https://github.com/SocialGouv/ultra11y/issues/89)) ([47a5d69](https://github.com/SocialGouv/ultra11y/commit/47a5d691c6b1f0edb1c9e582ce590a7aab4c2249))

# [5.50.0](https://github.com/SocialGouv/ultra11y/compare/v5.49.1...v5.50.0) (2026-11-02)


### Features

* **ledger:** root-aware file identity on both sides — relative source citations in a committed ledger ([#86](https://github.com/SocialGouv/ultra11y/issues/86)) ([1ad2c00](https://github.com/SocialGouv/ultra11y/commit/1ad2c0050bc1ac592fb58e6fc8d41b8036b61e53))
* **rgaa:** print the « taux moyen de conformité » beside the global rate ([#87](https://github.com/SocialGouv/ultra11y/issues/87)) ([313348f](https://github.com/SocialGouv/ultra11y/commit/313348fb5d528cc8d6d759b3b39d83c2ecf1d101))

## [5.49.1](https://github.com/SocialGouv/ultra11y/compare/v5.49.0...v5.49.1) (2026-10-29)


### Bug Fixes

* **ledger:** record citations and evidence files as paths a committed ledger can carry ([#80](https://github.com/SocialGouv/ultra11y/issues/80)) ([c91dbd8](https://github.com/SocialGouv/ultra11y/commit/c91dbd8b3b4cc808206deed83bdebb1792a6fbd9)), closes [#85](https://github.com/SocialGouv/ultra11y/issues/85)
* **mcp:** ultra11y_init writes a --fail-on token the CLI accepts ([#78](https://github.com/SocialGouv/ultra11y/issues/78)) ([fe85d32](https://github.com/SocialGouv/ultra11y/commit/fe85d3234274990a6539b953f0a69bb2adaccace))

# [5.49.0](https://github.com/SocialGouv/ultra11y/compare/v5.48.0...v5.49.0) (2026-10-29)


### Bug Fixes

* **standards:** re-stamp a vendored source only when its data changed ([#77](https://github.com/SocialGouv/ultra11y/issues/77)) ([e3e9d97](https://github.com/SocialGouv/ultra11y/commit/e3e9d97773d673545282aa7e4afca5d83ef225bc))


### Features

* **scan:** launch an explicit browser with --browser-path / ULTRA11Y_BROWSER_PATH ([#76](https://github.com/SocialGouv/ultra11y/issues/76)) ([9590579](https://github.com/SocialGouv/ultra11y/commit/9590579e06e3d2b732a9e7a7ca3811ca3070c7fc))

# [5.48.0](https://github.com/SocialGouv/ultra11y/compare/v5.47.1...v5.48.0) (2026-10-28)


### Features

* **rgaa:** release the criterion-by-criterion review and the action's exclude input ([#74](https://github.com/SocialGouv/ultra11y/issues/74)) ([9fa8cd6](https://github.com/SocialGouv/ultra11y/commit/9fa8cd61e34ff65150db3a854444f5b68743e9aa)), closes [#73](https://github.com/SocialGouv/ultra11y/issues/73) [#65](https://github.com/SocialGouv/ultra11y/issues/65)

## [5.47.1](https://github.com/SocialGouv/ultra11y/compare/v5.47.0...v5.47.1) (2026-10-28)


### Bug Fixes

* **skill:** make the full RGAA route true, and never truncate the conformity trial ([#71](https://github.com/SocialGouv/ultra11y/issues/71)) ([29c78d4](https://github.com/SocialGouv/ultra11y/commit/29c78d40a73e9e5603c9f70820e1a19ca8fcce0d)), closes [#68](https://github.com/SocialGouv/ultra11y/issues/68)

# [5.47.0](https://github.com/SocialGouv/ultra11y/compare/v5.46.0...v5.47.0) (2026-10-28)


### Features

* **report:** add table of contents ([#58](https://github.com/SocialGouv/ultra11y/issues/58)) ([5841a8b](https://github.com/SocialGouv/ultra11y/commit/5841a8b99f987e867f01fc7fbc04eece1a6f798c)), closes [#link](https://github.com/SocialGouv/ultra11y/issues/link)

# [5.46.0](https://github.com/SocialGouv/ultra11y/compare/v5.45.1...v5.46.0) (2026-10-28)


### Features

* **act:** raise static recall on the W3C ACT corpus to 168/187 ([#67](https://github.com/SocialGouv/ultra11y/issues/67)) ([9fdb85b](https://github.com/SocialGouv/ultra11y/commit/9fdb85b1a1b55bb499c78f655fcac608ec2a287c))

## [5.45.1](https://github.com/SocialGouv/ultra11y/compare/v5.45.0...v5.45.1) (2026-10-28)


### Bug Fixes

* **build:** rebuild the bundle from a project-local node_modules ([#63](https://github.com/SocialGouv/ultra11y/issues/63)) ([247861c](https://github.com/SocialGouv/ultra11y/commit/247861cfcccee45b92cb0ccf97a82eae353b95c4)), closes [#62](https://github.com/SocialGouv/ultra11y/issues/62) [#61](https://github.com/SocialGouv/ultra11y/issues/61)
* **verify:** put agent « non applicable » verdicts on trial ([#62](https://github.com/SocialGouv/ultra11y/issues/62)) ([922847a](https://github.com/SocialGouv/ultra11y/commit/922847a5af023124e52744ce5c8e586124728d74))

# [5.45.0](https://github.com/SocialGouv/ultra11y/compare/v5.44.0...v5.45.0) (2026-10-20)


### Features

* **scan:** print a pages summary with scan --merge --json ([#55](https://github.com/SocialGouv/ultra11y/issues/55)) ([5f621b8](https://github.com/SocialGouv/ultra11y/commit/5f621b82ff883bfae770eaa55a26632800689ec0)), closes [#46](https://github.com/SocialGouv/ultra11y/issues/46)

# [5.44.0](https://github.com/SocialGouv/ultra11y/compare/v5.43.5...v5.44.0) (2026-10-20)


### Features

* **scan:** honour --root for the page snapshots it writes ([#54](https://github.com/SocialGouv/ultra11y/issues/54)) ([cb20eeb](https://github.com/SocialGouv/ultra11y/commit/cb20eebcd4be5d4543958af609e3b6181a469f57)), closes [#47](https://github.com/SocialGouv/ultra11y/issues/47)

## [5.43.5](https://github.com/SocialGouv/ultra11y/compare/v5.43.4...v5.43.5) (2026-10-20)


### Bug Fixes

* **report:** stop counting a criterion left open as not applicable ([#56](https://github.com/SocialGouv/ultra11y/issues/56)) ([fb6e783](https://github.com/SocialGouv/ultra11y/commit/fb6e783dba972efd4672581551b1e7e4128d7c17)), closes [#42](https://github.com/SocialGouv/ultra11y/issues/42)

## [5.43.4](https://github.com/SocialGouv/ultra11y/compare/v5.43.3...v5.43.4) (2026-10-20)


### Bug Fixes

* **adjudicate:** refuse a bare NA on a criterion with harvested evidence ([#51](https://github.com/SocialGouv/ultra11y/issues/51)) ([fdb6970](https://github.com/SocialGouv/ultra11y/commit/fdb69702347640961daadaabb8f3701869e23172)), closes [#45](https://github.com/SocialGouv/ultra11y/issues/45)

## [5.43.3](https://github.com/SocialGouv/ultra11y/compare/v5.43.2...v5.43.3) (2026-10-20)


### Bug Fixes

* **adjudicate:** refuse a re-fold of a decided criterion instead of crashing ([#53](https://github.com/SocialGouv/ultra11y/issues/53)) ([7ab71ee](https://github.com/SocialGouv/ultra11y/commit/7ab71eec090133b863e793a666d7771b0c9bae8c)), closes [#43](https://github.com/SocialGouv/ultra11y/issues/43)

## [5.43.2](https://github.com/SocialGouv/ultra11y/compare/v5.43.1...v5.43.2) (2026-10-20)


### Bug Fixes

* **verify:** ground a trial's retained conformity with the fold's anchor fallback ([#57](https://github.com/SocialGouv/ultra11y/issues/57)) ([b755d2c](https://github.com/SocialGouv/ultra11y/commit/b755d2c2bc333eeef7b3884274c174b9acc6121c)), closes [#50](https://github.com/SocialGouv/ultra11y/issues/50)

## [5.43.1](https://github.com/SocialGouv/ultra11y/compare/v5.43.0...v5.43.1) (2026-10-20)


### Bug Fixes

* **grounding:** treat a URL file as unresolvable instead of a missing path ([#52](https://github.com/SocialGouv/ultra11y/issues/52)) ([c8f9178](https://github.com/SocialGouv/ultra11y/commit/c8f9178500fd81f0548e3c4c7b9f903f6a982ff5)), closes [#49](https://github.com/SocialGouv/ultra11y/issues/49)

# [5.43.0](https://github.com/SocialGouv/ultra11y/compare/v5.42.1...v5.43.0) (2026-10-14)


### Bug Fixes

* migrer les références maxgfr/ultra11y vers SocialGouv ([#48](https://github.com/SocialGouv/ultra11y/issues/48)) ([096d22d](https://github.com/SocialGouv/ultra11y/commit/096d22d0e664a93b65c726c36b602ff259473c46))
* **release:** publier depuis SocialGouv/ultra11y, plus depuis le fork maxgfr ([fc7cb3d](https://github.com/SocialGouv/ultra11y/commit/fc7cb3d38a1617b4eab25f0b121454373ac09eb1))


### Features

* **engine:** re-pin vendored engines ([4398eb8](https://github.com/SocialGouv/ultra11y/commit/4398eb8475a9e61929f86cd9fd7f0ee31a1eb702))
* **report:** un compte rendu pour le métier, la technique en annexe ([ebfebdf](https://github.com/SocialGouv/ultra11y/commit/ebfebdf8540b75f3d35b0131c1569b809cdb7e78)), closes [SocialGouv/egapro#4471](https://github.com/SocialGouv/egapro/issues/4471)

## [5.42.1](https://github.com/maxgfr/ultra11y/compare/v5.42.0...v5.42.1) (2026-09-01)


### Bug Fixes

* **probes,snapshot:** ne plus fabriquer de piège clavier, ni croire une couverture d'une autre époque ([92a3443](https://github.com/maxgfr/ultra11y/commit/92a34434d369f6eb4b6b688213c4050f4121d9cd))

# [5.42.0](https://github.com/maxgfr/ultra11y/compare/v5.41.2...v5.42.0) (2026-09-01)


### Bug Fixes

* **build:** ne plus publier un chunk `dist/` que plus rien n'importe ([7a476ee](https://github.com/maxgfr/ultra11y/commit/7a476ee300bee6eb3b5830c5b093f89a0979d789))
* **html-report,action:** un tableau de bord qui décrit le même run que le rapport d'à côté ([7995e40](https://github.com/maxgfr/ultra11y/commit/7995e40a67abcbc79e2a054ac5f2aebb8ba3b7a9))
* **ledger,probes,check:** fermer la deuxième série de trous trouvés en relecture adverse ([d653da0](https://github.com/maxgfr/ultra11y/commit/d653da0e8706a54a2dfabb68db5590c55fcacb6a))
* **probes,report:** fermer les faux conformes qu'une relecture adverse a trouvés après coup ([7a9a169](https://github.com/maxgfr/ultra11y/commit/7a9a169b0056792a106bdb679feaa70ab13cd74f))
* **probes:** ne plus conclure « conforme » sur une mesure jetée ou inachevée ([21f71a3](https://github.com/maxgfr/ultra11y/commit/21f71a30107a3051ad15922db8c911d7f608fb6a))
* **report:** brancher les trois bandeaux sur ce que le run a fait, et mesurer 4.1.3 ([c1886f5](https://github.com/maxgfr/ultra11y/commit/c1886f54ba63de63c976d2118e797a9108450489))
* **rgaa:** 10.1 quitte `completeBySilence` — sa règle regarde moins que son critère ([44984f6](https://github.com/maxgfr/ultra11y/commit/44984f6bce33a73c97c6be05732f66227c48871b))


### Features

* **ledger:** un verdict couvre ce qu'il a blanchi, pas seulement ce qui n'a pas bougé ([bd53d53](https://github.com/maxgfr/ultra11y/commit/bd53d53713536d92719d57a9b52a7f6ce941c5b4))
* **report:** publier le taux de conformité officiel du référentiel, pas celui du moteur ([2156b21](https://github.com/maxgfr/ultra11y/commit/2156b2105f4da01a8538d985ac5af66b7f71f874))

## [5.41.2](https://github.com/maxgfr/ultra11y/compare/v5.41.1...v5.41.2) (2026-08-31)


### Bug Fixes

* **probes:** ne pas lire une boîte animée comme un indicateur de focus ([88d22a5](https://github.com/maxgfr/ultra11y/commit/88d22a5426830b401cb327373a3498bb0b04403d))

## [5.41.1](https://github.com/maxgfr/ultra11y/compare/v5.41.0...v5.41.1) (2026-08-31)


### Bug Fixes

* **ci:** ne plus faire rougir le lane payant sur un « je ne sais pas » du modèle ([ec49d8d](https://github.com/maxgfr/ultra11y/commit/ec49d8d4c31cc7415a46c9f8b1e30cc7ffe4d8dd))

# [5.41.0](https://github.com/maxgfr/ultra11y/compare/v5.40.2...v5.41.0) (2026-08-31)


### Bug Fixes

* **probes:** lire l'anneau de focus dans les pseudo-éléments du proxy ([cb334a7](https://github.com/maxgfr/ultra11y/commit/cb334a759f74c729d0d42809ca6c45013ff6b97c))


### Features

* **engine:** re-pin vendored engines ([dd7aacd](https://github.com/maxgfr/ultra11y/commit/dd7aacd1d26444d8e1c5f3adcd5789b9c7363bea))

## [5.40.2](https://github.com/maxgfr/ultra11y/compare/v5.40.1...v5.40.2) (2026-08-31)


### Bug Fixes

* **derive:** keep the measure tier alive for packs that declare no automation contract ([f220683](https://github.com/maxgfr/ultra11y/commit/f220683159cc3033075d221abcfd8f45561adb5d))
* **judge:** halve a batch the dollar ceiling aborted instead of losing it whole ([e4ce8b5](https://github.com/maxgfr/ultra11y/commit/e4ce8b53757a2e10eecf245dd6916f0b8f832859))

## [5.40.1](https://github.com/maxgfr/ultra11y/compare/v5.40.0...v5.40.1) (2026-08-31)


### Bug Fixes

* **ci:** align adjudication budget contract ([ceabdc6](https://github.com/maxgfr/ultra11y/commit/ceabdc6e4240b3b369e1ac4a5b83ab2a087e3b25))
* **ci:** cap keyed adjudication per batch ([aaf625e](https://github.com/maxgfr/ultra11y/commit/aaf625e2f474e397caeaf977fa0398215bc373aa))
* harden adjudication completeness and audit scaling ([76a4872](https://github.com/maxgfr/ultra11y/commit/76a48723330461b2ee358858d759ae182f0a1381))

# [5.40.0](https://github.com/maxgfr/ultra11y/compare/v5.39.2...v5.40.0) (2026-08-29)


### Features

* **skill:** split detailed Claude reports from compact CI ([533f3cb](https://github.com/maxgfr/ultra11y/commit/533f3cb850271f6cd89f07e54339eea5f1b30896))

## [5.39.2](https://github.com/maxgfr/ultra11y/compare/v5.39.1...v5.39.2) (2026-08-29)


### Performance Improvements

* **action:** trim compact report artifacts ([56d0556](https://github.com/maxgfr/ultra11y/commit/56d0556249e78121987ce6e583fa05b545b82837))

## [5.39.1](https://github.com/maxgfr/ultra11y/compare/v5.39.0...v5.39.1) (2026-08-29)


### Bug Fixes

* **ci:** refresh the RGAA verdict ledger ([b71444f](https://github.com/maxgfr/ultra11y/commit/b71444f8bd17e3cc99c9348fc1ea0b6e7f5855e5))

# [5.39.0](https://github.com/maxgfr/ultra11y/compare/v5.38.5...v5.39.0) (2026-08-29)


### Features

* **action:** publish compact per-page status results ([3d118f4](https://github.com/maxgfr/ultra11y/commit/3d118f49565314d97ae2a3e80cb16d9c31706198))

## [5.38.5](https://github.com/maxgfr/ultra11y/compare/v5.38.4...v5.38.5) (2026-08-28)


### Bug Fixes

* **adjudicate:** route RGAA script alternatives to the model ([84577a4](https://github.com/maxgfr/ultra11y/commit/84577a41a5c33a5d81de349fc6e3856f2a195fcd))

## [5.38.4](https://github.com/maxgfr/ultra11y/compare/v5.38.3...v5.38.4) (2026-08-28)


### Bug Fixes

* **ci:** gate the single keyed adjudication directly ([60d7400](https://github.com/maxgfr/ultra11y/commit/60d740097dc99c7528e712f2db2bb13215530a8a))

## [5.38.3](https://github.com/maxgfr/ultra11y/compare/v5.38.2...v5.38.3) (2026-08-28)


### Bug Fixes

* keep GitLab pin aligned after releases [skip ci] ([66452aa](https://github.com/maxgfr/ultra11y/commit/66452aaa5592027e08610d33523238e0d405817a))

## [5.38.2](https://github.com/maxgfr/ultra11y/compare/v5.38.1...v5.38.2) (2026-08-28)


### Bug Fixes

* make exhaustive audits replayable and CI efficient [skip ci] ([62b40a7](https://github.com/maxgfr/ultra11y/commit/62b40a75f657d811b3193e01ea0c2ed077f8cca1))
* replay ledger citations across CI checkouts [skip ci] ([2054f46](https://github.com/maxgfr/ultra11y/commit/2054f4692d9d4e50528abd49d3f949bc788e1eaf))

## [5.38.1](https://github.com/maxgfr/ultra11y/compare/v5.38.0...v5.38.1) (2026-08-27)


### Bug Fixes

* harden RGAA auditing and adjudication ([0a7b3a8](https://github.com/maxgfr/ultra11y/commit/0a7b3a8f781048144c1302728d64911ae6590205))

# [5.38.0](https://github.com/maxgfr/ultra11y/compare/v5.37.1...v5.38.0) (2026-08-26)


### Features

* **rgaa:** expand deterministic criterion coverage ([0c0ab6b](https://github.com/maxgfr/ultra11y/commit/0c0ab6bf9c9699fe9594c9197ab74318e7a88d5a))

## [5.37.1](https://github.com/maxgfr/ultra11y/compare/v5.37.0...v5.37.1) (2026-08-26)


### Bug Fixes

* **rgaa:** keep judgment applicability open in reports ([8c2f105](https://github.com/maxgfr/ultra11y/commit/8c2f105d67555209d35d618b08c562ada782e297))

# [5.37.0](https://github.com/maxgfr/ultra11y/compare/v5.36.3...v5.37.0) (2026-08-26)


### Features

* **ci:** add deterministic RGAA pull request lane ([e138cde](https://github.com/maxgfr/ultra11y/commit/e138cdece2ab5f765d29f3a2e777d8be21f87081))

## [5.36.3](https://github.com/maxgfr/ultra11y/compare/v5.36.2...v5.36.3) (2026-08-26)


### Bug Fixes

* **ci:** allow exhaustive RGAA adjudication to finish ([9e296d6](https://github.com/maxgfr/ultra11y/commit/9e296d65bceadd8a2dd290090865c0bac275a90c))

## [5.36.2](https://github.com/maxgfr/ultra11y/compare/v5.36.1...v5.36.2) (2026-08-26)


### Bug Fixes

* **ci:** make Claude adjudication operational ([c9d3d48](https://github.com/maxgfr/ultra11y/commit/c9d3d48e9274721e48a0590b2b5edb26bd7e2c51))

## [5.36.1](https://github.com/maxgfr/ultra11y/compare/v5.36.0...v5.36.1) (2026-08-26)


### Bug Fixes

* **rgaa:** adjudicate every judgment criterion ([8ccf1da](https://github.com/maxgfr/ultra11y/commit/8ccf1da686f3aea94479c94255d73063fd6a7461))

# [5.36.0](https://github.com/maxgfr/ultra11y/compare/v5.35.4...v5.36.0) (2026-08-26)


### Features

* **rgaa:** make automation coverage exhaustive ([f5c36c8](https://github.com/maxgfr/ultra11y/commit/f5c36c8f26e1a0f17c181483d30517c8c9d641ab))

## [5.35.4](https://github.com/maxgfr/ultra11y/compare/v5.35.3...v5.35.4) (2026-08-25)


### Bug Fixes

* keep adjudication residue informational ([eb73e32](https://github.com/maxgfr/ultra11y/commit/eb73e32da8a19413135a68592384f0974d836099))

## [5.35.3](https://github.com/maxgfr/ultra11y/compare/v5.35.2...v5.35.3) (2026-08-25)


### Bug Fixes

* preserve partial RGAA refutations ([dd33c1d](https://github.com/maxgfr/ultra11y/commit/dd33c1da35a3125f912143d4bb16a971adc4dbc3))

## [5.35.2](https://github.com/maxgfr/ultra11y/compare/v5.35.1...v5.35.2) (2026-08-25)


### Bug Fixes

* gate RGAA claims after refutation ([d30d0f5](https://github.com/maxgfr/ultra11y/commit/d30d0f5cca8787f4806ea9a78698bc2106879e88))

## [5.35.1](https://github.com/maxgfr/ultra11y/compare/v5.35.0...v5.35.1) (2026-08-25)


### Bug Fixes

* make RGAA CI coverage fail closed ([88dbb77](https://github.com/maxgfr/ultra11y/commit/88dbb7730c3fb92298ceffb2a4cbd08acbe95218))

# [5.35.0](https://github.com/maxgfr/ultra11y/compare/v5.34.2...v5.35.0) (2026-08-25)


### Features

* **judge:** add Codex subscription runner ([fc28a55](https://github.com/maxgfr/ultra11y/commit/fc28a55fb13b06c75c8faaa7d117e6f2a9a9da93))

## [5.34.2](https://github.com/maxgfr/ultra11y/compare/v5.34.1...v5.34.2) (2026-08-25)


### Bug Fixes

* make ultra11y compatible with Codex ([45234f4](https://github.com/maxgfr/ultra11y/commit/45234f477d3aa1ca9bd535188a41fa2135673d24))

## [5.34.1](https://github.com/maxgfr/ultra11y/compare/v5.34.0...v5.34.1) (2026-08-25)


### Bug Fixes

* **adjudicate:** un refus qui nomme sa cause, pas seulement son symptôme ([30b092b](https://github.com/maxgfr/ultra11y/commit/30b092b4ce20404a4a9e65aa1d41b23acbab3b6d))

# [5.34.0](https://github.com/maxgfr/ultra11y/compare/v5.33.1...v5.34.0) (2026-08-25)


### Bug Fixes

* **action:** the default grain is not a value the engine accepts ([eac461e](https://github.com/maxgfr/ultra11y/commit/eac461eadab5805b6d97a883c76159c85892069f))


### Features

* **adjudicate:** hand the agent tier a reasoning effort ([eb20405](https://github.com/maxgfr/ultra11y/commit/eb20405e739b0e2b532a79c0f81e99b176953990))

## [5.33.1](https://github.com/maxgfr/ultra11y/compare/v5.33.0...v5.33.1) (2026-08-24)


### Bug Fixes

* **adjudicate:** the double-charge guard stops refusing a second, real defect ([dc7b69c](https://github.com/maxgfr/ultra11y/commit/dc7b69ccb98d51926e3a46d3968623d257f901db))

# [5.33.0](https://github.com/maxgfr/ultra11y/compare/v5.32.0...v5.33.0) (2026-08-24)


### Bug Fixes

* **adjudicate:** the fold stops dropping what the gate just validated ([a29eed5](https://github.com/maxgfr/ultra11y/commit/a29eed523e2d2852ab36ad8c4de7b0c5f0b94359))
* **standards:** make the coverage of the 106 provable per run, and stop lying about it ([1cfe05e](https://github.com/maxgfr/ultra11y/commit/1cfe05ecb830d1ee8e589733bcd70d86e9b41c52))


### Features

* **adjudicate:** refuse a non-conformity that re-charges the neighbour's anchor ([629ed0f](https://github.com/maxgfr/ultra11y/commit/629ed0f92e9538f480e81520f8108ec611ae5ba0))
* **adjudicate:** the brief names the neighbour that owns the adjacent question ([97f3db2](https://github.com/maxgfr/ultra11y/commit/97f3db24ab7f01e3efcf2d85df4500e71493ca59))
* **runbook:** wire the reliable recipe, and make CI run the trial ([ea71968](https://github.com/maxgfr/ultra11y/commit/ea7196808cfe0ca3fd6796b8ff8f0d6605c08032))
* **verify:** the refutation pass becomes runnable, and repairs instead of only refusing ([03dd3f7](https://github.com/maxgfr/ultra11y/commit/03dd3f7ec89818b91f69036ca44b94ca87a4aefe))


### Performance Improvements

* **adjudicate:** cut what the pass pays for per criterion by a third ([bde5f9e](https://github.com/maxgfr/ultra11y/commit/bde5f9e95fc6d772d5a3dbbfa9ab5e1febae743f))

# [5.32.0](https://github.com/maxgfr/ultra11y/compare/v5.31.2...v5.32.0) (2026-08-24)


### Bug Fixes

* **build:** rebuild the bundles from a real node_modules, not a worktree symlink ([f1b0cbf](https://github.com/maxgfr/ultra11y/commit/f1b0cbf3bba501ffa6e92680c04a1e08bad6d8ed))
* **ci:** carry the selected standard through the steps that WRITE the audit ([8fca62a](https://github.com/maxgfr/ultra11y/commit/8fca62af66d6d620f0fec78598bd2302d4db0589))
* **document:** take a criterion's findings from the derivation, not from the raw mapping ([b21f394](https://github.com/maxgfr/ultra11y/commit/b21f394e07f5b19773ba4059f84cbc6dedfd3ba8))
* **ledger:** stop the grid claiming two criteria it also declares undecidable ([5e03813](https://github.com/maxgfr/ultra11y/commit/5e0381395d0a47ac4200c6a92b91f0f631f8cbb2))


### Features

* **probes:** measure 2.4.11, the criterion no tier could reach ([eb3f62d](https://github.com/maxgfr/ultra11y/commit/eb3f62dfce86559b2b8128cfdf67c7177865cf69))
* **standards:** select a standard and get that standard, everywhere ([a4ae6c8](https://github.com/maxgfr/ultra11y/commit/a4ae6c849962e0c3c7ff90766ca1ec17a2f79aad))
* **verify:** put the claimed conformities on trial too ([c48bde7](https://github.com/maxgfr/ultra11y/commit/c48bde77d1fec8d40427bf769973d174a3e7235b))

## [5.31.2](https://github.com/maxgfr/ultra11y/compare/v5.31.1...v5.31.2) (2026-08-24)


### Bug Fixes

* **fixture:** complete the workbook, and declare what genuinely cannot be decided ([61d8bdf](https://github.com/maxgfr/ultra11y/commit/61d8bdfe1c9122046f22ec76b505315f02d7c324))
* **fixture:** ship the assets the realworld site referenced and never had ([5692ade](https://github.com/maxgfr/ultra11y/commit/5692adee218eb5a1a19a81c28d171be0aae1f9ec))
* **ledger:** re-adjudicate the 19 criteria the repaired fixture invalidated ([75d257a](https://github.com/maxgfr/ultra11y/commit/75d257aa759a7de0d244ab4277d7b798d676a64f))

## [5.31.1](https://github.com/maxgfr/ultra11y/compare/v5.31.0...v5.31.1) (2026-08-24)


### Bug Fixes

* **judge:** hand verdicts over as they land, and let the CLI runner finish ([3aa0840](https://github.com/maxgfr/ultra11y/commit/3aa08406fd1fa9d574620104a3802d7b8b509bac))

# [5.31.0](https://github.com/maxgfr/ultra11y/compare/v5.30.0...v5.31.0) (2026-08-24)


### Features

* **ci:** measure the two agent runners against each other, on one fixture ([30f05f3](https://github.com/maxgfr/ultra11y/commit/30f05f3a3c7d2e81a8bd3b93f7afe1563e232f9c))

# [5.30.0](https://github.com/maxgfr/ultra11y/compare/v5.29.0...v5.30.0) (2026-08-24)


### Features

* **action:** opt into the CLI runner and the per-criterion grain ([291fef9](https://github.com/maxgfr/ultra11y/commit/291fef9ce09c47c3726e26db9cb8a84c74a09e2b))
* **judge:** rule through the Claude Code CLI, criterion by criterion ([7b2bb8c](https://github.com/maxgfr/ultra11y/commit/7b2bb8cc96c4e190a02e5b164e8d06ba97d344a7))

# [5.29.0](https://github.com/maxgfr/ultra11y/compare/v5.28.0...v5.29.0) (2026-08-24)


### Bug Fixes

* **standards:** cite the presentational rules on 1.3.1, and gate the dataset against drift ([d32bdba](https://github.com/maxgfr/ultra11y/commit/d32bdba97f43bbd81c60e3a375e662b7ba1ab69d))


### Features

* **annotate:** group non-conformities by criterion on every CI surface ([80c9412](https://github.com/maxgfr/ultra11y/commit/80c9412ce7b722f74af87a8b8d70a3a2380ec5cc))

# [5.28.0](https://github.com/maxgfr/ultra11y/compare/v5.27.0...v5.28.0) (2026-08-23)


### Bug Fixes

* **derive:** ask whether a criterion's subject is here BEFORE inheriting a sibling's failure ([3631aa2](https://github.com/maxgfr/ultra11y/commit/3631aa26dbc0014a2345ce4418ea92faba68d5d6))
* **fixture:** seed 4.10 and 8.4 on every page, so the per-page grid can be completed at all ([6fa77f2](https://github.com/maxgfr/ultra11y/commit/6fa77f2e4d4cab1b9c499d911b30fe4617c53da6))
* **fixture:** seed the pixel tier with a flat background image, not a gradient ([bc8d11a](https://github.com/maxgfr/ultra11y/commit/bc8d11a551422539b8e2115340a236b4c17f4b8e))
* **probes:** budget a tab walk in presses, not in ring length ([8bbb4d3](https://github.com/maxgfr/ultra11y/commit/8bbb4d393f85980ee6d61c091ae19908791a93bf))
* **scan:** a page the browser fails on costs its own page, not the whole run ([9147921](https://github.com/maxgfr/ultra11y/commit/914792149bdd5b8afa06a68fb494d9950e039995))


### Features

* **fixtures:** turn the realworld site into a recall fixture, and fix the three defects it found ([33158a6](https://github.com/maxgfr/ultra11y/commit/33158a66488add9bf8cfd02ed03ea20530c1eb43))
* **pages:** key the criteria grid on the page's URL, and lead with it ([e0c3415](https://github.com/maxgfr/ultra11y/commit/e0c3415f6e8ada9900569f9d96959592d2dd62c7))

# [5.27.0](https://github.com/maxgfr/ultra11y/compare/v5.26.0...v5.27.0) (2026-08-22)


### Features

* **ci:** keep 106/106 from rotting — replay the committed verdict ledger on every push, keyless ([f73fe12](https://github.com/maxgfr/ultra11y/commit/f73fe12d35eacf342aefb6b33e980e47566fd8ba))
* **standards:** give 7.4 the script it was blind to, and stop an inherited absence closing a criterion ([ad79d1d](https://github.com/maxgfr/ultra11y/commit/ad79d1d4557ac8b6da199f153c470d96b8696d70))

# [5.26.0](https://github.com/maxgfr/ultra11y/compare/v5.25.0...v5.26.0) (2026-08-21)


### Bug Fixes

* **ci:** default the adjudication dispatch to the tier this repository can actually run ([0d520bd](https://github.com/maxgfr/ultra11y/commit/0d520bda088b736f90dc5a69f6025b08f35a6dc0))


### Features

* **standards:** close RGAA 13.2 on the measurement instead of billing a model to restate it ([b43e98a](https://github.com/maxgfr/ultra11y/commit/b43e98ab0e7f47564c4bcdcaf1caeaf83b2ec396))

# [5.25.0](https://github.com/maxgfr/ultra11y/compare/v5.24.0...v5.25.0) (2026-08-21)


### Bug Fixes

* **adjudicate:** title a pack criterion in the standard's locale, not in a literal "fr" ([cfc0542](https://github.com/maxgfr/ultra11y/commit/cfc054229e24619af5af567c7e746b64eb10719a))


### Features

* **adjudicate:** say which of a criterion's numbered tests the harvest actually touches ([c3ed9f8](https://github.com/maxgfr/ultra11y/commit/c3ed9f8bbe7c43dcccecf1dfee050d107dbfe8c0))
* **standards:** give a country-standard criterion the standard's own instrument ([39812ae](https://github.com/maxgfr/ultra11y/commit/39812aebf4d1163348da4e585da9ff422561c121))

# [5.24.0](https://github.com/maxgfr/ultra11y/compare/v5.23.0...v5.24.0) (2026-08-21)


### Features

* **standards:** give the five criteria that arrived with nothing to read an instrument ([1724f24](https://github.com/maxgfr/ultra11y/commit/1724f24ea377a85a9d3f48a9db8b71e83f46fa44))

# [5.23.0](https://github.com/maxgfr/ultra11y/compare/v5.22.1...v5.23.0) (2026-08-21)


### Features

* **standards:** decide the doctype criterion, which no engine could reach ([609c2bf](https://github.com/maxgfr/ultra11y/commit/609c2bf3a377e12f7510b5a6b8038ab0a242ffac))

## [5.22.1](https://github.com/maxgfr/ultra11y/compare/v5.22.0...v5.22.1) (2026-08-20)


### Bug Fixes

* **adjudicate:** point the brief at the stylesheet, and stop the trap probe accusing an untagged element ([bff81f5](https://github.com/maxgfr/ultra11y/commit/bff81f560a2e3fa1a6c0a09da4f209de180ddf2d))
* **adjudicate:** the machine-readable contract states the rule the gate refuses on ([05d986c](https://github.com/maxgfr/ultra11y/commit/05d986c7fd890ddc81b8bddf7842840d47af9dbc))

# [5.22.0](https://github.com/maxgfr/ultra11y/compare/v5.21.0...v5.22.0) (2026-08-20)


### Features

* **adjudicate:** give the cheap adjudicator the contract and the evidence it was missing ([612ef12](https://github.com/maxgfr/ultra11y/commit/612ef12fdf56d2a32a6be56238ba050c837384d0))

# [5.21.0](https://github.com/maxgfr/ultra11y/compare/v5.20.0...v5.21.0) (2026-08-20)


### Features

* **ci:** the action provides the browser tier it needs ([576bf07](https://github.com/maxgfr/ultra11y/commit/576bf0709ec2f9cd0ba0a2b22ead377f2c3c0ddf))

# [5.20.0](https://github.com/maxgfr/ultra11y/compare/v5.19.1...v5.20.0) (2026-08-20)


### Bug Fixes

* **scan:** carry the snapshot run's coverage stamp through the merge ([e6f2ed7](https://github.com/maxgfr/ultra11y/commit/e6f2ed729d0cc28f4b89647d3c317a8a34b50712))


### Features

* **scan:** decide the rendering criteria in the run, and report conformity page by page ([18a90e3](https://github.com/maxgfr/ultra11y/commit/18a90e3891a0a3720930c0aacd7c22cc4ad5a42a))

## [5.19.1](https://github.com/maxgfr/ultra11y/compare/v5.19.0...v5.19.1) (2026-08-20)


### Bug Fixes

* **ci:** `type: number` is not a workflow_dispatch input, and made the keyed run undispatchable ([d3cfafb](https://github.com/maxgfr/ultra11y/commit/d3cfafb449fc2908c4730e783c1b585e86e8b51d))

# [5.19.0](https://github.com/maxgfr/ultra11y/compare/v5.18.2...v5.19.0) (2026-08-20)


### Features

* **ci:** the keyed dispatch can ask for a second and third pass ([774f5d0](https://github.com/maxgfr/ultra11y/commit/774f5d00b4fc61031687252c6e9102c32e1bd58d))

## [5.18.2](https://github.com/maxgfr/ultra11y/compare/v5.18.1...v5.18.2) (2026-08-20)


### Bug Fixes

* **crawl:** the home page has two addresses and they are one page ([b1bc1f2](https://github.com/maxgfr/ultra11y/commit/b1bc1f2ee757cfc2325ef3e2e3d4219f58616a12))

## [5.18.1](https://github.com/maxgfr/ultra11y/compare/v5.18.0...v5.18.1) (2026-08-20)


### Bug Fixes

* **scan:** a crawled URL that answered an error is not a page of the site ([ee21f00](https://github.com/maxgfr/ultra11y/commit/ee21f00cdc0813315731bd5808a3c6c033758d96))

# [5.18.0](https://github.com/maxgfr/ultra11y/compare/v5.17.0...v5.18.0) (2026-08-20)


### Features

* **action:** let a caller take the bound off the turn budget, and say what a run costs ([8633484](https://github.com/maxgfr/ultra11y/commit/8633484cd5d413baa9946082a03de0b4985ecb70))

# [5.17.0](https://github.com/maxgfr/ultra11y/compare/v5.16.0...v5.17.0) (2026-08-20)


### Bug Fixes

* **action:** a failed model call no longer takes the whole audit down ([e02c21e](https://github.com/maxgfr/ultra11y/commit/e02c21e38760749c63e3b8c23b7a4720a80c07f7))
* **action:** no criterion leaves the adjudication tier unaccounted for ([a00bcb6](https://github.com/maxgfr/ultra11y/commit/a00bcb6fb42e2477c56cc716af86d5090692ca2b))
* **ci:** the keyed adjudication runs on an OAuth token, and measures each tier ([b0f77d4](https://github.com/maxgfr/ultra11y/commit/b0f77d47aa82319e22c00319ae3fc3a4d6e647a4))
* **cli:** a value flag no longer swallows the next flag ([5158fc9](https://github.com/maxgfr/ultra11y/commit/5158fc914276647ae32313dd5416bf3e2ed3ce1b))
* **pages:** the grid's rate counts the standard the grid renders ([65c4f9a](https://github.com/maxgfr/ultra11y/commit/65c4f9ab0bedb96a8cb1f64e631cf4923cf46115))
* **scan:** a conformity reached for want of a subject survives the merge ([2279c62](https://github.com/maxgfr/ultra11y/commit/2279c626b155a2d73e9d84f41f20934960bca613))


### Features

* **action:** adjudicate-model reaches the agent tier, not just the API one ([a929a7f](https://github.com/maxgfr/ultra11y/commit/a929a7f72a3dae626d32e59a1420033d841bb4fa))
* **ci:** the keyed dispatch chooses the model it pays for ([cb6729d](https://github.com/maxgfr/ultra11y/commit/cb6729d9bfc3586518e06f49ede76d66652b83e4))

# [5.16.0](https://github.com/maxgfr/ultra11y/compare/v5.15.1...v5.16.0) (2026-08-20)


### Features

* **deps:** ship the browser tier's own packages instead of asking for them ([6226c47](https://github.com/maxgfr/ultra11y/commit/6226c475680d2f60091335726dcde531aa1bb031))

## [5.15.1](https://github.com/maxgfr/ultra11y/compare/v5.15.0...v5.15.1) (2026-08-19)


### Bug Fixes

* **ledger:** say so when a ledger is written without the captures ([70af5bf](https://github.com/maxgfr/ultra11y/commit/70af5bf7c42a719752118f61edf138fcd0b8baeb))

# [5.15.0](https://github.com/maxgfr/ultra11y/compare/v5.14.4...v5.15.0) (2026-08-19)


### Bug Fixes

* **adjudicate:** normalise a severity the model invented ([a590773](https://github.com/maxgfr/ultra11y/commit/a59077371a481c9411e22a5e15845769f63aae1e))
* **adjudicate:** refuse a deferral to a tier that has already run ([46436ca](https://github.com/maxgfr/ultra11y/commit/46436cae27ab788cb71a5ad6a7a879f11be30ce5))
* **pages:** let a page-level measurement outrank the run's « to assess » ([e52b1a9](https://github.com/maxgfr/ultra11y/commit/e52b1a98a1ce42e882839a7c5d5ff42a5968c19e))
* **report:** stop GitHub swallowing the elements a message names ([a0377c3](https://github.com/maxgfr/ultra11y/commit/a0377c366a2362b6ec75f92b330d657209891210))


### Features

* **check:** hold every PAGE's grid to the completeness bar, not just the run's ([46d3a71](https://github.com/maxgfr/ultra11y/commit/46d3a71b1bc091c41c887846ee4efcb907a7028a))
* **comment:** make the page-by-page comment the whole deliverable ([88c7313](https://github.com/maxgfr/ultra11y/commit/88c73138be25affa419272ec4976bc9e69785ab6))
* **pages:** decide a criterion on the page that measured it ([13d14c3](https://github.com/maxgfr/ultra11y/commit/13d14c3aff6055411482e9b00f38306d9071994f))

## [5.14.4](https://github.com/maxgfr/ultra11y/compare/v5.14.3...v5.14.4) (2026-08-19)


### Bug Fixes

* **scan:** say why the local tier was refused before degrading to Docker ([07c8478](https://github.com/maxgfr/ultra11y/commit/07c84785e82b4d1ffcb30becf0bbe892c94660eb))
* **scan:** the docker tier can reach host loopback URLs via host-gateway ([1d405f1](https://github.com/maxgfr/ultra11y/commit/1d405f1ed683ca127548592f85c17fea2485224d))

## [5.14.3](https://github.com/maxgfr/ultra11y/compare/v5.14.2...v5.14.3) (2026-08-19)


### Bug Fixes

* **check,action:** stop the coverage gate disarming itself, and stop discarding what an adjudication cost ([8716f5e](https://github.com/maxgfr/ultra11y/commit/8716f5e0b696451ffb8699baf34b536e1851b1a6))

## [5.14.2](https://github.com/maxgfr/ultra11y/compare/v5.14.1...v5.14.2) (2026-08-19)


### Bug Fixes

* **adjudicate:** refuse a non-conformity nobody can open, and never crash rendering one ([884d272](https://github.com/maxgfr/ultra11y/commit/884d272dd7dcc8d87191e4e478fff1dc61d48f00))

## [5.14.1](https://github.com/maxgfr/ultra11y/compare/v5.14.0...v5.14.1) (2026-08-19)


### Bug Fixes

* **scan:** auto only picks the local tier when a browser is actually there ([068e58c](https://github.com/maxgfr/ultra11y/commit/068e58cb7174f1326311fae000faef0e9db7a148))

# [5.14.0](https://github.com/maxgfr/ultra11y/compare/v5.13.1...v5.14.0) (2026-08-19)


### Features

* **check:** fail while a declared page produced no capture ([4bfd08f](https://github.com/maxgfr/ultra11y/commit/4bfd08f3e26387206db84eaff05684ed2d35869b))

## [5.13.1](https://github.com/maxgfr/ultra11y/compare/v5.13.0...v5.13.1) (2026-08-19)


### Bug Fixes

* **pages:** a conformity reached for want of a subject holds on every page ([b88eed5](https://github.com/maxgfr/ultra11y/commit/b88eed510a012624c74a435abd9ee74fe822f5de))

# [5.13.0](https://github.com/maxgfr/ultra11y/compare/v5.12.0...v5.13.0) (2026-08-19)


### Features

* **audit:** let a clean axe pass close the one criterion axe actually decides ([b2bc8f0](https://github.com/maxgfr/ultra11y/commit/b2bc8f02dced974097cdcd5f7d15447a94957c9f))

# [5.12.0](https://github.com/maxgfr/ultra11y/compare/v5.11.3...v5.12.0) (2026-08-19)


### Features

* **audit:** report a criterion with nothing to evaluate as conforming, not as a third column ([5673afd](https://github.com/maxgfr/ultra11y/commit/5673afd395af3eadc45ea0ff5578d2824e2df532))
* **e2e:** run axe inside the suite that already reached the page, and make one command answer one standard ([8d1aab1](https://github.com/maxgfr/ultra11y/commit/8d1aab123092ecd824c815fbf28dc998f5303b5a))
* **report:** make the pull-request comment the report itself, and give the report the per-page rate ([2876de2](https://github.com/maxgfr/ultra11y/commit/2876de248c55ed0509c2c1cf34ec1639c3149961))

## [5.11.3](https://github.com/maxgfr/ultra11y/compare/v5.11.2...v5.11.3) (2026-08-19)


### Bug Fixes

* **payload:** stop throwing away the doctype between the browser and the disk ([7ac68f3](https://github.com/maxgfr/ultra11y/commit/7ac68f3206b339f2c11be9eea46ab89a25eec5b6))

## [5.11.2](https://github.com/maxgfr/ultra11y/compare/v5.11.1...v5.11.2) (2026-08-18)


### Bug Fixes

* **adjudicate:** stop a later pass from undoing the one before it ([58e78da](https://github.com/maxgfr/ultra11y/commit/58e78da9251266a8d731922bd297794c6ea4c144))

## [5.11.1](https://github.com/maxgfr/ultra11y/compare/v5.11.0...v5.11.1) (2026-08-18)


### Bug Fixes

* **adjudicate:** stop telling the adjudicator to give up when the rendered page is right there ([3ea0bb7](https://github.com/maxgfr/ultra11y/commit/3ea0bb7e9200ffdf9cd16c58d22e1e33888b7421))

# [5.11.0](https://github.com/maxgfr/ultra11y/compare/v5.10.1...v5.11.0) (2026-08-18)


### Features

* **action:** let the agent tier go round again on what is still undecided ([4497354](https://github.com/maxgfr/ultra11y/commit/4497354a17ef99b1456019803b5f39a7d23a411a))

## [5.10.1](https://github.com/maxgfr/ultra11y/compare/v5.10.0...v5.10.1) (2026-08-18)


### Bug Fixes

* **adjudicate:** keep the verdicts skeleton small enough to actually be written ([5c807ce](https://github.com/maxgfr/ultra11y/commit/5c807ce0baea07d327d08db28fbbdc4fa2a2542e))

# [5.10.0](https://github.com/maxgfr/ultra11y/compare/v5.9.2...v5.10.0) (2026-08-18)


### Features

* **annotate:** put the whole criterion grid in the page comment ([c0c7d2b](https://github.com/maxgfr/ultra11y/commit/c0c7d2b39992b49c4c338158375f52b80d4914fb))

## [5.9.2](https://github.com/maxgfr/ultra11y/compare/v5.9.1...v5.9.2) (2026-08-18)


### Bug Fixes

* **adjudicate:** show theme 2 the frames it is about, instead of the whole ARIA harvest ([984620d](https://github.com/maxgfr/ultra11y/commit/984620da4e93f5ee47d3280aeb113ec5e82d38f8))
* **adjudicate:** stop making a correct verdict fail on a transcription step ([dd30ce4](https://github.com/maxgfr/ultra11y/commit/dd30ce4766b9a366f556ce060e26195ccd6ab787))

## [5.9.1](https://github.com/maxgfr/ultra11y/compare/v5.9.0...v5.9.1) (2026-08-18)


### Bug Fixes

* **adjudicate:** check the citation first, and let the anchor only vouch for it ([a458213](https://github.com/maxgfr/ultra11y/commit/a4582133ac6ada5b4345c1a93cf1a86e221ff0da))

# [5.9.0](https://github.com/maxgfr/ultra11y/compare/v5.8.0...v5.9.0) (2026-08-18)


### Bug Fixes

* **adjudicate:** stop throwing away correct verdicts over how the element was retyped ([d9df63d](https://github.com/maxgfr/ultra11y/commit/d9df63ddcf39cc2f02b65dad3ec05eee0e8d1035))
* **annotate:** tell the page comment what to change, not only which criterion failed ([3fd2596](https://github.com/maxgfr/ultra11y/commit/3fd25963191e80c9a62182ea01dfd73d415a3bec)), closes [SocialGouv/egapro#4169](https://github.com/SocialGouv/egapro/issues/4169)


### Features

* **action:** let a run name the deliverable that outlives it ([6fc15d9](https://github.com/maxgfr/ultra11y/commit/6fc15d9e70dde6637ead315919de4aaadae9b9c1))

# [5.8.0](https://github.com/maxgfr/ultra11y/compare/v5.7.0...v5.8.0) (2026-08-18)


### Bug Fixes

* **audit:** count what a probe measured as coverage, and say when it fell short ([7f4c726](https://github.com/maxgfr/ultra11y/commit/7f4c72627ec50b654d0d2f6330cd0515a3c9a8dc))
* **probes:** stop a probe from spending somebody else's test timeout ([fdd6d88](https://github.com/maxgfr/ultra11y/commit/fdd6d88d8cf966cd92a9bd56799796a0185439dd))


### Features

* **audit:** rule a criterion NOT APPLICABLE when its subject is absent from the whole scope ([00f4486](https://github.com/maxgfr/ultra11y/commit/00f44868845735da48b352e7d66ed24ad7e8070d))
* **playwright:** let the sample sweep measure what only a probe can ([b274f26](https://github.com/maxgfr/ultra11y/commit/b274f26a7bc7d61e70242008cf186ec59c5eb677))

# [5.7.0](https://github.com/maxgfr/ultra11y/compare/v5.6.1...v5.7.0) (2026-08-18)


### Features

* **config:** let the audited repository own the numbers that decide its verdicts ([93b7a7c](https://github.com/maxgfr/ultra11y/commit/93b7a7c0e16f700e27090692a75e312dfbedb8ab))

## [5.6.1](https://github.com/maxgfr/ultra11y/compare/v5.6.0...v5.6.1) (2026-08-18)


### Bug Fixes

* **probes:** say why a measurement did not happen, instead of losing it ([80a75cb](https://github.com/maxgfr/ultra11y/commit/80a75cb63094055f57fbd134474aeff6f61c8008))

# [5.6.0](https://github.com/maxgfr/ultra11y/compare/v5.5.4...v5.6.0) (2026-08-18)


### Features

* **probes:** let a suite measure what only a live browser can ([5ba4bd2](https://github.com/maxgfr/ultra11y/commit/5ba4bd29984bcb4f70c3d6530966d629e4a8e953))

## [5.5.4](https://github.com/maxgfr/ultra11y/compare/v5.5.3...v5.5.4) (2026-08-18)


### Bug Fixes

* **adjudicate:** read a citation whichever way it was written ([3994a9f](https://github.com/maxgfr/ultra11y/commit/3994a9f8e371b4b19c7c331101321d381fe127fd))

## [5.5.3](https://github.com/maxgfr/ultra11y/compare/v5.5.2...v5.5.3) (2026-08-18)


### Bug Fixes

* **adjudicate:** stop refusing correct work, without loosening what "verified" means ([465b7f7](https://github.com/maxgfr/ultra11y/commit/465b7f710d1b25ee573fb24bcdc14046198ee98b))

## [5.5.2](https://github.com/maxgfr/ultra11y/compare/v5.5.1...v5.5.2) (2026-08-18)


### Bug Fixes

* **adjudicate:** give the class cap room to grow, so volume stops deciding verdicts ([1c542fd](https://github.com/maxgfr/ultra11y/commit/1c542fd16b4f5007b337a8fa42c9d4b57775b249))
* **adjudicate:** stop a clock from ageing a verdict ([2b4f331](https://github.com/maxgfr/ultra11y/commit/2b4f3316e9962d45322ea129656dc920866053fb))

## [5.5.1](https://github.com/maxgfr/ultra11y/compare/v5.5.0...v5.5.1) (2026-08-18)


### Bug Fixes

* **parse:** anchor a snippet on its element, not on the line it shares ([a5f572b](https://github.com/maxgfr/ultra11y/commit/a5f572b74b182d42adcf2c76992018e8707dbf7e))

# [5.5.0](https://github.com/maxgfr/ultra11y/compare/v5.4.1...v5.5.0) (2026-08-18)


### Bug Fixes

* **pages:** show a recorded verdict on the pages, instead of flattening it ([a3159b7](https://github.com/maxgfr/ultra11y/commit/a3159b78f59a3792e3ad33ce444e6a4df526bd5c))


### Features

* **adjudicate:** show a criterion its own subject, and the whole of it ([ee769e8](https://github.com/maxgfr/ultra11y/commit/ee769e8af240b7c6b87abd2a3ae92f9d78818fe0))
* **check:** prove the grid is complete, instead of hoping it is ([fa41588](https://github.com/maxgfr/ultra11y/commit/fa41588fd5374907e8df99bd5ba0d21b8d93ea27))
* **rendered:** let a measurement conclude, and keep the cap off what it reads ([47a1214](https://github.com/maxgfr/ultra11y/commit/47a1214c7cf7407f2c77d094a6c259bbcbea9211))

## [5.4.1](https://github.com/maxgfr/ultra11y/compare/v5.4.0...v5.4.1) (2026-08-17)


### Bug Fixes

* **audit:** stop one analytics iframe holding twelve media criteria open ([fa76ec1](https://github.com/maxgfr/ultra11y/commit/fa76ec1c877257ed148e3f260564aeb20d67ec45))

# [5.4.0](https://github.com/maxgfr/ultra11y/compare/v5.3.4...v5.4.0) (2026-08-17)


### Bug Fixes

* **adjudicate:** make a refused verdict cost its own criterion, not the whole run ([250fed5](https://github.com/maxgfr/ultra11y/commit/250fed56f52aad60bf6ae3d9d93febdc492b30f2))
* **rendered:** credit what a snapshot measured, and tell each criterion what it still needs ([8a8e28c](https://github.com/maxgfr/ultra11y/commit/8a8e28c05adaae3627243db50c21b2d517ebc847))


### Features

* **audit:** let the engine prove a criterion NOT APPLICABLE, instead of leaving it to assess ([02573d1](https://github.com/maxgfr/ultra11y/commit/02573d14aadc189e6eba1a7144fb20d4d0a361cb))
* **ci:** replay the ledger before paying a model, and stop the docs contradicting themselves ([7f86cf5](https://github.com/maxgfr/ultra11y/commit/7f86cf5a27be92b314c048db057d0a345f90f401))
* **ledger:** keep an adjudicated verdict decided, so CI stops paying to relearn it ([90e6be3](https://github.com/maxgfr/ultra11y/commit/90e6be376b5585d734164860c724ef45331a0ba2))

## [5.3.4](https://github.com/maxgfr/ultra11y/compare/v5.3.3...v5.3.4) (2026-08-17)


### Bug Fixes

* **adjudicate:** give the CI adjudicator a worklist it can actually fill ([1bf573e](https://github.com/maxgfr/ultra11y/commit/1bf573efd727dd3ee12fce1e5761674ba1e8f505))

## [5.3.3](https://github.com/maxgfr/ultra11y/compare/v5.3.2...v5.3.3) (2026-08-17)


### Bug Fixes

* **ci:** score a page in counts, not in a percentage that reads as a grade ([98f8e56](https://github.com/maxgfr/ultra11y/commit/98f8e566791075b06e8f4d6104d06a44beffd8df))

## [5.3.2](https://github.com/maxgfr/ultra11y/compare/v5.3.1...v5.3.2) (2026-08-17)


### Bug Fixes

* **ci:** count a page's rate in the active standard, not in WCAG's ([c5c0c44](https://github.com/maxgfr/ultra11y/commit/c5c0c44e78ea97b84aec865817fd337191d83f86))

## [5.3.1](https://github.com/maxgfr/ultra11y/compare/v5.3.0...v5.3.1) (2026-08-17)


### Bug Fixes

* **ci:** do not quote RGAA's criterion count in a standard-agnostic string ([8f94bd8](https://github.com/maxgfr/ultra11y/commit/8f94bd8908405f112710a5dd28c3b994746e92eb))

# [5.3.0](https://github.com/maxgfr/ultra11y/compare/v5.2.1...v5.3.0) (2026-08-17)


### Features

* **ci:** give the page-by-page grid its own pull-request comment ([85f2052](https://github.com/maxgfr/ultra11y/commit/85f205259bf5557ec19f5c1572c457ff72c061f5))
* **skills:** hand the change over to review-a11y, in a subagent ([3f4ccd2](https://github.com/maxgfr/ultra11y/commit/3f4ccd27320bbb412ab7fe00ffc61dcd197e1ec0))

## [5.2.1](https://github.com/maxgfr/ultra11y/compare/v5.2.0...v5.2.1) (2026-08-17)


### Bug Fixes

* **e2e:** let `settle` take the Page its caller actually has ([fba441f](https://github.com/maxgfr/ultra11y/commit/fba441f2d93c41622c07688fba3503d60b918468))

# [5.2.0](https://github.com/maxgfr/ultra11y/compare/v5.1.0...v5.2.0) (2026-08-17)


### Features

* **e2e:** drive the sweep from the sample instead of a second copy of it ([7d17aa9](https://github.com/maxgfr/ultra11y/commit/7d17aa98d603fa528867072ab85d2ee0e3bbc9ea))

# [5.1.0](https://github.com/maxgfr/ultra11y/compare/v5.0.1...v5.1.0) (2026-08-17)


### Features

* **e2e:** let a fixture refuse a page the browser did not stay on ([97bbdda](https://github.com/maxgfr/ultra11y/commit/97bbddaf57219b62eb15f7650f9a90ad6bfcb86f))

## [5.0.1](https://github.com/maxgfr/ultra11y/compare/v5.0.0...v5.0.1) (2026-08-17)


### Bug Fixes

* **orchestrate:** tell the adjudicator about the field the fold rejects it for ([7ad08c2](https://github.com/maxgfr/ultra11y/commit/7ad08c2ca4b4ae17db43f92ead1fcf3458818a18))

# [5.0.0](https://github.com/maxgfr/ultra11y/compare/v4.5.2...v5.0.0) (2026-08-17)


* fix(scan)!: the redirect guard was wrong at both ends ([75b3c41](https://github.com/maxgfr/ultra11y/commit/75b3c41c76fc0b47e7a07fa87ef7b54d5caf4266))


### BREAKING CHANGES

* `scan --sample` exits 1 when every sample page is refused,
where it previously exited 0 with an empty audit. A pipeline that scanned a
sample it could never reach — an expired session, a wrong base URL — was
reporting success; it now reports the failure it always had.

## [4.5.2](https://github.com/maxgfr/ultra11y/compare/v4.5.1...v4.5.2) (2026-08-17)


### Bug Fixes

* **scan:** send an authenticated scan somewhere it can actually go ([2a25c3f](https://github.com/maxgfr/ultra11y/commit/2a25c3f9ea77ec8fd7f8e78ba4397f5c7f9d17c1))

## [4.5.1](https://github.com/maxgfr/ultra11y/compare/v4.5.0...v4.5.1) (2026-08-17)


### Bug Fixes

* **scan:** refuse to record a sample page the browser never stayed on ([44932ab](https://github.com/maxgfr/ultra11y/commit/44932abcb3b3d22d962532a0baa4c161cbf06598))

# [4.5.0](https://github.com/maxgfr/ultra11y/compare/v4.4.1...v4.5.0) (2026-08-17)


### Features

* **action:** adjudicate on a subscription token, and scan behind a login ([34ab8e8](https://github.com/maxgfr/ultra11y/commit/34ab8e8881a2fdefbefec103c9c1a580b264ce1a))

## [4.4.1](https://github.com/maxgfr/ultra11y/compare/v4.4.0...v4.4.1) (2026-08-14)


### Bug Fixes

* **guidance:** generate the WCAG dataset from the W3C source instead of by hand ([6abc330](https://github.com/maxgfr/ultra11y/commit/6abc330d5130a991899ed6d97b5bb785e2e505ad))

# [4.4.0](https://github.com/maxgfr/ultra11y/compare/v4.3.0...v4.4.0) (2026-08-14)


### Features

* **mcp:** serve every standards pack as a rule engine, not just WCAG ([b087948](https://github.com/maxgfr/ultra11y/commit/b0879486813067c22ce4ad06eedce7cc437fff02))

# [4.3.0](https://github.com/maxgfr/ultra11y/compare/v4.2.0...v4.3.0) (2026-08-14)


### Features

* **engine:** re-pin vendored engines ([af5bd7d](https://github.com/maxgfr/ultra11y/commit/af5bd7d7a8509c17ef7bf718430f75737a863dc9))

# [4.2.0](https://github.com/maxgfr/ultra11y/compare/v4.1.0...v4.2.0) (2026-08-14)


### Bug Fixes

* **tickets:** the transport under test was the machine's, not the argument's ([c96f141](https://github.com/maxgfr/ultra11y/commit/c96f14193728e943b15b187884dd44af8ac49893))


### Features

* **evidence:** every document that shows a defect says what it did not show ([fa4b996](https://github.com/maxgfr/ultra11y/commit/fa4b9960cdac24a30d226ec39fae5f81b6b8a11b)), closes [#16](https://github.com/maxgfr/ultra11y/issues/16)

# [4.1.0](https://github.com/maxgfr/ultra11y/compare/v4.0.1...v4.1.0) (2026-08-13)


### Bug Fixes

* **ci:** a rate with its denominator, and one row per defect instead of per occurrence ([56d94e0](https://github.com/maxgfr/ultra11y/commit/56d94e0789f4b98740d2cfb9de54ee2a5ac2b69a)), closes [#16](https://github.com/maxgfr/ultra11y/issues/16) [#16](https://github.com/maxgfr/ultra11y/issues/16) [#16](https://github.com/maxgfr/ultra11y/issues/16)
* **html:** one composite per artifact, not one per command ([023ae35](https://github.com/maxgfr/ultra11y/commit/023ae35df1508da136b8e59c77d201d74aa7c0c9))


### Features

* **action:** the artifact gets a front door, and CI proves it has one ([cf92d7f](https://github.com/maxgfr/ultra11y/commit/cf92d7f9174902ac1dbc8db86dbba971e9ae4a37))
* **cli:** --evidence and --html, so the visual tier has a caller ([b74b72b](https://github.com/maxgfr/ultra11y/commit/b74b72b626edb50cce9e99ce8fcc2b3ebd883391))
* **html:** the report as a page, and the page passes its own audit ([270e691](https://github.com/maxgfr/ultra11y/commit/270e6911149be5f005c32537603819ec1358444d)), closes [#0a7d33](https://github.com/maxgfr/ultra11y/issues/0a7d33) [#b3261e](https://github.com/maxgfr/ultra11y/issues/b3261e) [#b06000](https://github.com/maxgfr/ultra11y/issues/b06000)

## [4.0.1](https://github.com/maxgfr/ultra11y/compare/v4.0.0...v4.0.1) (2026-08-13)


### Bug Fixes

* **dev:** keep the screenshot the extension already captured ([c16782f](https://github.com/maxgfr/ultra11y/commit/c16782f250795ac8b35a8251f53097ce44910f31))

# [4.0.0](https://github.com/maxgfr/ultra11y/compare/v3.1.0...v4.0.0) (2026-08-13)


* fix(pages)!: a rate over nothing is not 100 %, it is no rate at all ([d5a2975](https://github.com/maxgfr/ultra11y/commit/d5a2975a481d6f51ba2bffd8634860c5ce71c170)), closes [#16](https://github.com/maxgfr/ultra11y/issues/16) [#16](https://github.com/maxgfr/ultra11y/issues/16)


### Bug Fixes

* **pages:** a page earns its basis from evidence, not from a directory ([c564b97](https://github.com/maxgfr/ultra11y/commit/c564b9774054b80f0998a7b538ae19bf2661ca3b)), closes [#16](https://github.com/maxgfr/ultra11y/issues/16)
* **pages:** stamp the page on pack findings too ([1d8cf12](https://github.com/maxgfr/ultra11y/commit/1d8cf12349079a8b6bb67ef0338c333ca31104a2)), closes [#16](https://github.com/maxgfr/ultra11y/issues/16)
* **pages:** stop losing the page a finding was raised on ([9cf0fdd](https://github.com/maxgfr/ultra11y/commit/9cf0fdd13b5c369721d07b176a7900fbd63b23c4)), closes [#16](https://github.com/maxgfr/ultra11y/issues/16)
* **sample:** lint the surface that was audited, not the list someone declared ([c7b00d8](https://github.com/maxgfr/ultra11y/commit/c7b00d819f279e6dbfe30f3b4574335c425268f1)), closes [#16](https://github.com/maxgfr/ultra11y/issues/16)


### Features

* **external:** import an audit someone else performed, and diff it against the grid ([245cf9f](https://github.com/maxgfr/ultra11y/commit/245cf9f57adae84a6d19cb225cf81437edbdf366)), closes [#16](https://github.com/maxgfr/ultra11y/issues/16)
* **pages:** fold a page sheet's repeated occurrences, without folding the count ([a13a8db](https://github.com/maxgfr/ultra11y/commit/a13a8dba2ec6116c2e59e5ebc0df8407e4afba49)), closes [#16](https://github.com/maxgfr/ultra11y/issues/16)


### BREAKING CHANGES

* PageResult.conformancePct is now `number | null`, and the JSON
of `pages --json` and the MCP pages tool carries `decided`/`total` beside it. A
consumer that formatted the number directly must handle null — that is the
point: null and 100 were previously indistinguishable.

# [3.1.0](https://github.com/maxgfr/ultra11y/compare/v3.0.0...v3.1.0) (2026-08-12)


### Features

* **evidence:** a non-conformity, shown — annotated crops joined through sourceStart ([e7d89bb](https://github.com/maxgfr/ultra11y/commit/e7d89bb14da12b70a9380249e0678735cc51765e)), closes [#16](https://github.com/maxgfr/ultra11y/issues/16) [#16](https://github.com/maxgfr/ultra11y/issues/16)
* **pixel:** the write side, so a non-conformity can be shown and not only cited ([53ca1bb](https://github.com/maxgfr/ultra11y/commit/53ca1bb4e5ea3a98ffcd14827225b21535d365f7))

# [3.0.0](https://github.com/maxgfr/ultra11y/compare/v2.32.1...v3.0.0) (2026-08-12)


* feat(tickets)!: the tickets command, and prd stops pushing ([4a6f6bd](https://github.com/maxgfr/ultra11y/commit/4a6f6bdac64fa720efaef9dc79521c2159c3dc61))


### Features

* **action:** adjudicate the judgment criteria in CI, by API or by agent ([2c3eaf9](https://github.com/maxgfr/ultra11y/commit/2c3eaf90c03e9fe47762ffd320ed0424f8e7771c))
* **audit:** --in re-gates an audit that already exists ([955dd93](https://github.com/maxgfr/ultra11y/commit/955dd938e81c1726918a368c6a51166f85bcfa04))
* **tickets:** config block, MCP preview tool, GitHub Action input, and the docs ([4400dd2](https://github.com/maxgfr/ultra11y/commit/4400dd2eae7cb93f02a6690b60e0aa792b89d841)), closes [--#issues](https://github.com/--/issues/issues)
* **tickets:** GitHub, GitLab and Jira behind one provider interface ([30a4a33](https://github.com/maxgfr/ultra11y/commit/30a4a33a5a56ef67e05ba72fb204a8fd827f307b))
* **tickets:** the grain — one pure function from an audit to a list of tickets ([ff9ee66](https://github.com/maxgfr/ultra11y/commit/ff9ee66cb899bc9d436823910ad90528f67663aa))


### BREAKING CHANGES

* prd --gh-issues and prd --gh-single are removed. Use
`ultra11y tickets --provider github --grain criterion` (or --grain single).
Both flags are listed in a REMOVED_FLAGS table that exits 2 and names the
replacement, rather than falling through to the generic unknown-flag warning —
a scripted CI must not keep reporting green while filing nothing.

Two guards the old flags lacked: --max-tickets (default 200) refuses to file a
flood rather than truncating it silently, and an unusable provider now exits 1
instead of 0, because a push command that pushes nothing is a failure.

## [2.32.1](https://github.com/maxgfr/ultra11y/compare/v2.32.0...v2.32.1) (2026-08-12)


### Bug Fixes

* **tickets:** decide usage from argv before touching the network ([#18](https://github.com/maxgfr/ultra11y/issues/18)) ([d7c81d7](https://github.com/maxgfr/ultra11y/commit/d7c81d70307a93f330865bf2d54e7563d220783f))

# [2.32.0](https://github.com/maxgfr/ultra11y/compare/v2.31.3...v2.32.0) (2026-08-12)


### Features

* **orchestrators:** the engine, drivable by a workflow engine that is not a person ([ab6b87b](https://github.com/maxgfr/ultra11y/commit/ab6b87bc6b0c597ea89407f41fb6a9af22cd318f))

## [2.31.3](https://github.com/maxgfr/ultra11y/compare/v2.31.2...v2.31.3) (2026-08-12)


### Bug Fixes

* stop publishing a conformity nobody verified ([09c435a](https://github.com/maxgfr/ultra11y/commit/09c435a748df9788f004aaf1e393a324656c6bf2))

## [2.31.2](https://github.com/maxgfr/ultra11y/compare/v2.31.1...v2.31.2) (2026-08-11)


### Bug Fixes

* **action:** let each invocation name its artifact, or the second one 409s ([65b7f58](https://github.com/maxgfr/ultra11y/commit/65b7f581c5723a1bc05a08d620d5136124034274))

## [2.31.1](https://github.com/maxgfr/ultra11y/compare/v2.31.0...v2.31.1) (2026-08-11)


### Bug Fixes

* close the gaps between what was asked for and what actually shipped ([98b4106](https://github.com/maxgfr/ultra11y/commit/98b41065816bdf52a6f4185f9ad4765d334c0514))

# [2.31.0](https://github.com/maxgfr/ultra11y/compare/v2.30.0...v2.31.0) (2026-08-11)


### Features

* page-by-page auditing — snapshots, per-page report, e2e plugins, Action, judge, extension ([88da5ec](https://github.com/maxgfr/ultra11y/commit/88da5ec78bea1adbeafd9edaaf499988e3077bcb))

# [2.30.0](https://github.com/maxgfr/ultra11y/compare/v2.29.0...v2.30.0) (2026-08-06)


### Features

* **engine:** re-pin codeindex v2.27.1 ([fafd9a8](https://github.com/maxgfr/ultra11y/commit/fafd9a8ce296aa310e062d21311c31c29fb7c097))

# [2.29.0](https://github.com/maxgfr/ultra11y/compare/v2.28.0...v2.29.0) (2026-08-02)


### Features

* **engine:** re-pin codeindex v2.26.0 ([bbe0f4a](https://github.com/maxgfr/ultra11y/commit/bbe0f4a6249a58c661cd3471899bb41a9de8e783))

# [2.28.0](https://github.com/maxgfr/ultra11y/compare/v2.27.0...v2.28.0) (2026-08-01)


### Features

* **harness:** run the automatic a11y review on Codex CLI and OpenCode ([d9775e0](https://github.com/maxgfr/ultra11y/commit/d9775e0c04deac552b689fe34f13ad025a2d7172))

# [2.27.0](https://github.com/maxgfr/ultra11y/compare/v2.26.0...v2.27.0) (2026-08-01)


### Features

* **engine:** re-pin codeindex v2.24.2 ([bb6c5b5](https://github.com/maxgfr/ultra11y/commit/bb6c5b5a676707faf5310b02bf81d3a98989c0e1))

# [2.26.0](https://github.com/maxgfr/ultra11y/compare/v2.25.0...v2.26.0) (2026-07-31)


### Features

* **plugin:** make the a11y review fire on its own before a commit, push or PR ([b7b2bce](https://github.com/maxgfr/ultra11y/commit/b7b2bce47565a8aafb8bb948a333bab0a326272d))

# [2.25.0](https://github.com/maxgfr/ultra11y/compare/v2.24.0...v2.25.0) (2026-07-31)


### Features

* **engine:** re-pin codeindex v2.22.0 ([5b705e7](https://github.com/maxgfr/ultra11y/commit/5b705e773658467ebf77e1ce5156da7bd833b07e))

# [2.24.0](https://github.com/maxgfr/ultra11y/compare/v2.23.0...v2.24.0) (2026-07-29)


### Features

* **mcp:** serve ultra11y over the Model Context Protocol ([9fc50b9](https://github.com/maxgfr/ultra11y/commit/9fc50b9d80e8426bf10555b14579c99ad8a77c05))

# [2.23.0](https://github.com/maxgfr/ultra11y/compare/v2.22.0...v2.23.0) (2026-07-29)


### Bug Fixes

* **adjudicate:** the citation gate was unsound under a country standard ([1b9210e](https://github.com/maxgfr/ultra11y/commit/1b9210e6479746d95e4025797c76b407f61db574))


### Features

* **action:** a shipped GitHub Action covering the code AND the pages ([d0c8dcd](https://github.com/maxgfr/ultra11y/commit/d0c8dcd764befc045ef05dc8fc5a025f9f712cf6))
* **ci:** SARIF and GitHub annotations, so findings land on the line of code ([57b707a](https://github.com/maxgfr/ultra11y/commit/57b707acaec101c9d96dc9e980aecdb7f1904dc8))
* **dev:** see the defects on the page you are building, while you build it ([ddf37a9](https://github.com/maxgfr/ultra11y/commit/ddf37a9ca64e5036d0e20b9b48978fbe1bc59a67))
* **e2e:** audit a page inside the Playwright/Cypress run you already have ([60584a7](https://github.com/maxgfr/ultra11y/commit/60584a7c83152b575b6d248a1a05ab938316e479))
* **pack:** use what the standard actually ships, on every surface ([7ea3f19](https://github.com/maxgfr/ultra11y/commit/7ea3f19fbe7734d5c4b0fb78ec4df678081fdc28))
* **pages:** the per-page criterion grid RGAA actually needs ([c1641b8](https://github.com/maxgfr/ultra11y/commit/c1641b85d6288bc529adba90a5ebc83c67eee9d7))
* **rendered:** decide contrast and colour-only links offline, from a snapshot ([53b2a3e](https://github.com/maxgfr/ultra11y/commit/53b2a3e52b67e7893651d194d5e30907db144038))
* **rendered:** three more criteria decided offline, and the CI loose ends closed ([cddb309](https://github.com/maxgfr/ultra11y/commit/cddb309201d59f35afbd2f07345290bbe0f29005))
* **snapshot:** a rendered PAGE on disk, so page-scoped criteria become decidable ([550cbf5](https://github.com/maxgfr/ultra11y/commit/550cbf5e1d306b77fd262e3960633885261339c2))

# [2.22.0](https://github.com/maxgfr/ultra11y/compare/v2.21.0...v2.22.0) (2026-07-26)


### Features

* **engine:** re-pin codeindex v2.20.1 ([1240ef0](https://github.com/maxgfr/ultra11y/commit/1240ef0a4b445a6ca1db4a1b16dbd2ea249345bb))

# [2.21.0](https://github.com/maxgfr/ultra11y/compare/v2.20.0...v2.21.0) (2026-07-25)


### Bug Fixes

* **cli:** two error paths that reported the wrong thing ([01bdfde](https://github.com/maxgfr/ultra11y/commit/01bdfde50acc53d1823766dfc51beb81e625022f))
* **rules:** stop reporting defects a user cannot experience ([2b642f9](https://github.com/maxgfr/ultra11y/commit/2b642f9fdc6f53e25a568826da6cb9680a9f5b6b))


### Features

* **act:** score the engine against the official W3C ACT test corpus ([cb6751b](https://github.com/maxgfr/ultra11y/commit/cb6751b12d1aa09fef1e159708de3bd52bf72ecd))
* **judgment:** a decision protocol for all 52 criteria the engine hands over ([c5b08fa](https://github.com/maxgfr/ultra11y/commit/c5b08fa9407517e8fe9458184c510323c1fe5fdb))
* **rules:** 12 new static checks — ARIA vocabulary, 2.5.3, autocomplete, tables, dl, 3.2.2, 3.3.8 ([5b24b9a](https://github.com/maxgfr/ultra11y/commit/5b24b9a172418c2fc07b65dd3b8863c48e5ab181))


### Performance Improvements

* **engine:** drop the quadratic label scan, the --graph double parse and the per-file staged spawns ([ffccd28](https://github.com/maxgfr/ultra11y/commit/ffccd28688aa37cbd20b11f5e48e2122b2e8da94))

# [2.20.0](https://github.com/maxgfr/ultra11y/compare/v2.19.0...v2.20.0) (2026-07-24)


### Features

* **engine:** re-pin codeindex v2.16.0 ([a7a6f4d](https://github.com/maxgfr/ultra11y/commit/a7a6f4dc173191f8795e682417bcd961600f55cc))

# [2.19.0](https://github.com/maxgfr/ultra11y/compare/v2.18.0...v2.19.0) (2026-07-24)


### Features

* **engine:** re-pin codeindex v2.15.0 ([5a16c95](https://github.com/maxgfr/ultra11y/commit/5a16c95d28396d4437c173574ce7dbcb71da31c8))

# [2.18.0](https://github.com/maxgfr/ultra11y/compare/v2.17.0...v2.18.0) (2026-07-24)


### Features

* **engine:** re-pin codeindex v2.14.0 ([8f1ef72](https://github.com/maxgfr/ultra11y/commit/8f1ef72f9209989f0e2098b7568d819657e8bba2))

# [2.17.0](https://github.com/maxgfr/ultra11y/compare/v2.16.1...v2.17.0) (2026-07-24)


### Features

* **engine:** re-pin codeindex v2.13.0 ([b9eacae](https://github.com/maxgfr/ultra11y/commit/b9eacae404cc1b54f0649c4ebb202cd34f87553d))

## [2.16.1](https://github.com/maxgfr/ultra11y/compare/v2.16.0...v2.16.1) (2026-07-23)


### Bug Fixes

* **engine:** ship the codeindex v2.12.0 re-pin in a release ([a05e025](https://github.com/maxgfr/ultra11y/commit/a05e0257eb17b2317a7dd599211b4a303877d9d7)), closes [#9](https://github.com/maxgfr/ultra11y/issues/9)

# [2.16.0](https://github.com/maxgfr/ultra11y/compare/v2.15.0...v2.16.0) (2026-07-23)


### Features

* **engine:** re-pin the codeindex engine at v2.10.0 ([b86d7ac](https://github.com/maxgfr/ultra11y/commit/b86d7aca84d89f3e1501eb7fb397b13fcfc5b8ba)), closes [#1](https://github.com/maxgfr/ultra11y/issues/1)

# [2.15.0](https://github.com/maxgfr/ultra11y/compare/v2.14.0...v2.15.0) (2026-07-22)


### Features

* **scan:** adopt the vendored codeindex engine for walking and import resolution ([caf39e0](https://github.com/maxgfr/ultra11y/commit/caf39e0c54ab46b45fbe42ed8dd256ed379f7ea6))

# [2.14.0](https://github.com/maxgfr/ultra11y/compare/v2.13.0...v2.14.0) (2026-07-13)


### Bug Fixes

* **pack:** drop inert suppressor-only cross-rule appliesTo entries + guard ([8ed6d62](https://github.com/maxgfr/ultra11y/commit/8ed6d62a72c7a149d4fd660a0d7c8f94eddbc7e0))
* **report:** pack-report header rate uses the projection basis ([1eabde4](https://github.com/maxgfr/ultra11y/commit/1eabde45a6a5f04e8abe8f797f7ac8beafc069a1))
* **report:** per-page section shows RGAA criteria in pack reports ([e36bd59](https://github.com/maxgfr/ultra11y/commit/e36bd59899e2e107c52536699810ca1b626a4c40))


### Features

* **pack:** RGAA 7.4 secondary mapping for live regions (disabled by default) ([5b6a401](https://github.com/maxgfr/ultra11y/commit/5b6a4010881be868c1a740f9a17fae0284deef4c))
* **packs:** configurable secondary crosswalk mappings ([36e3e1d](https://github.com/maxgfr/ultra11y/commit/36e3e1d451e1ac1d4a1fd7fa623e30e119bed0cd))

# [2.13.0](https://github.com/maxgfr/ultra11y/compare/v2.12.2...v2.13.0) (2026-07-13)


### Bug Fixes

* **adjudicate:** add caption-concision manual question (RGAA 5.5) ([6f8da13](https://github.com/maxgfr/ultra11y/commit/6f8da1319ab50316b64c88c65959f19a10d55393))
* **i18n:** localize declarative pack-rule findings via Finding.i18n ([44bdd39](https://github.com/maxgfr/ultra11y/commit/44bdd398d1da126f9e81b255777bdfbc89fcc477))
* **sample:** needs-rendering-aware partial-audit banner + lint precision ([4519543](https://github.com/maxgfr/ultra11y/commit/4519543de750b1b3cf5695e8461af971cb2069d7))
* **scan:** CI probe-string smoke, authenticated-click safety, probe docs ([dfe7df5](https://github.com/maxgfr/ultra11y/commit/dfe7df58918dab3354c8505e639a92af6b584a89))
* **scan:** close accessible-name bypasses in destructive-click skip ([ba17d62](https://github.com/maxgfr/ultra11y/commit/ba17d62a8013dcb9f0bb5eb80010386396c147e5))
* **scan:** pin cross-channel normative axe rules + adjudication/guidance polish ([c0d940a](https://github.com/maxgfr/ultra11y/commit/c0d940a46492c6268eaa74a0cb0a632f98b99965))
* **scan:** pin empty-heading, two-way cross-channel consistency guard ([29cd8f9](https://github.com/maxgfr/ultra11y/commit/29cd8f9b4dac1107a7f4620f5189155ea2298388))
* **scan:** promote exact-twin axe rules to pins, drift-proof cross-channel rule ([12ab213](https://github.com/maxgfr/ultra11y/commit/12ab213191f10eb204b503ad3884fe671d1b7ecc))
* **validate:** harden ReDoS guard against alternation + nested-group shapes ([ae34d10](https://github.com/maxgfr/ultra11y/commit/ae34d10826e69daf1322efefe52834c367e1f80d))
* **validate:** reject empty and unknown-key declarative match nodes ([254dbed](https://github.com/maxgfr/ultra11y/commit/254dbed480f688019b08254f26c1082322785128))


### Features

* **adjudicate:** manual question bank + evidence harvesters for the judgment tier ([dc7b676](https://github.com/maxgfr/ultra11y/commit/dc7b67618ba92585e5897d284ccf4e355feaafcb))
* **adjudicate:** require normativeRef for NC verdicts, add recommendations channel ([57ea761](https://github.com/maxgfr/ultra11y/commit/57ea761c5cccf771bf7f444720d1a6c9c8e54592))
* **engine:** advisory finding class — NC requires a normative test ([6f4b511](https://github.com/maxgfr/ultra11y/commit/6f4b51104d21c71d0e611750dbbcaf2bad02bdea))
* **output:** native full PRD ticket structure + reproduction context ([6a039a3](https://github.com/maxgfr/ultra11y/commit/6a039a3d54585dd213f95546fd5140cea682bbc2))
* **packs:** declarative rule interpreter + normativity overrides ([133844a](https://github.com/maxgfr/ultra11y/commit/133844a087c33e849a548353963b7fc03d865cf2))
* **packs:** RGAA download-link-format advisory rule (usage proof) ([95259db](https://github.com/maxgfr/ultra11y/commit/95259dba98b0a351035dbb6fe9d07d0e0c3f6329))
* **rules:** nav landmark, disabled-context, grouping detectors from Ara audit gaps ([ba475f7](https://github.com/maxgfr/ultra11y/commit/ba475f73fc164e0b8cfa1628e76681a0f9123bc7))
* **sample:** normative page-sample config, validation + RGAA methodology ([8af7320](https://github.com/maxgfr/ultra11y/commit/8af7320186d51f5ff2d41c80257e3f850eaad0a5))
* **scan:** best-practice axe violations merge as advisory, not NC ([5e049b9](https://github.com/maxgfr/ultra11y/commit/5e049b98886c335ab183fe7fa7e80b24258a1fd5))
* **scan:** scan --sample, per-page findings, partial-audit advisory ([8655fba](https://github.com/maxgfr/ultra11y/commit/8655fba06937396dde93f9904f3f7e2a88e35bdd))
* **scan:** stateful probes — filled inputs, dialogs, custom-control focus, live regions ([b072597](https://github.com/maxgfr/ultra11y/commit/b072597d6e6604cd19a5ddfed239af87ae1046e3))

## [2.12.2](https://github.com/maxgfr/ultra11y/compare/v2.12.1...v2.12.2) (2026-07-10)


### Bug Fixes

* **check:** fail when the header pass rate contradicts the synthesis totals ([2199f25](https://github.com/maxgfr/ultra11y/commit/2199f256d83b4719f9cbb601535dabc155543380))
* **gh:** exit non-zero and surface gh stderr when issue creation fails ([7492d08](https://github.com/maxgfr/ultra11y/commit/7492d08e7fcba1e62676abc173100b5423ebfadb))
* **grounding:** match HTML tag/attr names case-insensitively in the grounding gate ([0fcdd5e](https://github.com/maxgfr/ultra11y/commit/0fcdd5e70f9e2e05dbec6aba479b57577d7c0a86))

## [2.12.1](https://github.com/maxgfr/ultra11y/compare/v2.12.0...v2.12.1) (2026-07-09)


### Bug Fixes

* **orchestrate:** reconcile stale workflows on re-emit + review polish ([#7](https://github.com/maxgfr/ultra11y/issues/7)) ([8a18a70](https://github.com/maxgfr/ultra11y/commit/8a18a705fa0665ddc539892a9566fe8eeb03d969))

# [2.12.0](https://github.com/maxgfr/ultra11y/compare/v2.11.0...v2.12.0) (2026-07-09)


### Features

* **orchestrate:** engine-managed multi-agent orchestration (family round) ([#6](https://github.com/maxgfr/ultra11y/issues/6)) ([495465f](https://github.com/maxgfr/ultra11y/commit/495465ff45377c590f90009b95a8b4cf0fa9a0c3))

# [2.11.0](https://github.com/maxgfr/ultra11y/compare/v2.10.1...v2.11.0) (2026-07-08)


### Features

* AI-adjudicated judgment criteria + eval-round backlog (R1–R8 + family P0) ([#5](https://github.com/maxgfr/ultra11y/issues/5)) ([1f808d6](https://github.com/maxgfr/ultra11y/commit/1f808d6d95aaf694cfca3e96540fcfe6277a4171)), closes [hi#traffic](https://github.com/hi/issues/traffic)

## [2.10.1](https://github.com/maxgfr/ultra11y/compare/v2.10.0...v2.10.1) (2026-07-07)


### Bug Fixes

* eliminate three static-audit false positives ([acd2174](https://github.com/maxgfr/ultra11y/commit/acd2174e8ff7c3f4b3c10e9c840ff12fd2da1285))

# [2.10.0](https://github.com/maxgfr/ultra11y/compare/v2.9.0...v2.10.0) (2026-07-07)


### Bug Fixes

* **cli,verify:** harden gates & input validation (D6-002, D8-001..006, D5-002) ([ceffe41](https://github.com/maxgfr/ultra11y/commit/ceffe410183fde892ae32148ec19aabf1f3aaa31))
* **graph:** 3 cross-file resolution gaps (D3-001..003, D4-003) ([5c0d280](https://github.com/maxgfr/ultra11y/commit/5c0d28074c6694c32e53b7d4353c22c3cd41c8fe))
* **pack,scan:** ReDoS idPattern gate + honest storage-state fallback (D6-003, D8-004) ([6e44145](https://github.com/maxgfr/ultra11y/commit/6e441454594a3de6b259c840bb5c1b6a11bfec75))
* **rules,check:** close the P0 check gate + 6 content-rule FP/FN (D6-001, D1-001..007) ([ed1b2e1](https://github.com/maxgfr/ultra11y/commit/ed1b2e15019520a8dd99ac06bede080a98aebcd5))
* **rules,name:** honest preliminary marking + dead labelledby check (D4-001, D4-002, D1-005) ([269c793](https://github.com/maxgfr/ultra11y/commit/269c793f1ca62e7538546c7d372e775c7bf7a06e))
* **rules,parse:** 6 ARIA/timing FP-FN + JSX numeric attr unwrap (D2-001..006, D7-001, D1-008) ([c754d68](https://github.com/maxgfr/ultra11y/commit/c754d6817d3d155d0e90e974d4399428ec03f982))


### Features

* **skill:** add review-a11y — change-scoped accessibility review skill ([013eeba](https://github.com/maxgfr/ultra11y/commit/013eeba7c319bd74ef5eba59fd2fb10f2040aee9))
* **skill:** keep technical tokens in English in French prose ([a4fa0f4](https://github.com/maxgfr/ultra11y/commit/a4fa0f4b7515985ab6173e8c1ac8503d52d3d081))

# [2.9.0](https://github.com/maxgfr/ultra11y/compare/v2.8.0...v2.9.0) (2026-07-06)


### Bug Fixes

* **build:** biome-format generated standards datasets for byte-stable rebuilds ([4136517](https://github.com/maxgfr/ultra11y/commit/4136517bdd31fe2a61956657a7f1a0c73a833f73))
* **cli:** honest storybook/scaffold UX, docker+storage-state is an error not a degrade ([a373900](https://github.com/maxgfr/ultra11y/commit/a373900f31a882ac3123e1ded21769f172b0a9a7))
* final review sweep — merge-lang ordering, origin-line tests, stale docs, data guards ([9bfc1a3](https://github.com/maxgfr/ultra11y/commit/9bfc1a3282b5ef58d0a52cfec2352a19844c6ac8))
* **messages:** localize cross-file related-site notes (last French leak in EN output) ([9d0d09b](https://github.com/maxgfr/ultra11y/commit/9d0d09b032ef20dbdaee6c982e36f7eab3e46e7c))
* **verify:** neutralize pack idPattern capture groups in gate regexes ([924499d](https://github.com/maxgfr/ultra11y/commit/924499d77f4e6f12559288d739c6e7e54865ab74))


### Features

* **capture:** tested escaping source-of-truth, real E2E harvester test, captures in diff mode ([dcdd3c0](https://github.com/maxgfr/ultra11y/commit/dcdd3c01248ee983fffc94c96d9e0e4be1cb5966))
* **check,verify:** derive the pack citation-id regex from idPattern ([07703a7](https://github.com/maxgfr/ultra11y/commit/07703a79414f42c882c28be88413fab1f1975521))
* **cli:** --lang auto default — conversation-first language, repo/standard fallback ([eaa4211](https://github.com/maxgfr/ultra11y/commit/eaa421112b08ac1aff64296a48bb96bc6307ea3e))
* **graph:** close cross-file blind spots — .ts/.js barrels, SFC self-defs, Astro frontmatter ([6cd873b](https://github.com/maxgfr/ultra11y/commit/6cd873b56093e45489f20202c05db5acefa55bbc))
* **messages:** add the language-neutral message catalog + rule.ts plumbing ([a022adf](https://github.com/maxgfr/ultra11y/commit/a022adf02679e3256fd36d245914b4341f8ea45c))
* **renderers:** resolve finding message/remediation through the catalog ([6e6a7b8](https://github.com/maxgfr/ultra11y/commit/6e6a7b83ba6f27be42da53da89e841f22641c91d))
* **report:** render NC criteria with the auditor conformance block ([15c86ab](https://github.com/maxgfr/ultra11y/commit/15c86abb38f9eeccf630c0ca91e7c2e15557e9eb))
* **standards:** decouple a pack's own locales from the UI frame's Lang ([b5e3084](https://github.com/maxgfr/ultra11y/commit/b5e30846c8214b4cd536238918cc2cf31fb0a2e5))
* **standards:** derive the real WCAG SC universe; classify out-of-core/removed instead of a single hardcoded exception ([705b548](https://github.com/maxgfr/ultra11y/commit/705b548cdb4511fbac9c08376d2313856f1fc75a))
* **standards:** surface out-of-scope pack criteria as manual, not a silent NA ([4caa32a](https://github.com/maxgfr/ultra11y/commit/4caa32a5137652a273f1b7d70eebcc55ab39c8ed))
* **wcag:** official French titles from the W3C authorized translation, resolved at render time ([8c88f46](https://github.com/maxgfr/ultra11y/commit/8c88f46d704e0e3795953794ce43c26ae5334bb6)), closes [--#issues](https://github.com/--/issues/issues)

# [2.8.0](https://github.com/maxgfr/ultra11y/compare/v2.7.1...v2.8.0) (2026-07-06)


### Features

* **prd:** default to an auditor conformance block, modular per-standard vocabulary ([373f438](https://github.com/maxgfr/ultra11y/commit/373f43850d60710c6f5e1402a111b8a406557d23))

## [2.7.1](https://github.com/maxgfr/ultra11y/compare/v2.7.0...v2.7.1) (2026-07-01)


### Bug Fixes

* **rules,cli:** kill static-audit false positives + CLI silent-flag failures ([749c2e8](https://github.com/maxgfr/ultra11y/commit/749c2e817afa5e5d4a80a94d7b5450ccd19b589d))

# [2.7.0](https://github.com/maxgfr/ultra11y/compare/v2.6.0...v2.7.0) (2026-07-01)


### Features

* **render:** finish capture pipeline — sourceLine, gitattributes, captureAs, Storybook; fix review findings ([b969717](https://github.com/maxgfr/ultra11y/commit/b9697174ffd845cc96b994ff053e67539389f418)), closes [#1](https://github.com/maxgfr/ultra11y/issues/1) [#2](https://github.com/maxgfr/ultra11y/issues/2) [#3](https://github.com/maxgfr/ultra11y/issues/3) [#4](https://github.com/maxgfr/ultra11y/issues/4) [#5](https://github.com/maxgfr/ultra11y/issues/5) [#8](https://github.com/maxgfr/ultra11y/issues/8)

# [2.6.0](https://github.com/maxgfr/ultra11y/compare/v2.5.0...v2.6.0) (2026-07-01)


### Features

* **render:** rendered-DOM capture pipeline for component-library a11y ([7610d44](https://github.com/maxgfr/ultra11y/commit/7610d44d966297b5cfc8bec02d95dd19a65beb74))

# [2.5.0](https://github.com/maxgfr/ultra11y/compare/v2.4.1...v2.5.0) (2026-07-01)


### Features

* **scan:** local no-Docker axe runtime + residual-criteria probes; 5 new static rules ([1d29dc3](https://github.com/maxgfr/ultra11y/commit/1d29dc3bb301cc1e2798115609db872bb3c44eb9))

## [2.4.1](https://github.com/maxgfr/ultra11y/compare/v2.4.0...v2.4.1) (2026-06-30)


### Bug Fixes

* **cli:** audit no longer writes audits/audit-latest.json unless --out is given ([5f0d39c](https://github.com/maxgfr/ultra11y/commit/5f0d39cbd03edfd2331920cf992d7a97d6648cbe))

# [2.4.0](https://github.com/maxgfr/ultra11y/compare/v2.3.0...v2.4.0) (2026-06-30)


### Bug Fixes

* **build:** rebuild bundle from formatted data files (check:build reproducibility) ([7936381](https://github.com/maxgfr/ultra11y/commit/793638109ea9251ae87f07cb2cfce6f60a22b8a6))
* **skill:** trim SKILL.md description under the 1000-char install cap ([08b55d1](https://github.com/maxgfr/ultra11y/commit/08b55d1c0a6891f6cb8ced39a6a0305974a6d9e3))


### Features

* **rules,guidance:** exhaustive RGAA pack — 6 new detectors (42→48) + guidance for 90/106 criteria ([f6f2e33](https://github.com/maxgfr/ultra11y/commit/f6f2e33b24e01dc1c689669d12237364e6d6c21c))

# [2.3.0](https://github.com/maxgfr/ultra11y/compare/v2.2.1...v2.3.0) (2026-06-30)


### Bug Fixes

* **build:** make the committed bundle reproducible across node_modules layouts ([79e1853](https://github.com/maxgfr/ultra11y/commit/79e185392b47cb38c777788b86fa8220c58e8f6b))


### Features

* **prd:** --gh-single files the whole audit as one consolidated GitHub issue ([665f145](https://github.com/maxgfr/ultra11y/commit/665f145fbeb3991e69fc6a1e1e8a9caddbf093f6)), closes [--#single](https://github.com/--/issues/single)

## [2.2.1](https://github.com/maxgfr/ultra11y/compare/v2.2.0...v2.2.1) (2026-06-29)


### Bug Fixes

* **rules:** drive confident-tier precision to 100% — kill component/dynamic/shell false positives ([d9a6e51](https://github.com/maxgfr/ultra11y/commit/d9a6e5166f03310a6c9bd65c24c44d8a349ae2e0)), closes [#app](https://github.com/maxgfr/ultra11y/issues/app)

# [2.2.0](https://github.com/maxgfr/ultra11y/compare/v2.1.0...v2.2.0) (2026-06-29)


### Bug Fixes

* **scan:** surface the container's real error instead of "Command failed" ([3c3f6b8](https://github.com/maxgfr/ultra11y/commit/3c3f6b8e5d2920e72c32ca2008f025696d74fc44))


### Features

* **audit:** preliminary SFC findings, default test-exclude, --json for report/prd/verify ([48a5684](https://github.com/maxgfr/ultra11y/commit/48a5684f84b5255046d160e4e093e8a1ba21d737))
* **rules:** component-aware auditing for JSX & .vue/.svelte/.astro ([551b767](https://github.com/maxgfr/ultra11y/commit/551b767530b5fc750855b91eebc4f05c12615a55))

# [2.1.0](https://github.com/maxgfr/ultra11y/compare/v2.0.0...v2.1.0) (2026-06-29)


### Features

* map rules to WCAG success criteria ([607133f](https://github.com/maxgfr/ultra11y/commit/607133f832d4ae6cda437d4e9213d3eb255259b4))

# [2.0.0](https://github.com/maxgfr/ultra11y/compare/v1.4.4...v2.0.0) (2026-06-29)


* feat!: cross-file graph audit, rendered-audit, PRD + judgment/correction loop; latest deps + Node 22 floor ([353cfa3](https://github.com/maxgfr/ultra11y/commit/353cfa35f5b6b649917e8c42b045dc75fa5108f6)), closes [--#issues](https://github.com/--/issues/issues)


### BREAKING CHANGES

* engines.node is now >=22.18 (was >=18). The bundled
@babel/parser 8 requires Node ^22.18 || >=24.11, so Node 18 and 20 are no longer
supported at runtime.

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>

## [1.4.4](https://github.com/maxgfr/ultra11y/compare/v1.4.3...v1.4.4) (2026-06-28)


### Bug Fixes

* **scan:** validate AuditResult shape on --merge; add biome lint + coverage parity ([e5e2d84](https://github.com/maxgfr/ultra11y/commit/e5e2d84a8602c2738fc58e7f617ecdc3a50216a1))

## [1.4.3](https://github.com/maxgfr/ultra11y/compare/v1.4.2...v1.4.3) (2026-06-28)


### Bug Fixes

* **skill:** drop redundant .agents mirror, unify ultra11y on skills/ single source ([efcf9d1](https://github.com/maxgfr/ultra11y/commit/efcf9d134f81e799422f67bb5614c7f5f1a5ba9c))

## [1.4.2](https://github.com/maxgfr/ultra11y/compare/v1.4.1...v1.4.2) (2026-06-28)


### Bug Fixes

* **skill:** resync .agents/ ultra11y mirror (1043→1009) and guard it against drift ([fac516f](https://github.com/maxgfr/ultra11y/commit/fac516fa72aebd65bbf0d6175f35e13c7d482dbb))

## [1.4.1](https://github.com/maxgfr/ultra11y/compare/v1.4.0...v1.4.1) (2026-06-18)


### Bug Fixes

* **cli:** harden gates and flag parsing across audit/verify/init/check/scan ([3e7676a](https://github.com/maxgfr/ultra11y/commit/3e7676a120a0406bac7e5abb7afa592a58a3c7d9))

# [1.4.0](https://github.com/maxgfr/ultra11y/compare/v1.3.0...v1.4.0) (2026-06-17)


### Features

* **engine:** scale to huge repos, apply fixes, repo automation, WCAG view ([2faf4f2](https://github.com/maxgfr/ultra11y/commit/2faf4f2dcb09b59c2c83eebde57b23e98b2e41dc))

# [1.3.0](https://github.com/maxgfr/ultra11y/compare/v1.2.0...v1.3.0) (2026-06-17)


### Features

* **engine:** exhaustive coverage — multi-page crawl, static contrast, axe RGAA tags, more file types ([e3b3352](https://github.com/maxgfr/ultra11y/commit/e3b335232da530eff6b52d6fb8621161c61650d8))

# [1.2.0](https://github.com/maxgfr/ultra11y/compare/v1.1.0...v1.2.0) (2026-06-16)


### Features

* **scan:** scan --clean teardown + fully-dockerized dev/CI flow ([d8a5901](https://github.com/maxgfr/ultra11y/commit/d8a5901e56b140cda70f3ceecae81e7a18786af7))

# [1.1.0](https://github.com/maxgfr/ultra11y/compare/v1.0.1...v1.1.0) (2026-06-16)


### Features

* **rules:** +10 static rules, layout-table heuristic, definite-NC on render criteria ([7979599](https://github.com/maxgfr/ultra11y/commit/7979599c19941a15913d7d29544e9e2145c66035)), closes [hi#confidence](https://github.com/hi/issues/confidence)
* **scan:** optional Docker dynamic tier (axe-core in a headless browser) ([4b7a287](https://github.com/maxgfr/ultra11y/commit/4b7a2877475445d422bb26edb6782cd1da9fde5f))

## [1.0.1](https://github.com/maxgfr/ultra11y/compare/v1.0.0...v1.0.1) (2026-06-16)


### Bug Fixes

* **build:** bundle htmlparser2 into the standalone .mjs (noExternal) ([eeeff3e](https://github.com/maxgfr/ultra11y/commit/eeeff3e4a365a09e23e57ad0feb24d916ab37c39))

# 1.0.0 (2026-06-16)


### Bug Fixes

* track references/verify.md shadowed by case-insensitive gitignore ([66e5288](https://github.com/maxgfr/ultra11y/commit/66e52883f77e0b316a77901de0605dc0315e6c7c))


### Features

* **audit:** static engine integration — audit command + AuditResult (M3) ([ef7c509](https://github.com/maxgfr/ultra11y/commit/ef7c509098c506277d833df30d83135d32f0281a))
* **criteria:** offline RGAA reference lookup + criteria command (M5) ([9ae2ae6](https://github.com/maxgfr/ultra11y/commit/9ae2ae6c3a1857ecc8fd54c7f4be04b15a0836df))
* **gates:** check (report integrity) + verify (adversarial claim gate) (M6) ([9f062ef](https://github.com/maxgfr/ultra11y/commit/9f062ef1252a7a43dd74f2353964b942c56ace7b))
* **parse:** HTML/JSX parsers + accessible-name engine (M1) ([5adf3b3](https://github.com/maxgfr/ultra11y/commit/5adf3b3119fdbce0ab8e144894cbf95e481719ab))
* **report:** etalab-style RGAA report renderer + report command (M4) ([59d87b7](https://github.com/maxgfr/ultra11y/commit/59d87b78ed8eb377bb2c421c6c833e823ed77a03))
* **rules:** static rule engine — 25 RGAA rules across 10 themes (M2) ([3729cfc](https://github.com/maxgfr/ultra11y/commit/3729cfccf307175888d0af95504f611d1da17ebb))
* scaffold ultra11y skill — RGAA 4.1.2 dataset + loader + integrity gate (M0) ([479cf2a](https://github.com/maxgfr/ultra11y/commit/479cf2a22cbe3d2a095f373e386a3cbce5167e51))
* **skill:** SKILL.md + 6 reference docs + skill drift guards (M7) ([6c021e8](https://github.com/maxgfr/ultra11y/commit/6c021e8c8c79c90425c2b11fcd5ccf67d7328033))

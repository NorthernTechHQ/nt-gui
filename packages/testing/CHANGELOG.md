---
## 0.19.8 - 2026-12-03



### New features

#### store

- Made use of combined device counts endpoint & adjusted related tracking state ([4d0bb34](https://github.com/NorthernTechHQ/nt-gui/commit/4d0bb34af23d726019e4b7d906701c9bc2b60c60)) by @mzedel
#### testing

- Added testing package ([MEN-8006](https://northerntech.atlassian.net/browse/MEN-8006)) ([46c2efd](https://github.com/NorthernTechHQ/nt-gui/commit/46c2efd789d54a3a0393e3a1337645ca138eefa3)) by @mzedel
- Also handle user existence checking ([db1f75b](https://github.com/NorthernTechHQ/nt-gui/commit/db1f75b37dcba66a02432a6ef2e0b7e3f33f6c0c)) by @mzedel
- Added support for tiered device limits ([bc893e5](https://github.com/NorthernTechHQ/nt-gui/commit/bc893e527e2ae73507a226b6a42506ada58e6d03)) by @mzedel
- Added rendering helper to ease url state mocking ([a5c8abf](https://github.com/NorthernTechHQ/nt-gui/commit/a5c8abfc3a5b9d8ce7cc729ea43f18b35b5dc0fe)) by @mzedel
- Added validation script to enforce spec compliance in msw handlers ([QA-1539](https://northerntech.atlassian.net/browse/QA-1539)) ([0365e7b](https://github.com/NorthernTechHQ/nt-gui/commit/0365e7b6b6b12847c01601d0a20487a0cb904efc)) by @mineralsfree
- Added manifest mock data handling to allow redux based testing ([4449dbd](https://github.com/NorthernTechHQ/nt-gui/commit/4449dbdadd65247f608a6810e136e8172f3327b3)) by @mzedel
- Extended support for manifest & software request handling ([1c75220](https://github.com/NorthernTechHQ/nt-gui/commit/1c75220786f2b0b8b72365a26d83ef79d5f6e72d)) by @mzedel
- Added support for uniform phase deployment processing ([6057dac](https://github.com/NorthernTechHQ/nt-gui/commit/6057dac170b5fc1d73a4edbbad530264ab183d2d)) by @mzedel
- Added support for software list retrieval ([903416d](https://github.com/NorthernTechHQ/nt-gui/commit/903416d199372a7fe71516fbc827df774da3985b)) by @mzedel
- Added oauth linking support ([5bb7391](https://github.com/NorthernTechHQ/nt-gui/commit/5bb73916c378bc4ff4bbe622dbfd39c9ede505a2)) by @mzedel
- Added manifest manipulation support ([f6b656b](https://github.com/NorthernTechHQ/nt-gui/commit/f6b656b597dffe90eb7475c02d5d851c2a476dd1)) by @mzedel
- Added support for tag based manifest filtering ([b5265d2](https://github.com/NorthernTechHQ/nt-gui/commit/b5265d291bac6cfb6f4793b5d323fcf07e5cd6d9)) by @mzedel
- Reclassify dependencies as peers to reduce duplicate installations & related issues ([a63eb71](https://github.com/NorthernTechHQ/nt-gui/commit/a63eb71aa7af4d7a7a38db036d639903c0639a8f)) by @mzedel
- Added new email change handlers in msw ([MEN-9950](https://northerntech.atlassian.net/browse/MEN-9950)) ([0d51830](https://github.com/NorthernTechHQ/nt-gui/commit/0d518301b1e5b81058e6ed35cabba8dc79c7cd32)) by @mineralsfree
- Add system components mock and handler ([MEN-9633](https://northerntech.atlassian.net/browse/MEN-9633)) ([a91b51e](https://github.com/NorthernTechHQ/nt-gui/commit/a91b51ea4a9fa8656523fac65d2460bc1601262c)) by @mineralsfree
- Aligned organization mocks w/ the tenant token only endpoints ([329d8a8](https://github.com/NorthernTechHQ/nt-gui/commit/329d8a8b9a4e6605df74aaa02c759379d7da8875)) by @mzedel
- Added a mock for new device search endpoint ([MEN-9831](https://northerntech.atlassian.net/browse/MEN-9831)) ([46d8a2d](https://github.com/NorthernTechHQ/nt-gui/commit/46d8a2d78305523b1cce38a45e4f15c48c9202b2)) by @mineralsfree
- Added a user-invitation endpoint mock ([MEN-9743](https://northerntech.atlassian.net/browse/MEN-9743)) ([12307eb](https://github.com/NorthernTechHQ/nt-gui/commit/12307eb40afb1b513d2329d3b59fe6730ec80db1)) by @mineralsfree
- Add sso endpoints mock handler ([MEN-10183](https://northerntech.atlassian.net/browse/MEN-10183)) ([4a34787](https://github.com/NorthernTechHQ/nt-gui/commit/4a3478784d7b0d84c0cf87c67e3b77c64b751f99)) by @mineralsfree

### Bug fixes

#### testing

- Synced msw handlers with current mender ([4dfe2d0](https://github.com/NorthernTechHQ/nt-gui/commit/4dfe2d02ad4c58329c0c99a2f1cf305e4cee8997)) by @mzedel
- Aligned MSW handlers w/ store & current Mender ([d200130](https://github.com/NorthernTechHQ/nt-gui/commit/d200130da18f871b572f9ed08e424a7c591576b3)) by @mzedel
- Align time mock handling w/ vitest + rtl recommendations by providing proper `beforeEach` util ([7e26a57](https://github.com/NorthernTechHQ/nt-gui/commit/7e26a577e3737fd0d00f967cdc170589219841f1)) by @mzedel
- Adjusted invoice preview mock response ([MEN-8878](https://northerntech.atlassian.net/browse/MEN-8878)) ([e7c9cd5](https://github.com/NorthernTechHQ/nt-gui/commit/e7c9cd561cf5370a5316fea5b8a338e07e544ec1)) by @mineralsfree
- Aligned faulty update type mock w/ api response reality ([237064b](https://github.com/NorthernTechHQ/nt-gui/commit/237064b4e3eaefd4e785552211127f32b10ddde3)) by @mzedel
- Aligned provided abortcontroller w/  functionality expected by jsdom ([d7f9242](https://github.com/NorthernTechHQ/nt-gui/commit/d7f9242d61c4600933e509d4dde7bbe891ef6af0)) by @mzedel
- Products mock ([a8ba060](https://github.com/NorthernTechHQ/nt-gui/commit/a8ba0600c0b2db527f2429d336ad5b309ff82037)) by @mineralsfree
- Let deployments search rely on non-deprecated endpoint ([71797db](https://github.com/NorthernTechHQ/nt-gui/commit/71797dbb11dcb9730af717f1fe16a50d464e5571)) by @mzedel
- Added tiers support to sp tenant ([70d19e8](https://github.com/NorthernTechHQ/nt-gui/commit/70d19e8f2fdbec3260768da010b8eadb2db84c0e)) by @mineralsfree
- Ensured non-reporting utils package gets used in testing package ([c1aaf99](https://github.com/NorthernTechHQ/nt-gui/commit/c1aaf99f7a0f23f97b2c169431034ef2a77e0d26)) by @mzedel
- Ensured package content ([8df53da](https://github.com/NorthernTechHQ/nt-gui/commit/8df53da18c36b1940cf4ee19bc7cd5e4024ca79d)) by @mzedel
- Ensure package content ([QA-1039](https://northerntech.atlassian.net/browse/QA-1039)) ([de4cb9a](https://github.com/NorthernTechHQ/nt-gui/commit/de4cb9a162fccbc4de575a25358b2b9e746e951d)) by @mineralsfree
- Openapi spec update ([ae19dc9](https://github.com/NorthernTechHQ/nt-gui/commit/ae19dc9c5ca51ba1d80f00a7fa37c92cc3517b70)) by @mender-test-bot
- Fixed ts errors to enable type checked usage ([1ecaba0](https://github.com/NorthernTechHQ/nt-gui/commit/1ecaba038c2e492a625de85ab4a8264e06ceff7d)) by @mzedel
- Used named import for OpenAPIBackend to fix ESM interop ([2433092](https://github.com/NorthernTechHQ/nt-gui/commit/243309217d60fb625f535e7a3bfc8389a30548ee)) by @mineralsfree
- Updated Mui to v9 ([f30e697](https://github.com/NorthernTechHQ/nt-gui/commit/f30e697ff567659e90b93713f766f8cd2dc46466)) by @mineralsfree
- Allowed getting multiple software items by name ([7540448](https://github.com/NorthernTechHQ/nt-gui/commit/75404485ac5e4ec10e088c06f9ec1f08d9fee047)) by @mzedel
- Added OAuth linking endpoint mock ([MEN-8205](https://northerntech.atlassian.net/browse/MEN-8205)) ([ab424d1](https://github.com/NorthernTechHQ/nt-gui/commit/ab424d16a0b820d90e23165bca096dc2e0fa1852)) by @mineralsfree
- Added support for tags in software retrieval ([aeb24a5](https://github.com/NorthernTechHQ/nt-gui/commit/aeb24a5e583b55e02b0cfce9c4dff431f4031490)) by @mineralsfree
- Switched to name_prefix in software retrieval ([deab3bc](https://github.com/NorthernTechHQ/nt-gui/commit/deab3bcb7d2fb3950ae921e603f2531c75c48465)) by @mineralsfree
- Simplified version info to only rely on server repo tag if available ([28851a3](https://github.com/NorthernTechHQ/nt-gui/commit/28851a3d4620fc5fecbe3fa3ac3a690c32f0636b)) by @mzedel
- Switched to react-router instead of react-router-dom ([ecd8a76](https://github.com/NorthernTechHQ/nt-gui/commit/ecd8a76181c49b5ca18d14e53cb9f7324c0c34f8)) by @mineralsfree
- Account for added wait for modal transitions to run after recent mui update ([3f0867c](https://github.com/NorthernTechHQ/nt-gui/commit/3f0867c3fc3e8e7039d1da8253e046be48f8c87e)) by @mzedel
- Added compatible types to software mock ([893c596](https://github.com/NorthernTechHQ/nt-gui/commit/893c5961bc532764f3a4ce9f937655ff0d5babe2)) by @mineralsfree
- Added rbac support for software releases & manifests endpoint ([1068a18](https://github.com/NorthernTechHQ/nt-gui/commit/1068a18ca8ac44774a59252e01ec436024b36ef5)) by @mzedel
- Fixed deployment retries value type in the msw ([feccc39](https://github.com/NorthernTechHQ/nt-gui/commit/feccc39bfdbf8e1167d2d12230abeb6df795c49c)) by @mineralsfree
- Adjusted email endpoint ([fb907a3](https://github.com/NorthernTechHQ/nt-gui/commit/fb907a31fb097858a3b337c0624dedb71beed257)) by @mineralsfree
- Return empty pending email state ([MEN-9251](https://northerntech.atlassian.net/browse/MEN-9251)) ([da75c61](https://github.com/NorthernTechHQ/nt-gui/commit/da75c61e322e912f7533ec9575eb1e3872893fec)) by @mineralsfree
- Removed validation for user edit endpoint ([a5c176b](https://github.com/NorthernTechHQ/nt-gui/commit/a5c176bf8fb5f78bb9806ab52377b8c73fbb0d54)) by @mineralsfree
- Aligned more inclusive release/ software selector in test expectations ([5d970fa](https://github.com/NorthernTechHQ/nt-gui/commit/5d970faabe4079e2a8f20bb74292edae49b021b9)) by @mzedel
- Include ai feedback in feedback API mock ([0d7e063](https://github.com/NorthernTechHQ/nt-gui/commit/0d7e0638f007614117794c85081f58d2456b628c)) by @mineralsfree
- Align webhook events listing w/ updated backend ([MEN-10207](https://northerntech.atlassian.net/browse/MEN-10207)) ([9dbf84b](https://github.com/NorthernTechHQ/nt-gui/commit/9dbf84bfa3f35ed83f919e885a1d8fb698e47b35)) by @mzedel
- Moved orchestrator paths to stable versions ([de393c6](https://github.com/NorthernTechHQ/nt-gui/commit/de393c6f6ebcf68cf56994738649e680dba13fbd)) by @mzedel
- Migrated test config to msw expectations ([5cf071b](https://github.com/NorthernTechHQ/nt-gui/commit/5cf071bfef97f99ce53bc4729727cb3d3961e157)) by @mzedel
- Made package esm only ([f2ceba6](https://github.com/NorthernTechHQ/nt-gui/commit/f2ceba6f6d494220b8cfdcdcbe2509e14a960422)) by @mzedel
- Use ObjectId for devices mock ([19a0d93](https://github.com/NorthernTechHQ/nt-gui/commit/19a0d93525ece7b9ef82ff8bb9b74cb7c583a01b)) by @mineralsfree

- Relaxed package dependencies to ease updates in dependent projects ([2c758c1](https://github.com/NorthernTechHQ/nt-gui/commit/2c758c19349ac12ab0be2b5e853523df7502f856)) by @mzedel
- Migrated package bundling to tsdown ([400f54c](https://github.com/NorthernTechHQ/nt-gui/commit/400f54c686c6ea202e8de54f82c64ac5a1a0ac19)) by @mzedel

### Dependency updates

#### deps

- Update dependency vitest to v5 ([8ec9645](https://github.com/NorthernTechHQ/nt-gui/commit/8ec96458df470740137c8367e3dded9b5c300752)) by @mender-test-bot
- Update development-dependencies ([5df5f93](https://github.com/NorthernTechHQ/nt-gui/commit/5df5f93d2f0648c4f67526025637ac7d4fe31fd1)) by @mender-test-bot
- Update dependency msw to v3 ([011ded8](https://github.com/NorthernTechHQ/nt-gui/commit/011ded8502a3d0913f78b1b0b156119274655f4f)) by @renovate-ring[bot]

- Bump the development-dependencies group across 1 directory with 9 updates ([94aae51](https://github.com/NorthernTechHQ/nt-gui/commit/94aae51e4128ad55e7bbdf9e47ccdf1aa30e513a)) by @dependabot[bot]
- Bump the production-dependencies group across 1 directory with 14 updates ([9669175](https://github.com/NorthernTechHQ/nt-gui/commit/96691756e8cb9785b170c9e7c2e94daa218b16b2)) by @dependabot[bot]
- Bump the development-dependencies group across 1 directory with 11 updates ([1f7d179](https://github.com/NorthernTechHQ/nt-gui/commit/1f7d1796e187d123c3bb7e70d6c30ceeb5d2b8f2)) by @dependabot[bot]
- Bump the production-dependencies group with 18 updates ([57c9c86](https://github.com/NorthernTechHQ/nt-gui/commit/57c9c86cf97e594bd2924941091592828aaca051)) by @dependabot[bot]
- Bump the development-dependencies group across 1 directory with 15 updates ([6300680](https://github.com/NorthernTechHQ/nt-gui/commit/630068080fd9a2936344fc80d0536a5f08567ce2)) by @dependabot[bot]
- Bump the development-dependencies group with 11 updates ([bfa7337](https://github.com/NorthernTechHQ/nt-gui/commit/bfa7337d11ca6e9eb97638b881589f0df0f42ccb)) by @dependabot[bot]
- Bump the production-dependencies group with 8 updates ([59d90e3](https://github.com/NorthernTechHQ/nt-gui/commit/59d90e3e954d05414420091388acdf32be9cd6ef)) by @dependabot[bot]
- Bump js-yaml from 4.2.0 to 5.0.0 ([50c0f70](https://github.com/NorthernTechHQ/nt-gui/commit/50c0f7019027f18a05f1434e77b72674fd0cc79d)) by @dependabot[bot]
- Bump js-yaml from 5.0.0 to 5.1.0 ([80ddafa](https://github.com/NorthernTechHQ/nt-gui/commit/80ddafa88d16a65e468792d662f0d80bc24918dd)) by @dependabot[bot]
- Bump the production-dependencies group across 1 directory with 9 updates ([d5e0bad](https://github.com/NorthernTechHQ/nt-gui/commit/d5e0bade3c31425a7c08e39a1e25d9148093fb7b)) by @dependabot[bot]
- Bump @mui/material in the mui group across 1 directory ([cd34f6a](https://github.com/NorthernTechHQ/nt-gui/commit/cd34f6aa351fe9cebfbd84a22cc376898dd7afd4)) by @dependabot[bot]
- Bump js-yaml from 5.2.1 to 5.2.2 ([dd894e4](https://github.com/NorthernTechHQ/nt-gui/commit/dd894e41d9e4cf51cd11e5e323ef8f88caf6b8f0)) by @dependabot[bot]
- Bump the production-dependencies group with 10 updates ([b1d61cf](https://github.com/NorthernTechHQ/nt-gui/commit/b1d61cfa74ece3b513808c6b10e7c52e785774d9)) by @dependabot[bot]
- Bump js-yaml from 5.2.2 to 5.2.3 ([47cd651](https://github.com/NorthernTechHQ/nt-gui/commit/47cd65136b5aaa899ad226a9ece0cce5db8eead4)) by @dependabot[bot]
- Bump js-yaml from 5.2.3 to 5.3.0 ([dd51795](https://github.com/NorthernTechHQ/nt-gui/commit/dd51795a2ba2e88f387884d9b65b6c512a7b0457)) by @dependabot[bot]
- Bump vitest to 5.x in all packages ([MEN-9331](https://northerntech.atlassian.net/browse/MEN-9331)) ([7964608](https://github.com/NorthernTechHQ/nt-gui/commit/7964608003878327041beed0d5fac6fc541dafcd)) by @mineralsfree
- Bumped typescript to v7 to speed up checks ([6256a74](https://github.com/NorthernTechHQ/nt-gui/commit/6256a74bf75b85eb66954b577006a3791872434a)) by @mzedel

---
### All tickets resolved in this release

| Ticket |
|---|
| [MEN-8006](https://northerntech.atlassian.net/browse/MEN-8006) |
| [MEN-8878](https://northerntech.atlassian.net/browse/MEN-8878) |
| [QA-1039](https://northerntech.atlassian.net/browse/QA-1039) |
| [QA-1539](https://northerntech.atlassian.net/browse/QA-1539) |
| [MEN-8205](https://northerntech.atlassian.net/browse/MEN-8205) |
| [MEN-9950](https://northerntech.atlassian.net/browse/MEN-9950) |
| [MEN-9251](https://northerntech.atlassian.net/browse/MEN-9251) |
| [MEN-9633](https://northerntech.atlassian.net/browse/MEN-9633) |
| [MEN-9831](https://northerntech.atlassian.net/browse/MEN-9831) |
| [MEN-9743](https://northerntech.atlassian.net/browse/MEN-9743) |
| [MEN-9331](https://northerntech.atlassian.net/browse/MEN-9331) |
| [MEN-10207](https://northerntech.atlassian.net/browse/MEN-10207) |
| [MEN-10183](https://northerntech.atlassian.net/browse/MEN-10183) |

---

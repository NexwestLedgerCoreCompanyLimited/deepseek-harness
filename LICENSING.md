# Licensing

NexCoreCode Harness is built on DeepSeek Harness. This repository holds code under more than one license, and this file says which license covers which file.

## Summary

| Code | License | Use and modify | Sell, or run a competing commercial product or service |
|---|---|---|---|
| Code that came from DeepSeek Harness, including later changes to those files | MIT, see [LICENSE](LICENSE) | Yes | Yes, MIT allows it |
| Vendored packages under `vendor/` and other third-party code | Each package's own license, see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) | As that license allows | As that license allows |
| NexCoreCode code, as defined in [Which files are NexCoreCode code](#which-files-are-nexcorecode-code) | Sustainable Use License 1.0 (`SUL-1.0`), see [licenses/SUL-1.0.md](licenses/SUL-1.0.md) | Yes, for internal business purposes and for non-commercial or personal use | No, unless Nexwest Ledger Core Company Limited grants a commercial license |
| Paid NexCore Packs and hosted NexCoreCode services | Separate commercial terms; they are not in this repository | As those terms allow | No |

## Which files are NexCoreCode code

A file is NexCoreCode code, licensed under `SUL-1.0`, when at least one of these holds:

1. The file carries the comment `SPDX-License-Identifier: SUL-1.0` in its first lines.
2. The file belongs to a package whose `package.json` or Python project metadata declares the license `SUL-1.0`.
3. The file is in a directory listed in [NexCoreCode directories](#nexcorecode-directories).

Every other file is covered by the MIT license in [LICENSE](LICENSE), unless a license file in its own directory or package says otherwise.

### NexCoreCode directories

- `plans/`

## Changes to DeepSeek Harness files

A file that came from DeepSeek Harness stays under the MIT license after NexCoreCode changes it, including the changes that rename DeepSeek Harness to NexCoreCode Harness. MIT requires its copyright and permission notice to stay with that code, and one license per file keeps the terms clear. To put a new or redesigned feature under `SUL-1.0`, add it as a new file or package that carries a `SUL-1.0` marker, such as a new plugin, instead of editing a DeepSeek Harness file.

## What SUL-1.0 allows

- You may read, run and modify NexCoreCode code for your own internal business purposes, or for non-commercial or personal use.
- You may give copies of NexCoreCode code to others free of charge for non-commercial purposes, with the license text and copyright notice.
- You may not sell NexCoreCode code, include it in a product or service you sell, or offer it to others as a paid or competing service, without a commercial license from Nexwest Ledger Core Company Limited.

The full terms in [licenses/SUL-1.0.md](licenses/SUL-1.0.md) take precedence over this summary.

## What the MIT license still allows

The MIT license keeps applying to the DeepSeek Harness code in this repository. Anyone may use, modify, sell and build competing products on that code, whether they take it from this repository or from the upstream DeepSeek Harness project. `SUL-1.0` restricts only NexCoreCode code.

## Source-available, not open source

`SUL-1.0` limits commercial use, so it does not meet the Open Source Initiative's definition of open source. Describe NexCoreCode code as source-available. The MIT-licensed parts of this repository remain open source.

## Pack SDK and third-party Packs

The NexCore Pack SDK, the Pack manifest schema and the Pack index format will be licensed under MIT when they are added, so that anyone can build and sell their own Packs. A Pack written by a third party is licensed under the terms its author chooses.

## Contributions

Contributions to MIT-licensed files are accepted under the MIT license. Contributions to `SUL-1.0` files need a contributor license agreement with Nexwest Ledger Core Company Limited, which is not yet available, so those files do not accept outside contributions yet.

## Commercial licenses

To sell NexCoreCode code or offer it as a commercial service, contact Nexwest Ledger Core Company Limited through its GitHub account, NexwestLedgerCoreCompanyLimited, for a commercial license.

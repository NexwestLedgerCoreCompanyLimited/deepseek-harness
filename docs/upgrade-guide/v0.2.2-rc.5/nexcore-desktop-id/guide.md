---
kind: upgrade-guide
description: "The Desktop app identifier becomes `com.nexcorecode.harness` and the Computer Use helper's becomes `com.nexcorecode.harness.computer-use`, so macOS and Windows treat both as new apps."
---

# `com.nexcorecode.harness` replaces the Desktop app identifiers

English | [中文](guide.zh.md)

## Change

The identifiers that macOS and Windows use to recognize the Desktop app and its Computer Use helper have new names:

| Before | After |
|---|---|
| release app identifier `com.deepseek.dsh` in the packaging examples | `com.nexcorecode.harness` |
| local and unsigned build identifier `com.deepseek.harness` | `com.nexcorecode.harness` |
| development build identifier `com.deepseek.harness.dev.<hash>` | `com.nexcorecode.harness.dev.<hash>` |
| Computer Use helper `com.deepseek.harness.computer-use` | `com.nexcorecode.harness.computer-use` |
| Computer Use development helper `com.deepseek.harness.computer-use.dev` | `com.nexcorecode.harness.computer-use.dev` |

The release build takes its identifier from `DSH_DESKTOP_APP_ID`, which your own `.env.macos`, `.env.windows` or packaging preset sets. Only the examples in the repository change, so a build that sets the old value keeps it until you change that setting.

An app with a new identifier is a new app to the operating system:

- On macOS, Accessibility and Screen Recording permissions for the Computer Use helper, notification permission, and preferences stored under the old identifier do not carry over.
- On Windows, the installer registers a new app, and the app that the old identifier installed stays in the list of installed apps.
- An installed app with the old identifier does not update to a build with the new identifier, so install the new build by hand.

Sessions, sign-ins and settings in the Harness home are not affected, because the Harness home does not depend on the app identifier.

## Migration

1. In your `.env.macos`, `.env.windows` and packaging presets, set `DSH_DESKTOP_APP_ID=com.nexcorecode.harness`.
2. Uninstall the app with the old identifier, as [Uninstall NexCoreCode Desktop](../../../user/guide/desktop-uninstall-cleanup.md) describes. Skip its data cleanup step if you want to keep your sessions.
3. Install a build with the new identifier.
4. On macOS, grant Accessibility and Screen Recording to the Computer Use helper, `DSH Computer Use`, again when the app asks, then remove the old entry from **System Settings → Privacy & Security** if it is still listed.
5. Confirm that this command prints nothing from your packaging settings:

   ```sh
   grep -rn "com\.deepseek" <your .env files and presets>
   ```

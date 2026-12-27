# Proposed documentation change for issue #1632

**Status** Local proposal for the existing issue. The edits below are proposed and have not been applied upstream. The published pages are the review baseline. Their editable source paths and exact Markdown were unavailable, so the proposal identifies page locations and exact replacement copy without a source diff.

The two onboarding pages take readers to a developer-built ZIP. The Without code opening names WordPress as an option, with the developer dependency appearing in its WordPress steps. The WordPress quickstart gives the build commands but currently offers no direct ZIP link in the reviewed installation section. The repository README describes ZIP assets for releases after 0.1.27. This review could not independently confirm a currently downloadable tagged asset. Issue #1632 asks for a notice near the top of the quickstart and a download link when a release ships the asset. It links #825, which covers the same ZIP discovery problem on Without code. [Without code](https://tensorpass.app/docs/without-code#wordpress) · [WordPress quickstart](https://tensorpass.app/docs/quickstart/wordpress#install-the-plugin) · [Repository WordPress section](https://github.com/tensorpass/aiconnect#wordpress-and-shopify) · [#1632](https://github.com/tensorpass/aiconnect/issues/1632) · [#825](https://github.com/tensorpass/aiconnect/issues/825)

## Proposed copy while the build is the documented route

**Without code introduction.** After the sentence describing the integration options, add this line.

> For WordPress, a developer builds the plugin ZIP first. Once you have it, you can upload it and add the chat from the WordPress editor.

**Without code, WordPress step 1.** Replace the opening instruction to get the file.

> Ask a developer to build `aiconnect.zip` from the AI Connect repository using Node.js 26 or later, npm, bash and zip. The [WordPress build instructions](https://tensorpass.app/docs/quickstart/wordpress#install-the-plugin) show the commands and where the ZIP is saved.

**WordPress quickstart.** Place this notice below the introduction, before **Install the plugin**.

> **Before you start.** To install AI Connect, you need an uploadable `aiconnect.zip`. This guide currently provides a developer build. If you need the ZIP, ask a developer with Node.js 26 or later, npm, bash and zip to follow the build steps below. You’ll also need WordPress 6.5 or later, PHP 8.1, and permission to upload plugins.

Keep the build commands under **Build the ZIP from source** and the dashboard steps under **Upload and activate the plugin**. This lets owners who already have a ZIP jump straight to the upload. The documented commands and packaging output path stay the same. [WordPress build steps](https://tensorpass.app/docs/quickstart/wordpress#install-the-plugin)

## Proposed change when a release ships the ZIP

Once a maintainer confirms an official tagged release includes an installable `aiconnect.zip`, link that specific asset as **Download aiconnect.zip** from both onboarding pages and put it above the source build on the quickstart. Keep the source build and its tool requirements available for developers. [Existing issue #1632](https://github.com/tensorpass/aiconnect/issues/1632)

## Acceptance checks

- On both pages, a site owner without a ZIP can identify who builds it and which tools the developer needs before starting the upload steps.
- A site owner with a ZIP can find the WordPress upload and activation steps. A developer can find the build commands and the output path `integrations/wordpress/dist/aiconnect.zip`.
- Once a release asset is linked, verify that each page points to the same official tagged ZIP and that it uploads and activates in a supported staging WordPress installation. Until then, the copy directs readers to the source build.

Use the [First-run clinic run sheet](first-run-clinic.html#runbook) to check whether owners find the handoff and understand the build link before asking them to install anything.

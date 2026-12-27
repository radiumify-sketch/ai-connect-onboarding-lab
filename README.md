# AI Connect Onboarding Lab

A site-owner evaluation for a TensorPass Content & Community Lead application. Open the files locally or on a static site. Compare HTML, WordPress and SDK routes, check visitor access, and load TensorPass’s real chat component. The static lab has no build step, backend, MCP endpoint or dependencies to install.

- [Review the lab](index.html) for the three integration routes and the live component.
- [Before Upload · First-run clinic](first-run-clinic.html) is a WordPress onboarding case study, a proposed community pilot and a local feedback card. The form uses controlled choices and makes no submissions.
- [Read the proposed copy for #1632](WORDPRESS-DOCS-PROPOSAL-1632.md) and its acceptance checks. The site-docs source could not be verified, so this is a page-level change proposal.

## Open the lab

**Quick review.** Open `index.html` in a browser. Keep `styles.css` and `lab.js` beside it. The guide works offline and JavaScript adds the disclosure shortcuts, copy buttons and on-demand SDK loading. Clipboard availability varies by browser and origin. The code remains selectable.

**Supported-origin review.** For wallet, public site key or web sign-in work, serve the folder over loopback using an existing Python 3 installation. Open a terminal in this lab folder and run the following command.

```sh
python3 -m http.server 8317 --bind 127.0.0.1
```

Open [http://127.0.0.1:8317/](http://127.0.0.1:8317/). Use Ctrl+C to stop the server. The direct `file://` preview can display the SDK, as observed in the earlier Safari check on the original release. TensorPass documents localhost and 127.0.0.1 for site keys. Use HTTP loopback for a predictable origin, clipboard checks, wallet permissions and same-origin sign-in returns. The browser may handle extension injection, storage and sign-in differently on a file URL. [Site-key quickstart](https://tensorpass.app/docs/quickstart/site-key) · [Web accounts](https://tensorpass.app/docs/providers/web-accounts#the-return-page)

## Real component

Select **Load AI Connect** to request `@tensorpass/aiconnect-elements@0.1.27` from jsDelivr. The docs use the moving `@0.1` range and identify release 0.1.27. This lab uses its exact version in both the live loader and the HTML snippet. The lab reveals the real `<aiconnect-chat variant="inline">` after registration. Its status describes SDK loading. [Web Components reference](https://tensorpass.app/docs/modules/web-components#load-the-script)

The lab ships without a site key or connected account. Keyless visitors without AI Wallet can use the documented install or OpenRouter choices. An answer requires a supported wallet/app with a connected AI account or an available web account flow. Network access is also required. Direct loading of the widget sends no question. [Without code](https://tensorpass.app/docs/without-code#what-your-visitors-need) · [Visitor help](https://tensorpass.app/help)

For a separately authorized keyed test, put your **existing, public** `tpk_` value in the `site-key` attribute on `#live-chat` in `index.html`, then start a fresh loopback session. Use the site key only. Keep provider credentials out of this project. The public key enables the documented free-answer and TensorPass web sign-in paths. Explore needs a domain declaration. [Site-key quickstart](https://tensorpass.app/docs/quickstart/site-key)

## Test checklist

1. Open the guide at desktop and narrow widths. Tab to **Skip to content**, follow each route card, and toggle each disclosure with the keyboard. Check focus and code wrapping.
2. Select **Copy HTML** on localhost if supported and compare the clipboard with the displayed snippet. Confirm the default snippet is keyless and the written instructions identify where a public key goes.
3. On an internet-connected browser, select **Load AI Connect**. Check for the exact jsDelivr URL in Network and confirm the component renders. With the CDN blocked, test the error message and **Retry SDK load**. With a slow request, verify that the status changes after 12 seconds and that a later successful load still reveals the component. Use the default keyless markup to inspect the connection choices.
4. For a separate authorized answer test, use a supported route over localhost and ask a general question with no sensitive content. Record the access route and whether a streamed response arrived. This lab has no MCP content tools. Test WordPress or grounded answers on a suitable staging setup.
5. Open [Before Upload](first-run-clinic.html), complete the feedback card with test choices, and check that the output preserves the selected values. Change a choice to clear the old card. Try copying and manually selecting the text. This is an interface check. A community pilot needs its own participant sessions.

With an existing Node.js installation, run the syntax and behavior checks from the lab folder.

```sh
node --check lab.js
node --check clinic.js
node --test test-lab.mjs test-clinic.mjs
```

The tests run controlled DOM and clipboard events without network access. See the [test report](TEST-REPORT.md) for the distinction between the candidate tests and the earlier browser checks. The two HTML pages include the findings and verification notes for reviewers. This repository also includes the full reports below.

The [editorial audit](EDITORIAL-AUDIT.md) records the evidence and changes. Core sources are [TensorPass Without code](https://tensorpass.app/docs/without-code) and the [AI Connect repository](https://github.com/tensorpass/aiconnect).

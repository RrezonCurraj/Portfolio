# Ask Rrezon

Run `npm run dev` and open `http://localhost:3000/#ask-rrezon`. Opening the panel costs no inference. The starter questions, saved English answers, templates and contact links work without credentials.

## Live answers

Use a dedicated [Workers Free account](https://developers.cloudflare.com/workers-ai/platform/pricing/). The daily allocation is shared across the account. The Free plan stops inference at the limit. A paid account can incur charges. The server flag below records a manual check and cannot detect a later plan upgrade.

1. Verify that the account is on Workers Free and that [GLM 4.7 Flash](https://developers.cloudflare.com/workers-ai/models/glm-4.7-flash/) for chat and [Llama 3.3 70B](https://developers.cloudflare.com/workers-ai/models/llama-3.3-70b-instruct-fp8-fast/) for drafting are eligible. Leave paid billing disabled.
2. Create an [account-scoped Workers AI API token](https://developers.cloudflare.com/workers-ai/get-started/rest-api/). Add these server-only settings in the hosting environment, or in the ignored `.env.local` for development.

```dotenv
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_API_TOKEN=
CLOUDFLARE_WORKERS_FREE_CONFIRMED=true
```

3. Restart the local server or redeploy the configured environment. Removing the confirmation flag and restarting disables live requests. No other provider is called. Burst limits are per server instance, so use platform rate limiting for additional abuse protection.
4. Try an original question in Albanian, open the Hireon link and follow up in German. Check the draft, edit it, and continue to the form without sending. Verify that refreshing clears the chat. Check the public link in the PDF after deployment.

The browser holds the conversation in memory. Live answers use the recent chat and public portfolio facts. Draft requests send recent visitor questions and the latest reply to Cloudflare. Both use a single request per action. The application excludes contact fields from those requests. The existing contact route only receives the reviewed form fields after the visitor chooses Send.

## Maintaining the CV

Edit `cvData` in `src/data/portfolio.ts`. Use Python with ReportLab, Node 22.6 or newer and the four Liberation Sans font files (Regular, Bold, Italic and BoldItalic). If the fonts are outside the standard folders, set `CV_FONT_DIR` to their directory. Run `python3 scripts/build_cv.py`. Inspect the one-page PDF in `public/` and its links. Keep the assistant marked as in development until verified on the public site.

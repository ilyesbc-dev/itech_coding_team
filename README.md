# itech Club | Coding Team Registration

Registration form for the Coding Team. A static website (no build step) that saves
each submission as a row in a Google Sheet through a small Apps Script backend.

## Structure

```
.
├── index.html              Page markup (three-step form + live member card)
├── assets/
│   ├── css/styles.css      Design tokens and styles
│   ├── js/config.js        Deployment settings (Apps Script URL)
│   ├── js/app.js           Steps, validation, member card, submission
│   └── img/logo.png        Club logo (light version for the dark theme)
├── backend/Code.gs         Google Apps Script receiving the submissions
└── vercel.json             Security and cache headers
```

## Setup

1. **Sheet.** Create a Google Sheet. Open **Extensions → Apps Script**, paste
   `backend/Code.gs`, and save.
2. **Deploy the script.** **Deploy → New deployment → Web app**, with
   *Execute as* **Me** and *Who has access* **Anyone**. Accept the permissions and
   copy the web app URL.
3. **Connect the form.** Put that URL in `assets/js/config.js` as `ENDPOINT`.
4. **Publish.** Push the folder to GitHub and import the repo in Vercel
   (**Add New → Project → Deploy**, no build settings), or run `npx vercel --prod`
   from this folder.
5. **Test.** Submit one registration on the live link and confirm a row appears in
   the Sheet.

After editing `Code.gs`, redeploy with **Deploy → Manage deployments → New version**.

## Brand

| Token | Value |
|---|---|
| Primary purple | `#6A4FE3` |
| Dark purple | `#25005E` |
| Light gray | `#F1F1F1` |
| Dark navy | `#0A1121` |

Colors are CSS variables (`--brand`, `--brand-deep`, `--text`, `--bg`) at the top of `assets/css/styles.css`.

## Notes

- The form posts in `no-cors` mode, so the browser cannot read Apps Script's reply.
  Always check the Sheet after deploying.
- Only Full Name and Email are required.

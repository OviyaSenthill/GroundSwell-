# Sending form requests to a Google Sheet

Do this signed in to the shared Groundswell Google account, so the sheet can be handed to the next class.

1. Create a Google Sheet, for example "Groundswell requests".
2. In the sheet, open **Extensions > Apps Script**. Replace what is there with `google-sheet.gs` and save.
3. Open **Project Settings > Script properties** and add `PARTNER_EMAILS`: the addresses that should get partner
   requests, separated by commas. Keep addresses here, not in this public repository.
4. Back in the editor, choose the `setup` function and press **Run**. Approve access. Two tabs appear, "Invitations" and
   "Partners", and a test email arrives.
5. Choose **Deploy > New deployment > Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**.
6. Copy the web app address (it ends in `/exec`) into `FORM_URL` near the end of `public/site.js`.

"Anyone" lets the website send requests in. It does not let anyone read the sheet: only people it is shared with can.

After changing the script, use **Deploy > Manage deployments > Edit > New version**, so the address stays the same.

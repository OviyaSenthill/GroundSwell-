/**
 * Saves Groundswell requests to the Google Sheet this script belongs to, and
 * emails partner requests to the team. Setup steps: forms/README.md.
 *
 * Script property (Project Settings > Script properties), never in this file:
 *   PARTNER_EMAILS   comma-separated addresses that receive partner requests
 */
const HEADERS = ["Received", "Type", "Email", "Working on / who to meet", "Status"];
const TABS = { invitation: "Invitations", partner: "Partners" };

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const p = (e && e.parameter) || {};
    const email = String(p.email || "").trim().toLowerCase();
    const about = p.about === "partner" ? "partner" : "invitation";
    const work = String(p.work || "").trim().slice(0, 2000);
    if (email.length > 254 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) return reply(false);

    lock.waitLock(20000);
    const sheet = tab(TABS[about]);
    const row = findRow(sheet, email);
    if (!row) sheet.appendRow([new Date(), about, plain(email), plain(work), "New"]);
    else if (work) sheet.getRange(row, 4).setValue(plain(work));
    SpreadsheetApp.flush();
    lock.releaseLock();

    // A mail problem must never lose a request that is already saved.
    if (about === "partner" && (!row || work)) {
      try { notify(email, work); } catch (err) { console.error(err); }
    }
    return reply(true);
  } catch (err) {
    console.error(err);
    return reply(false);
  }
}

function notify(email, work) {
  const to = PropertiesService.getScriptProperties().getProperty("PARTNER_EMAILS");
  if (!to || MailApp.getRemainingDailyQuota() < 1) return;
  MailApp.sendEmail({
    to: to,
    replyTo: email,
    subject: "Groundswell partner request: " + email,
    body: email + " would like to partner with Groundswell.\n\n" +
      (work ? "They wrote:\n" + work + "\n\n" : "") +
      "Reply to this email to answer them.\n" + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
  });
}

function tab(name) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(name);
  if (!sheet) {
    sheet = book.insertSheet(name);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function findRow(sheet, email) {
  const last = sheet.getLastRow();
  if (last < 2) return 0;
  const emails = sheet.getRange(2, 3, last - 1, 1).getValues();
  const i = emails.findIndex((r) => String(r[0]).replace(/^'/, "").toLowerCase() === email);
  return i < 0 ? 0 : i + 2;
}

/** Stops a submitted value from running as a spreadsheet formula. */
function plain(value) {
  return /^[=+\-@\t\r]/.test(value) ? "'" + value : value;
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}

/** Run once from the editor: approves access, makes both tabs and sends a test email. */
function setup() {
  Object.keys(TABS).forEach((k) => tab(TABS[k]));
  notify("test@example.com", "This is a test from the setup step.");
}

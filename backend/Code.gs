/**
 * Coding Team Registration: Google Apps Script backend.
 * Receives the form's JSON and appends one row per registration to the active Sheet.
 * Deploy as a Web app (Execute as: Me, Access: Anyone).
 */
const HEADERS = [
  'Timestamp', 'Full Name', 'Email', 'GitHub', 'Portfolio / LinkedIn',
  'Languages', 'Frameworks', 'Level', 'Fields', 'Preferred Role',
  'Project Types', 'Project Idea', 'Hackathons'
];

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const sheet = SpreadsheetApp.getActiveSheet();

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }

  sheet.appendRow([
    new Date(), d.fullName, d.email, d.github, d.portfolio,
    d.languages, d.frameworks, d.level, d.fields, d.role,
    d.projects, d.idea, d.hackathons
  ]);

  return ContentService.createTextOutput('ok');
}

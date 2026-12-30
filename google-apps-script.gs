// Paste this inside Google Sheets -> Extensions -> Apps Script
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Timestamp', 'Booking ID', 'Name', 'Phone',
      'Vehicle', 'Service', 'Mode', 'Date', 'Address', 'GPS Link', 'Notes'
    ]);
  }

  sheet.appendRow([
    new Date(),
    data.id || '',
    data.name || '',
    data.phone || '',
    data.vehicle || '',
    data.service || '',
    data.mode || '',
    data.date || '',
    data.address || '',
    data.gps || '',
    data.notes || ''
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok' }))
    .setMimeType(ContentService.MimeType.JSON);
}

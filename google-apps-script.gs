// Paste this inside Google Sheets -> Extensions -> Apps Script
function doGet() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) {
    return ContentService
      .createTextOutput(JSON.stringify({ bookings: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var bookings = [];
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    bookings.push({
      timestamp: r[0],
      id: r[1],
      name: r[2],
      phone: r[3],
      vehicle: r[4],
      service: r[5],
      mode: r[6],
      date: r[7],
      address: r[8],
      gps: r[9],
      notes: r[10],
      status: r[11] || 'Pending'
    });
  }

  return ContentService
    .createTextOutput(JSON.stringify({ bookings: bookings.reverse() }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);

  // Update status of an existing booking
  if (data.action === 'updateStatus' && data.id) {
    var rows = sheet.getDataRange().getValues();
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][1]) === String(data.id)) {
        sheet.getRange(i + 1, 12).setValue(data.status);
        return ContentService
          .createTextOutput(JSON.stringify({ status: 'updated' }))
          .setMimeType(ContentService.MimeType.JSON);
      }
    }
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'not_found' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  // Add header row if sheet is empty
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Timestamp', 'Booking ID', 'Name', 'Phone',
      'Vehicle', 'Service', 'Mode', 'Date', 'Address', 'GPS Link', 'Notes', 'Status'
    ]);
  }

  // Append new booking with default Pending status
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
    data.notes || '',
    'Pending'
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok' }))
    .setMimeType(ContentService.MimeType.JSON);
}

// Paste this inside your NEW Gallery Google Sheet -> Extensions -> Apps Script
function doGet() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) {
    return ContentService
      .createTextOutput(JSON.stringify({ photos: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  var photos = [];
  for (var i = 1; i < rows.length; i++) {
    photos.push({
      url: rows[i][1],
      title: rows[i][2],
      badge: rows[i][3]
    });
  }
  return ContentService
    .createTextOutput(JSON.stringify({ photos: photos.reverse() }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);

  if (data.action === 'deletePhoto' && data.url) {
    var rows = sheet.getDataRange().getValues();
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][1]) === String(data.url)) {
        sheet.deleteRow(i + 1);
        var match = String(data.url).match(/[?&]id=([^&]+)/);
        if (match) {
          try { DriveApp.getFileById(match[1]).setTrashed(true); } catch (err) {}
        }
        return ContentService
          .createTextOutput(JSON.stringify({ status: 'deleted' }))
          .setMimeType(ContentService.MimeType.JSON);
      }
    }
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'not_found' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var folderName = 'Maa Chhinmastike Gallery';
  var folders = DriveApp.getFoldersByName(folderName);
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);

  var base64 = data.image.split(',')[1];
  var blob = Utilities.newBlob(Utilities.base64Decode(base64), data.mimeType || 'image/jpeg', data.fileName || 'photo.jpg');
  var file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  var imageUrl = 'https://drive.google.com/uc?export=view&id=' + file.getId();

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Timestamp', 'Image URL', 'Title', 'Badge']);
  }
  sheet.appendRow([new Date(), imageUrl, data.title || 'Garage Work', data.badge || 'Garage']);

  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', url: imageUrl }))
    .setMimeType(ContentService.MimeType.JSON);
}

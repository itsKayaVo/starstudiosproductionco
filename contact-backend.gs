

var STUDIO_EMAIL = "contact@starstudiosproductionco.com";
var SHEET_ID = "184FPmudC_RA_5NtsMMzkKSMgW6Hdgo5GdhwE6uRpFWI";
var SHEET_NAME = "Messages";
var COLUMNS = ["Date", "Name", "Email", "Subject", "Message", "Sent from page"];
var COOLDOWN_SECONDS = 30;
var MAX_NAME = 200;
var MAX_SUBJECT = 200;
var MAX_MESSAGE = 5000;

function setupSheet() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  var headers = sheet.getRange(1, 1, 1, COLUMNS.length).getValues()[0];
  COLUMNS.forEach(function (header, i) {
    if (headers[i] !== header) {
      sheet.getRange(1, i + 1).setValue(header);
    }
  });
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, COLUMNS.length)
    .setFontWeight("bold")
    .setBackground("#32205c")
    .setFontColor("#ffffff");
  sheet.setColumnWidth(1, 170);
  sheet.setColumnWidth(2, 180);
  sheet.setColumnWidth(3, 230);
  sheet.setColumnWidth(4, 220);
  sheet.setColumnWidth(5, 420);
  sheet.setColumnWidth(6, 180);
  sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 1), COLUMNS.length).setWrap(true);
  sheet.getRange(2, 1, Math.max(sheet.getMaxRows() - 1, 1), 1).setNumberFormat("mmm d, yyyy h:mm am/pm");
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Contact form")
    .addItem("Set up Messages sheet", "setupSheet")
    .addToUi();
}

function doGet() {
  return json_({ ok: true, service: "Star Studios contact form" });
}

function doPost(e) {
  try {
    var data = JSON.parse((e && e.postData && e.postData.contents) || "{}");

    if (data.botcheck) {
      return json_({ ok: true });
    }

    var name = clean_(data.name, MAX_NAME);
    var email = clean_(data.email, 254).toLowerCase();
    var subject = clean_(data.subject, MAX_SUBJECT) || "Website message";
    var message = clean_(data.message, MAX_MESSAGE);
    var source = clean_(data.source, 200);

    if (!name) throw new Error("Please enter your name.");
    if (!isValidEmail_(email)) throw new Error("Please enter a valid email address.");
    if (!message) throw new Error("Please enter a message.");

    var cache = CacheService.getScriptCache();
    var key = "contact:" + Utilities.base64EncodeWebSafe(email);
    if (cache.get(key)) {
      throw new Error("Please wait a moment before sending another message.");
    }

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      saveRow_(name, email, subject, message, source);
    } finally {
      lock.releaseLock();
    }

    sendStudioEmail_(name, email, subject, message, source);
    cache.put(key, "1", COOLDOWN_SECONDS);

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function clean_(value, max) {
  return String(value == null ? "" : value).trim().slice(0, max);
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getSheet_() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
}

function saveRow_(name, email, subject, message, source) {
  var sheet = getSheet_();
  if (sheet.getLastRow() === 0) {
    setupSheet();
  }
  sheet.appendRow([new Date(), name, email, subject, message, source]);
}

function escapeHtml_(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sendStudioEmail_(name, email, subject, message, source) {
  var plain =
    "New website message\n\n" +
    subject + "\n\n" +
    message + "\n\n" +
    "From: " + name + " <" + email + ">\n" +
    "Page: " + (source || "starstudiosproductionco.com") + "\n";

  MailApp.sendEmail({
    to: STUDIO_EMAIL,
    replyTo: email,
    name: "Star Studios Website",
    subject: "Website message: " + subject,
    body: plain
  });
}

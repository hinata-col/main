/**
 * 讓試算表原本的「Hinata 工具 → iTunes 配對」每天自動跑一次。
 * 安裝：在 Apps Script 新增一個檔案貼上這段 → 上方函式選單選 installDaily → 按「執行」（第一次要授權）。
 * 不要再定義 onOpen，會跟原本的「Hinata 工具」選單衝突。
 */
function installDaily() {
  removeDaily();
  ScriptApp.newTrigger('runItunes').timeBased().everyDays(1).atHour(5).create();
}
function removeDaily() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'runItunes'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
}

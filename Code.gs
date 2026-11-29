const SHEET_NAMES = {
  Learners:'學習者資料', Sessions:'學習總紀錄', Thinking:'先備思考',
  AI:'AI提問歷程', Revision:'比較與修正', Tests:'測驗紀錄',
  Answers:'測驗作答明細', Motivation:'學習動機', Hands:'實體操作紀錄', Errors:'系統異常紀錄'
};
const HEADERS = {
  '學習者資料':['匿名識別碼','建立日期','使用狀態'],
  '學習總紀錄':['紀錄ID','匿名識別碼','日期','學習主題','學習模式','目標','開始時間','結束時間','學習秒數','完成狀態','遊戲得分'],
  '先備思考':['紀錄ID','原始答案','原始理由','信心分數','學習疑問'],
  'AI提問歷程':['紀錄ID','時間','事件類型','問題或提示內容','提示層級'],
  '比較與修正':['紀錄ID','相同處','不同處','修正答案','修正理由','未解決問題'],
  '測驗紀錄':['紀錄ID','測驗類型','測驗日期','題數','答對題數','答錯題數','答對率'],
  '測驗作答明細':['紀錄ID','題目ID','作答答案','是否答對'],
  '學習動機':['紀錄ID','興趣','價值感','信心','專注','持續意願','最有趣','最困難','學會內容','下次計畫'],
  '實體操作紀錄':['紀錄ID','活動名稱','目的','材料','步驟','預測','觀察結果','前後差異','心得'],
  '系統異常紀錄':['紀錄ID','發生時間','錯誤類型','錯誤說明','處理狀態']
};
function doGet(e) {
  const action=(e.parameter.action||'health');
  if(action==='health') return json_({ok:true,service:'Earth Mystery Learning API',time:new Date().toISOString()});
  return json_({ok:false,error:'Unsupported GET action'});
}
function doPost(e) {
  const lock=LockService.getScriptLock();
  try {
    const body=JSON.parse(e.postData.contents||'{}');
    if(body.action!=='saveRecord'||!body.record) throw new Error('缺少 action 或 record');
    const r=body.record;
    if(!/^[A-Za-z0-9_-]{2,40}$/.test(String(r.learnerId||''))) throw new Error('匿名識別碼格式不正確');
    if(!/^[0-9a-f-]{20,}$/i.test(String(r.id||''))) throw new Error('紀錄 ID 不正確');
    if(JSON.stringify(r).length>45000) throw new Error('單筆資料過大');
    lock.waitLock(15000);
    const ss=getDb_(); ensureSheets_(ss);
    appendOnce_(ss.getSheetByName('學習總紀錄'),r.id,[
      r.id,r.learnerId,r.date,r.topic,r.modeName,r.goal,r.startedAt,r.finishedAt||'',r.durationSeconds||'',r.status||'進行中',r.gameScore||0
    ]);
    appendOnce_(ss.getSheetByName('學習者資料'),r.learnerId,[r.learnerId,new Date().toISOString(),'使用中']);
    if(r.preThinking) appendOnce_(ss.getSheetByName('先備思考'),r.id,[r.id,r.preThinking.original,r.preThinking.reason,r.preThinking.confidence,r.preThinking.question]);
    (r.events||[]).forEach((v,i)=>appendOnce_(ss.getSheetByName('AI提問歷程'),r.id+':'+i,[r.id,v.at||'',v.type||'',v.text||v.questionId||'',v.level||'']));
    if(r.comparison) appendOnce_(ss.getSheetByName('比較與修正'),r.id,[r.id,r.comparison.same,r.comparison.different,r.comparison.revised,r.comparison.reason,r.comparison.unresolved]);
    ['pre','post'].forEach(k=>{if(r[k]&&r[k].count)appendOnce_(ss.getSheetByName('測驗紀錄'),r.id+':'+k,[r.id,k,r[k].at,r[k].count,r[k].correct,r[k].count-r[k].correct,r[k].percent]);});
    if(r.motivation&&Object.keys(r.motivation).length) appendOnce_(ss.getSheetByName('學習動機'),r.id,[r.id,r.motivation.interest,r.motivation.value,r.motivation.confidence,r.motivation.focus,r.motivation.persistence,r.reflection?.fun,r.reflection?.hard,r.reflection?.learned,r.reflection?.nextIdea]);
    if(r.activity&&r.mode==='hands') appendOnce_(ss.getSheetByName('實體操作紀錄'),r.id,[r.id,r.activity.activityName,r.activity.purpose,r.activity.materials,r.activity.steps,r.activity.prediction,r.activity.observation,r.activity.difference,r.activity.reflection]);
    return json_({ok:true,id:r.id,savedAt:new Date().toISOString()});
  } catch(err) {
    try { const ss=getDb_();ensureSheets_(ss);ss.getSheetByName('系統異常紀錄').appendRow(['',new Date().toISOString(),'SAVE_ERROR',String(err),'未處理']); } catch(ignore){}
    return json_({ok:false,error:String(err)});
  } finally { try{lock.releaseLock();}catch(ignore){} }
}
function getDb_(){
  const id=PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if(!id) throw new Error('請先在 Script Properties 設定 SPREADSHEET_ID');
  return SpreadsheetApp.openById(id);
}
function ensureSheets_(ss){
  Object.keys(HEADERS).forEach(name=>{
    let sh=ss.getSheetByName(name);if(!sh)sh=ss.insertSheet(name);
    if(sh.getLastRow()===0){sh.appendRow(HEADERS[name]);sh.setFrozenRows(1);}
  });
}
function appendOnce_(sh,key,row){
  const last=sh.getLastRow();
  if(last>1){const found=sh.getRange(2,1,last-1,1).createTextFinder(String(key)).matchEntireCell(true).findNext();if(found)return;}
  sh.appendRow(row.map(v=>v==null?'':String(v)));
}
function json_(obj){return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);}
function setupDatabase(){
  const id=PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if(!id) throw new Error('先設定 Script Properties 的 SPREADSHEET_ID');
  ensureSheets_(SpreadsheetApp.openById(id));
}
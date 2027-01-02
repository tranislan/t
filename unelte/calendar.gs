/* Matchday → Google Calendar. Rulează în contul tău Google (script.google.com), ca aplicație web.
   Scrie numai în calendarul „Matchday” și atinge numai evenimentele create de el (cele cu „Matchday Iceland, ref.”). */
const NUME = 'Matchday', REF = 'Matchday Iceland, ref. ';
const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
function doGet() { return out({ ok: true }); }
function doPost(e) {
  const l = LockService.getScriptLock();
  try { l.waitLock(20000); return out(scrie(JSON.parse(e.postData.contents).m)); }
  catch (x) { return out({ ok: false, err: String(x && x.message || x) }); }
  finally { l.releaseLock(); }
}
function calendar() {
  const p = PropertiesService.getScriptProperties(), id = p.getProperty('cal');
  let c = id && CalendarApp.getCalendarById(id);
  if (!c) { c = CalendarApp.getOwnedCalendarsByName(NUME)[0] || CalendarApp.createCalendar(NUME, { timeZone: 'Atlantic/Reykjavik' }); p.setProperty('cal', c.getId()); }
  return c;
}
function scrie(m) {
  if (!Array.isArray(m) || m.length > 200) throw new Error('Listă nevalidă');
  const c = calendar(), acum = Date.now(), o = { ok: true, creat: 0, modificat: 0, scos: 0, neschimbat: 0, avert: '' }, are = {}, rest = [];
  c.getEvents(new Date(acum - 864e5), new Date(acum + 500 * 864e5)).forEach(x => {
    const r = ((x.getDescription() || '').split(REF)[1] || '').match(/^[\w-]+/); if (!r) return;
    if (are[r[0]]) rest.push(x); else are[r[0]] = x;
  });
  m.forEach(q => {
    if (!/^[\w-]+$/.test(q.id) || !(q.e > q.s)) return;
    const s = new Date(q.s), f = new Date(q.e), note = (q.note ? q.note + '\n' : '') + REF + q.id, x = are[q.id]; delete are[q.id];
    if (!x) { const n = c.createEvent(q.t, s, f, { location: q.loc || '', description: note }); n.removeAllReminders(); n.addPopupReminder(1440); n.addPopupReminder(180); o.creat++; return; }
    let d = 0;
    if (x.getTitle() !== q.t) { x.setTitle(q.t); d = 1; }
    if (+x.getStartTime() !== q.s || +x.getEndTime() !== q.e) { x.setTime(s, f); d = 1; }
    if ((x.getLocation() || '') !== (q.loc || '')) { x.setLocation(q.loc || ''); d = 1; }
    if (x.getDescription() !== note) { x.setDescription(note); d = 1; }
    o[d ? 'modificat' : 'neschimbat']++;
  });
  Object.keys(are).forEach(k => { if (+are[k].getStartTime() > acum) rest.push(are[k]); });
  if (rest.length > 3) o.avert = rest.length + ' evenimente fără meci în aplicație; nu am șters nimic.';
  else rest.forEach(x => { x.deleteEvent(); o.scos++; });
  return o;
}

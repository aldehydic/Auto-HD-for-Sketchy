const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const code = fs.readFileSync('auto-hd-for-sketchy/content.js','utf8');
const popup = fs.readFileSync('auto-hd-for-sketchy/popup.js','utf8');
const flush = () => new Promise(resolve => setImmediate(resolve));
(async () => {
  let resolve, change, notify, selected = 'Auto';
  const clicks = [];
  const items = ['Auto','360p','556p','1080p'].map(label => ({
    getAttribute: key => String(key === 'aria-disabled' ? label === '1080p' : selected === label),
    classList: {contains: () => false},
    querySelector: () => ({textContent:label}),
    textContent: label + 'HD',
    click() { selected = label; clicks.push(label); }
  }));
  const events = {};
  let menu = {querySelectorAll:()=>items};
  let scans = 0;
  let watching = false;
  const document = {
    addEventListener(name, fn) { events[name] = fn; },
    querySelectorAll: selector => selector.includes('vjs-quality') ? (++scans, [menu]) : []
  };
  const storage = {
    local:{ get:()=>new Promise(r=>resolve=r) },
    onChanged:{addListener:fn=>change=fn}
  };
  vm.runInNewContext(code,{window:{},document,browser:{storage},queueMicrotask, MutationObserver:class {
    constructor(fn){notify=fn}
    observe(){watching=true}
    disconnect(){watching=false}
  }});
  const rebuildMenu = async () => {
    menu = {querySelectorAll:()=>items};
    notify([{target:{closest:()=>true},addedNodes:[{nodeType:3}]}]);
    await flush();
  };
  events.loadedmetadata({target:{localName:'video'}}); await flush();
  assert.equal(clicks.length,0);
  change({enabled:{newValue:false}},'local');
  resolve({enabled:true});
  await flush(); await rebuildMenu();
  assert.equal(clicks.length,0);
  change({enabled:{newValue:true}},'local');
  await rebuildMenu();
  assert.deepEqual(clicks,['556p']);
  assert.equal(watching,true);
  const before = scans;
  // Progress text and ordinary tab changes must not trigger a quality scan.
  for (let i=0;i<100;i++) {
    notify([{target:{closest:()=>null},addedNodes:[{nodeType:3}]}]);
    events.visibilitychange();
  }
  await flush();
  assert.equal(scans,before);
  selected = 'Auto';
  document.visibilityState = 'hidden'; await rebuildMenu();
  assert.equal(selected,'Auto');
  document.visibilityState = 'visible'; events.visibilitychange(); await flush();
  assert.deepEqual(clicks,['556p','556p']);
  for (const [label, expected] of [
    ['988 × 556','988 × 556'], ['720pHD','720pHD'], ['854x480','854x480'],
    ['739p60','739p60'], ['2160 kbps','360p'], ['Auto (1080p)','360p']
  ]) {
    items[2].querySelector = () => ({textContent:label});
    items[2].click = () => { selected = label; };
    selected = 'Auto';
    await rebuildMenu();
    assert.equal(selected, expected);
  }
  items[2].querySelector = () => ({textContent:'556p'});
  items[2].click = () => { selected = '556p'; };
  const manualItem = {getAttribute:()=>null, closest:()=>menu};
  const click = {type:'click',isTrusted:true,target:{closest:()=>manualItem}};
  events.click(click);
  selected = '360p';
  await rebuildMenu();
  assert.equal(selected,'360p');
  change({enabled:{newValue:false}},'local');
  assert.equal(watching,false);
  change({enabled:{newValue:true}},'local');
  await flush();
  assert.equal(selected,'556p');
  let save;
  const ui = { enabled:{addEventListener:(_,fn)=>save=fn}, hint:{}, error:{} };
  storage.local.get = async()=>({enabled:false});
  storage.local.set = async()=>{throw Error('storage unavailable')};
  vm.runInNewContext(popup,{document:{getElementById:id=>ui[id]},browser:{storage}});
  await flush();
  assert.equal(ui.enabled.checked,false);
  ui.enabled.checked=true; await save();
  assert.equal(ui.enabled.checked,false);
  assert.equal(ui.error.hidden,false);
  storage.local.set=async value=>assert.equal(value.enabled,true);
  ui.enabled.checked=true; await save();
  assert.equal(ui.error.hidden,true);
  assert.equal(ui.enabled.checked,true);
  console.log('Passed menu, disabled resolution, startup race, background tab, reset and popup storage tests');
})();

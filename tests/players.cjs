const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
(async () => {
  let storageChanged, selected = -1;
  const levels = [{height:360,enabled:true},{height:1080,enabled:false},{height:720,enabled:true}];
  const hls = {levels:[{height:360},{height:1080}],nextLevel:-1};
  const jw = {getQualityLevels:()=>[{label:'Auto'},{label:'720p'},{label:'1080p'}],getCurrentQuality:()=>selected,setCurrentQuality:i=>selected=i};
  const context = {
    window:{wrappedJSObject:{videojs:{getPlayers:()=>({one:{qualityLevels:()=>levels}})},hls,jwplayer:()=>jw}},
    document:{querySelectorAll:s=>s==='.jwplayer[id]'?[{id:'player'}]:[],addEventListener:()=>{}},
    browser:{storage:{local:{get:async()=>({enabled:true})},onChanged:{addListener:f=>storageChanged=f}}},
    queueMicrotask, MutationObserver: class { observe(){} disconnect(){} }
  };
  vm.runInNewContext(fs.readFileSync('auto-hd-for-sketchy/content.js','utf8'),context);
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(levels.map(x=>x.enabled),[false,true,false]);
  assert.equal(hls.nextLevel,1);
  assert.equal(selected,2);
  storageChanged({enabled:{newValue:false}},'local');
  hls.nextLevel=-1;await Promise.resolve();assert.equal(hls.nextLevel,-1);
  storageChanged({enabled:{newValue:true}},'local');await Promise.resolve();assert.equal(hls.nextLevel,1);
  console.log('Passed: highest resolution for Video.js, JW Player, HLS; disable and re-enable.');
})();

const toggle=document.getElementById('enabled');
browser.storage.local.get({enabled:true}).then(({enabled})=>{toggle.checked=enabled;});
toggle.addEventListener('change',()=>browser.storage.local.set({enabled:toggle.checked}));

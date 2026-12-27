// Browser-level checks. All network requests are intercepted; no user data or AI calls.
const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
  for(const [file,locale,width] of [["index.html","en",1280],["es/index.html","es",320],["calculator.html","en",375],["app/index.html","en",375],["code/index.html","en",375],["es/code/index.html","es",375]]){
   const page=await browser.newPage({viewport:{width,height:720},reducedMotion:'reduce'});
   try {
    await page.route('**/*',async route=>{
     const u=new URL(route.request().url());
     if(u.hostname!=='local.test')return route.abort();
     const filename=u.pathname.slice(1)||'index.html';
     if(!fs.existsSync(filename)||!fs.statSync(filename).isFile())return route.fulfill({status:404,body:''});
     return route.fulfill({status:200,contentType:filename.endsWith('.js')?'application/javascript':'text/html',body:fs.readFileSync(filename)});
    });
    await page.goto('https://local.test/'+file);
    await page.waitForSelector('.a11y-trigger',{state:'attached'});
    const skip=page.locator('.a11y-skip'); assert.equal(await skip.count(),1,file);
    const targetId=(await skip.getAttribute('href')).slice(1);
    await skip.focus(); await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement.id),targetId,'Skip link moves keyboard focus');
    const trigger=page.locator('.a11y-trigger:visible').first(); await trigger.click();
    const dlg=page.locator('#site-a11y-dialog'); assert.equal(await dlg.evaluate(e=>e.open),true);
    const heading=await dlg.locator('h2').textContent();
    assert.match(heading,locale==='es'?/Accesibilidad|Opciones de lectura/:/Accessibility|Reading options/);
    assert.ok(await dlg.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1}),'Dialog fits viewport');
    const opt=dlg.locator('input[type=checkbox]').first(); await opt.check();
    const key="ovel-a11y";
    assert.ok(await page.evaluate(k=>Object.values(JSON.parse(localStorage.getItem(k))).includes(true),key));
    await page.keyboard.press('Escape'); await dlg.waitFor({state:'hidden'});
    assert.equal(await trigger.evaluate(e=>document.activeElement===e),true,'Focus restored');
    await page.reload();
    assert.ok(await page.evaluate(()=>document.documentElement.classList.contains('a11y-big')||document.documentElement.classList.contains('a11y-dys')),'Saved preference reapplied');
    await page.locator('.a11y-trigger:visible').first().click();
    await dlg.locator('[data-reset]').click(); assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'{}');
    await dlg.getByRole('button',{name:locale==='es'?'Cerrar':'Close',exact:true}).click();
    await dlg.waitFor({state:'hidden'}); console.log('PASS',file,width,locale);
   } finally {await page.close();}
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

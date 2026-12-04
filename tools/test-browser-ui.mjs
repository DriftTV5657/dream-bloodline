import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
const browser=await chromium.launch({headless:true});
await mkdir('browser-review',{recursive:true});
try{
 for(const width of [320,390,768,1280]){
  const context=await browser.newContext({viewport:{width,height:844},acceptDownloads:true,locale:'ja-JP'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8000');
  await page.locator('#run:enabled').waitFor();
  const nav=name=>page.locator('.app-nav [data-page="'+name+'"]');
  const assertPage=async name=>{
   assert.equal(await page.locator('[data-screen]:visible').count(),1);
   assert(await page.locator('#'+name).isVisible());
   assert.equal(await nav(name).getAttribute('aria-current'),'page');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Page overflow at '+width+' / '+name);
  };
  await assertPage('breed');await page.screenshot({path:'browser-review/'+width+'-breed.png',fullPage:true});
  await page.locator('#sireQuery').fill('キタサンブラック');await page.locator('#damQuery').fill('アーモンドアイ');
  assert(await page.locator('#sire option').count());assert(await page.locator('#dam option').count());
  await page.locator('#name').fill('検証ドリーム');
  await page.locator('#raceSpeed').selectOption('0');await page.locator('#run').click();await page.locator('#result canvas').waitFor();
  await assertPage('result');
  assert(await page.locator('#result th').filter({hasText:'展開評価'}).count()===1);assert((await page.locator('#result').textContent()).includes('展開補正'));assert((await page.locator('#result').textContent()).includes('ゲート安定度'));assert.equal(await page.locator('#result th').filter({hasText:'当日の調子'}).count(),1);const training=page.locator('#result details').filter({has:page.getByText('調教・放牧・成長の記録',{exact:true})});await training.locator('summary').click();assert(await training.locator('table tr').count()>2);assert(await training.locator('table').isVisible());await training.locator('summary').click();
  await page.getByRole('button',{name:'PNG画像を保存'}).waitFor();await page.waitForFunction(()=>!document.querySelector('#result .share-actions button').disabled);
  const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'PNG画像を保存'}).click();const dl=await downloadPromise;
  await dl.saveAs('browser-review/'+width+'-card.png');const png=await readFile('browser-review/'+width+'-card.png');assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),1200);
  await page.screenshot({path:'browser-review/'+width+'-result.png',fullPage:true});
  await page.getByRole('button',{name:/^(種牡馬|繁殖牝馬)として登録$/}).click();
  await nav('stable').click();await assertPage('stable');assert.equal(await page.locator('.stable-row').count(),1);
  await page.screenshot({path:'browser-review/'+width+'-stable.png',fullPage:true});
  await page.getByRole('button',{name:'この馬を配合に使う'}).click();await assertPage('breed');
  assert(await page.evaluate(()=>['sire','dam'].some(id=>document.getElementById(id).value.startsWith('bred-'))));
  await nav('collection').click();await assertPage('collection');assert.equal(await page.locator('.achievement-tile').count(),27);assert(await page.locator('.achievement-tile[data-unlocked=true]').count()>=2);
  await page.screenshot({path:'browser-review/'+width+'-collection.png',fullPage:true});
  await nav('result').click();await assertPage('result');
  await nav('breed').click();await assertPage('breed');
  await page.reload();await page.locator('#run:enabled').waitFor();await nav('stable').click();await assertPage('stable');assert.equal(await page.locator('.stable-row').count(),1);
  await nav('breed').click();await page.locator('#startChoice').selectOption('central');await page.locator('#routeMode').selectOption('manual');await page.locator('#raceSpeed').selectOption('0');
 // Fix the simulation seed for repeatable browser testing, while leaving browser APIs unchanged otherwise.
 await page.evaluate(()=>{const original=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>a instanceof Uint32Array&&a.length===2?(a.set([123,456]),a):original(a);});
 await page.locator('#run').click();
 const dialog=page.locator('#routeDialog');await dialog.waitFor();
 assert(await dialog.locator('#routeReport table tr').count()>=2);assert((await dialog.locator('#routeReport').textContent()).includes('ゲート安定度'));
 assert(await dialog.locator('#routeChoice option').count()>=11);
 await dialog.locator('#routeChoice').selectOption('dirt-mile');
 assert((await dialog.locator('#routeTargets').textContent()).includes('フェブラリーステークス'));
 await page.screenshot({path:'browser-review/'+width+'-route.png',fullPage:true});
 await dialog.locator('#routeConfirm').click();await page.locator('#result canvas').waitFor();
 await assertPage('result');assert((await page.locator('#result').textContent()).includes('ダート・マイル'));
 await nav('breed').click();await page.locator('#startChoice').selectOption('local');await page.locator('#regionChoice').selectOption('south-kanto');await page.locator('#run').click();await dialog.waitFor();
 assert((await dialog.locator('#routeReport').textContent()).includes('所属：地方'));
 assert.equal(await dialog.locator('#routeChoice option[value=classic]').count(),0);assert.equal(await dialog.locator('#routeChoice option[value=world-dirt]').count(),1);assert.equal(await dialog.locator('#routeChoice option[value=south-kanto-classic]').count(),1);assert((await dialog.locator('#routeReport').textContent()).includes('南関東'));
 await dialog.locator('#routeChoice').selectOption('local-middle');await dialog.locator('#routeConfirm').click();
 await page.locator('#result canvas').waitFor();await assertPage('result');
 assert((await page.locator('#result').textContent()).includes('JpnI'));
 assert((await page.locator('#result').textContent()).includes('地方・中長距離'));assert((await page.locator('#result').textContent()).includes('競馬場'));
 assert.deepEqual(errors,[]);
  console.log(JSON.stringify({width,navigation:true,manualRoute:true,localRoute:true,regionSelection:true,paceDetails:true,conditionDetails:true,growthDetails:true,png:true,saveRestore:true,overflow:false,pageErrors:errors.length}));
  await context.close();
 }
}finally{await browser.close();}

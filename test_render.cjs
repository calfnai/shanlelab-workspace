// Execute the real generic page renderer with a minimal DOM (no dependencies).
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const data=JSON.parse(readFileSync('site/data.js','utf8').slice('window.WORKSPACE='.length,-1));
const campaignMembers=new Set(data.projects.flatMap(p=>p.campaign?.memberIds||[]));
const imageProject=data.projects.find(p=>!p.comparison&&!p.workbench&&!p.campaign&&!campaignMembers.has(p.id)&&p.items.length);
assert.ok(imageProject);
assert.ok(!data.projects.some(p=>p.id==='hangzhou-xinwuji-space'));
const elements=new Map();
const element=selector=>{
  if(!elements.has(selector))elements.set(selector,{innerHTML:'',classList:{add(){},remove(){},toggle(){}},showModal(){this.open=true;},close(){this.open=false;}});
  return elements.get(selector);
};
const context=vm.createContext({
  window:{WORKSPACE:data,addEventListener(){}},
  document:{querySelector:element,querySelectorAll:()=>[],addEventListener(){}},
  location:{hash:'#'+imageProject.id},
  history:{replaceState(){}},setTimeout,clearTimeout,encodeURI,encodeURIComponent
});
vm.runInContext(readFileSync('site/campaign.js','utf8'),context);
vm.runInContext(readFileSync('site/app.js','utf8'),context);
assert.ok(element('#content').innerHTML.includes(`<h1>${imageProject.title}</h1>`));
const currentImage=imageProject.items[0].file;
assert.ok(element('#content').innerHTML.includes(imageProject.items[0].thumb));
context.showImage(0);
assert.equal(element('#lightbox').open,true);
assert.equal(element('#full-image').src,currentImage);
let routes=0;
for(const p of data.projects){
  assert.doesNotThrow(()=>context.projectProgress(p),p.id);
  if(p.comparison||p.workbench)continue; // Dedicated renderers are outside this check.
  context.location.hash='#'+p.id;
  context.render();
  const owner=context.campaignOwner(p);
  assert.ok(element('#content').innerHTML.includes(`<h1>${owner.title}</h1>`),p.id);
  routes++;
}
for(const progress of [{},{next:null,decisions:null,history:null,sources:null}]){
  assert.doesNotThrow(()=>context.projectProgress({items:[],progress}));
}
context.location.hash='#home';context.render();
assert.ok(element('#content').innerHTML.includes(imageProject.title));
assert.ok(!element('#content').innerHTML.includes('hangzhou-xinwuji-space'));
context.location.hash='#hangzhou-xinwuji-space';context.render();
assert.ok(!element('#content').innerHTML.includes('<h1>杭州新物集 SPACE</h1>'));
console.log(`PASS: ${routes} generic project routes, all progress records, sparse progress, home, archived route exclusion and active image dialog`);

// Legacy product and booth URLs share one visible activity workspace.
const campaign=data.projects.find(p=>p.campaign);
assert.ok(campaign);
for(const route of [campaign.id,'mlbb-mct','mlbb-retail','booth-3x3','mlbb-booth']){
  context.location.hash='#'+route;context.render();
  assert.ok(element('#content').innerHTML.includes(`<h1>${campaign.title}</h1>`),route);
}
for(const view of ['overview','products','play','booth','files']){
  context.renderCampaign(campaign,view);
  const html=element('#content').innerHTML;
  assert.ok(html.includes(`data-campaign-view="${view}" aria-pressed="true"`));
  for(const match of html.matchAll(/data-image="(-?\d+)"/g)){
    context.showImage(Number(match[1]));
    assert.ok(element('#full-image').src,view);
    assert.notEqual(Number(match[1]),-1,view);
  }
}
const play=(()=>{context.renderCampaign(campaign,'play');return element('#content').innerHTML;})();
assert.ok(play.includes('601钻兑奖')&&play.includes('每天50套')&&play.includes('尚未发送主办方'));
assert.ok(play.includes('中奖卡')&&play.includes('A3横版'));
const nav=element('#navigation').innerHTML;
assert.ok(nav.includes('data-id="mlbb-gift"'));
assert.ok(!nav.includes('data-id="mlbb-retail"')&&!nav.includes('data-id="booth-3x3"'));
context.location.hash='#home';context.render();
context.document.querySelector('#search').oninput({target:{value:'601'}});
assert.ok(element('#results').innerHTML.includes(campaign.title));
assert.ok(!element('#results').innerHTML.includes('href="#mlbb-retail"'));
console.log('PASS: unified campaign routes, five views, source image indices, current rules, navigation and grouped search');

for(const view of ['products','play','booth','files']){
 context.location.hash='#mlbb-gift/'+view;context.render();
 assert.ok(element('#content').innerHTML.includes(`data-campaign-view="${view}" aria-pressed="true"`));
}
function checkRefs(value){
 if(!value||typeof value!=='object')return;
 if(value.project&&value.file)assert.ok(context.campaignImage(value),value.file);
 if(value.href&&!/^https?:/.test(value.href))assert.ok(require('node:fs').existsSync('site/'+value.href),value.href);
 for(const child of Object.values(value))checkRefs(child);
}
checkRefs(campaign.campaign);
console.log('PASS: shareable campaign section URLs and all campaign asset/document references');

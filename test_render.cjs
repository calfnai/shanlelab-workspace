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
for(const view of ['overview','products','play','posters','booth','marketing','files']){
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
assert.ok(play.includes('Instagram')&&play.includes('前50位')&&play.includes('任意POPSTICKER'));
assert.ok(play.includes('中奖')&&play.includes('Server ID')&&play.includes('用户确认到账'));
assert.ok(!play.includes('下一款由你选')&&!play.includes('MVP or SAVAGE'));
assert.equal(campaign.campaign.products.length,4);
assert.equal(campaign.campaign.posters.length,2);
assert.equal(campaign.campaign.posters[0].images.length,2);
context.renderCampaign(campaign,'products');
for(const name of ['Layla 抽钻贴纸','橙色抽钻贴纸','绿色抽钻贴纸','MCT 赛事赠送款','26款','SLL-POP-077'])assert.ok(element('#content').innerHTML.includes(name),name);
context.renderCampaign(campaign,'posters');
for(const name of ['stamp-rally-layla-source-art','stamp-rally-three-source-art','current-organizer-rally-prizes-poster','.svg','未确认送印'])assert.ok(element('#content').innerHTML.includes(name),name);
context.renderCampaign(campaign,'marketing');
assert.ok(element('#content').innerHTML.includes('20位')&&element('#content').innerHTML.includes('不是已确认'));
context.renderCampaign(campaign,'booth');
for(const name of ['selection-26-review.png','设计师接近最终稿 · 正面联名款','设计师接近最终稿 · 背面常规款','撤展'])assert.ok(element('#content').innerHTML.includes(name),name);
const nav=element('#navigation').innerHTML;
assert.ok(nav.includes('data-id="mlbb-gift"'));
assert.ok(!nav.includes('data-id="mlbb-retail"')&&!nav.includes('data-id="booth-3x3"'));
context.location.hash='#home';context.render();
context.document.querySelector('#search').oninput({target:{value:'601'}});
assert.ok(element('#results').innerHTML.includes(campaign.title));
assert.ok(!element('#results').innerHTML.includes('href="#mlbb-retail"'));
console.log('PASS: unified campaign routes, seven views, source image indices, current rules, navigation and grouped search');

for(const view of ['products','play','posters','booth','marketing','files']){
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

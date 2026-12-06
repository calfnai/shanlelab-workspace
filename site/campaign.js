// One activity workspace; source records continue to own their assets and status.
function campaignOwner(project) {
  return data.projects.find(p=>p.campaign?.memberIds.includes(project?.id)) || project;
}
function campaignProjects(project) {
  return [project,...project.campaign.memberIds.map(id=>data.projects.find(p=>p.id===id)).filter(Boolean)];
}
function campaignImage(ref) {
  return data.projects.find(p=>p.id===ref.project)?.items.find(item=>item.file===ref.file);
}
function campaignPhotos(refs) {
  return `<div class="campaign-photos">${refs.map(ref=>{
    const item=campaignImage(ref);if(!item)return '';
    const index=shown.findIndex(x=>x.file===item.file);
    return `<figure><button data-image="${index}" aria-label="放大 ${escapeHTML(item.label)}">${thumb(item)}</button><figcaption><span class="campaign-status">${escapeHTML(item.status)}</span><h3>${escapeHTML(item.label)}</h3>${item.note?`<p>${escapeHTML(item.note)}</p>`:''}</figcaption></figure>`;
  }).join('')}</div>`;
}
const campaignLinks=links=>`<div class="campaign-links">${links.map(l=>`<a href="${encodeURI(l.href)}" target="_blank" rel="noopener">${escapeHTML(l.label)} ↗</a>`).join('')}</div>`;
function campaignWeeks(c) {
  return `<div class="campaign-weeks">${c.weeks.map((week,i)=>`<article><div class="campaign-week-heading"><span>WEEK 0${i+1}</span><b>${escapeHTML(week.dates)}</b></div><h3>${escapeHTML(week.title)}</h3><p class="campaign-venue">${escapeHTML(week.venue)}</p>${campaignPhotos([week.image])}<p>${escapeHTML(week.summary)}</p></article>`).join('')}</div>`;
}
function campaignProducts(c) {
  return `<div class="campaign-products">${c.products.map(product=>`<article><span class="campaign-kicker">${escapeHTML(product.tag)}</span><h2>${escapeHTML(product.title)}</h2>${campaignPhotos([product.image])}<p>${escapeHTML(product.summary)}</p><ul>${product.points.map(text=>`<li>${escapeHTML(text)}</li>`).join('')}</ul><p class="campaign-status">${escapeHTML(product.status)}</p>${campaignLinks(product.links)}</article>`).join('')}</div>`;
}
function renderCampaign(project,view='overview') {
  const c=project.campaign,projects=campaignProjects(project);
  const tabs=[['overview','活动总览'],['products','赛事款'],['play','现场怎么玩'],['booth','两周展位'],['files','文件与接续']];
  if(!tabs.some(([key])=>key===view))view='overview';
  shown=[...new Map(projects.flatMap(p=>p.items).map(item=>[item.file,item])).values()];
  let body='';
  if(view==='overview')body=`<section><div class="campaign-section-title"><div><span>ONE EVENT / TWO WEEKS</span><h2>两周，一起看。</h2></div><p>产品与玩法相连，现场按两周分别落地。</p></div>${campaignWeeks(c)}</section><section class="campaign-route"><span class="campaign-kicker">现场体验</span><h2>看见产品 → 参与互动 → 购买／领赠 → 中奖后兑奖</h2><p>集章、橙绿投票、购买赠礼和601钻兑奖分别执行，各有条件与确认状态。</p><button data-campaign-view="play">看完整玩法 →</button></section><section><div class="campaign-section-title"><div><span>CURRENT PRODUCT ART</span><h2>目前用哪版？</h2></div><button data-campaign-view="products">查看产品终稿与规则 →</button></div><div class="campaign-product-peek">${c.products.map(p=>`<article><h3>${escapeHTML(p.title)}</h3>${campaignPhotos([p.image])}</article>`).join('')}</div></section><section><div class="campaign-section-title"><div><span>NEXT STEPS</span><h2>接下来要落实</h2></div></div><div class="campaign-notes">${c.next.map(x=>`<article><h3>${escapeHTML(x.title)}</h3><p>${escapeHTML(x.detail)}</p></article>`).join('')}</div></section>`;
  if(view==='products')body=`<div class="campaign-section-title"><div><span>PRODUCTS & GIVEAWAYS</span><h2>一边售卖，一边赛事赠礼。</h2></div></div>${campaignProducts(c)}`;
  if(view==='play')body=`<div class="campaign-section-title"><div><span>ON-SITE ACTIVITIES</span><h2>每个玩法，条件说清楚。</h2></div><p>不把集章、投票、买赠和抽钻混成一个承诺。</p></div>${c.activities.map((activity,i)=>`<section class="campaign-activity"><div class="campaign-activity-copy"><span class="campaign-kicker">0${i+1} / ${escapeHTML(activity.tag)}</span><h2>${escapeHTML(activity.title)}</h2><p>${escapeHTML(activity.summary)}</p><ol>${activity.steps.map(s=>`<li>${escapeHTML(s)}</li>`).join('')}</ol><p class="campaign-status">${escapeHTML(activity.status)}</p>${campaignLinks(activity.links)}</div>${campaignPhotos([activity.image])}</section>`).join('')}`;
  if(view==='booth')body=`<div class="campaign-section-title"><div><span>BOOTH & OPERATIONS</span><h2>第一周拼摊，第二周独立。</h2></div></div>${campaignWeeks(c)}<section><div class="campaign-section-title"><div><span>DIMENSIONS</span><h2>当前尺寸与设计交接</h2></div></div>${campaignPhotos(c.boothImages)}${campaignLinks(c.files[2].links)}</section><details class="campaign-archive"><summary>背景布、灯具与背面备选 · 尚未自动替代当前方案</summary>${campaignPhotos(c.boothAlternatives)}</details><div class="campaign-section-title"><div><span>ON-SITE CHECKLIST</span><h2>进场、营业与撤展</h2></div><p>时间均为泰国当地时间，变更以主办方最新通知为准。</p></div><div class="campaign-notes">${c.operations.map(x=>`<article><h3>${escapeHTML(x.title)}</h3><p>${escapeHTML(x.detail)}</p></article>`).join('')}</div>`;
  if(view==='files')body=`<div class="campaign-section-title"><div><span>FILES & HANDOFF</span><h2>先找执行文件，再回看历史。</h2></div></div><div class="campaign-notes">${c.files.map(group=>`<article><h3>${escapeHTML(group.title)}</h3>${campaignLinks(group.links)}</article>`).join('')}</div><section class="campaign-conversations"><h2>继续相关工作</h2><p>网页对话需通过验证并登录。</p>${campaignLinks(projects.map(p=>({label:p.campaign?'赛事赠礼与活动整理':p.title,href:chatUrl(p.conversation)})))}</section><h2>原有图稿、沟通里程碑与历史版本</h2><p>图稿确认、邮件发送、合作方审批与生产交付分别保留原记录。</p>${projects.map(p=>`<details class="campaign-archive"><summary>${escapeHTML(p.campaign?'MCT赛事赠送款':p.title)} · ${p.items.length}张图稿</summary>${p.milestone?`<div class="notice"><b>${escapeHTML(p.milestone.title)} · ${escapeHTML(p.milestone.status)}</b><p>${escapeHTML(p.milestone.summary)}</p></div>`:''}${campaignLinks(p.links)}<div class="gallery">${p.items.map(item=>art(item,shown.findIndex(x=>x.file===item.file))).join('')}</div>${projectProgress(p)}</details>`).join('')}`;
  $('#content').innerHTML=`<div class="campaign"><section class="campaign-header"><a href="#home" class="back">← 返回全部项目</a><div class="campaign-heading"><div><div class="eyebrow">SHANLE LAB / MLBB FRIEND FEST @ ICONSIAM</div><h1>${escapeHTML(project.title)}</h1><p>${escapeHTML(c.intro)}</p></div><div class="campaign-date"><b>10—13 / 17—20</b><span>DECEMBER 2026 · BANGKOK</span><small>整理于 ${escapeHTML(c.updated)}</small></div></div><div class="campaign-scope"><span>赛事款</span><span>售卖与赠礼</span><span>抽钻兑奖</span><span>投票／集章</span><span>现场展位</span></div></section><nav class="campaign-tabs" aria-label="MLBB MCT 活动分区">${tabs.map(([key,label])=>`<button data-campaign-view="${key}" aria-pressed="${key===view}" class="${key===view?'active':''}">${label}</button>`).join('')}</nav><div class="campaign-body" id="campaign-body">${body}</div><p class="campaign-footnote">当前图稿与执行状态按各自记录保留；主办方保密附件及实际兑奖个人数据不在公开页展示。</p></div>`;
  document.querySelectorAll('[data-campaign-view]').forEach(button=>button.onclick=()=>{
    location.hash=project.id+(button.dataset.campaignView==='overview'?'':'/'+button.dataset.campaignView);
  });
}

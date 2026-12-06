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
function campaignNotes(items) {
  return `<div class="campaign-notes">${items.map(x=>`<article><h3>${escapeHTML(x.title)}</h3><p>${escapeHTML(x.detail)}</p></article>`).join('')}</div>`;
}
function campaignSection(title,subtitle,images,links=[]) {
  return `<section><div class="campaign-section-title"><div><h2>${escapeHTML(title)}</h2><p>${escapeHTML(subtitle)}</p></div></div>${campaignPhotos(images)}${campaignLinks(links)}</section>`;
}
function renderCampaign(project,view='overview') {
  const c=project.campaign,projects=campaignProjects(project);
  const tabs=[['overview','活动总览'],['products','产品与货盘'],['play','现场怎么玩'],['posters','现场海报'],['booth','两周展位'],['marketing','宣传与达人'],['files','文件与接续']];
  if(!tabs.some(([key])=>key===view))view='overview';
  shown=[...new Map(projects.flatMap(p=>p.items).map(item=>[item.file,item])).values()];
  let body='';
  if(view==='overview')body=`<section class="campaign-route"><span class="campaign-kicker">CURRENT PLAN / 现行方案</span><h2>三款抽钻主推 · 关注IG集章 · POPSTICKER购买赠礼</h2><p>关注Instagram，经工作人员核验后领取1章；每天前50位购买任意POPSTICKER可获MCT赛事限量赠礼。抽钻中奖后按客服指引兑奖。</p><button data-campaign-view="play">看现场执行规则 →</button></section><section class="campaign-overview-grid"><div>${campaignPhotos([c.posters[0].images[1]])}<button data-campaign-view="posters">两类现场海报 · 查看原图与版本 →</button></div><div><div class="campaign-section-title"><div><span>EVERYTHING IN ONE PLACE</span><h2>完整项目，从这里进入。</h2></div></div><div class="campaign-directory">${[['products','03 + 01','三款抽钻＋MCT赠礼','另含背面26款常规货盘与周边'],['play','01 / DAY 50','IG集章＋每日购买赠礼','中奖核验、账号绑定与客服兑奖'],['posters','02 TYPES','两类现场海报','摊位活动海报含单款／三款两版'],['booth','02 WEEKS','两周展位与设计交接','正背面画面、尺寸、3D与撤展'],['marketing','BRIEF','宣传与达人执行','官方内容规划、达人与现场接待'],['files','ARCHIVE','文件、对话与历史','原三个项目的图稿与里程碑']].map(([key,n,title,note])=>`<button data-campaign-view="${key}"><span>${n}</span><h3>${title}</h3><p>${note}</p></button>`).join('')}</div></div></section><section><div class="campaign-section-title"><div><span>ONE EVENT / TWO WEEKS</span><h2>两周展位，一起推进。</h2></div></div>${campaignWeeks(c)}</section><section><div class="campaign-section-title"><div><span>NEXT STEPS</span><h2>接下来要落实</h2></div></div>${campaignNotes(c.next)}</section>`;
  if(view==='products')body=`<div class="campaign-section-title"><div><span>THREE RETAIL DESIGNS + MCT GIVEAWAY</span><h2>三款抽钻贴纸，另有MCT赠礼。</h2></div></div><p class="campaign-rule-note">${escapeHTML(c.skuNote)}</p>${campaignProducts(c)}${campaignSection(c.assortment.title,c.assortment.summary,c.assortment.images,c.assortment.links)}`;
  if(view==='play')body=`<div class="campaign-section-title"><div><span>ON-SITE ACTIVITIES / CURRENT</span><h2>按这三条执行。</h2></div></div>${c.activities.map((activity,i)=>`<section class="campaign-activity"><div class="campaign-activity-copy"><span class="campaign-kicker">0${i+1} / ${escapeHTML(activity.tag)}</span><h2>${escapeHTML(activity.title)}</h2><p>${escapeHTML(activity.summary)}</p><ol>${activity.steps.map(s=>`<li>${escapeHTML(s)}</li>`).join('')}</ol><p class="campaign-status">${escapeHTML(activity.status)}</p>${campaignLinks(activity.links)}</div>${campaignPhotos([activity.image])}</section>`).join('')}<section><h2>官方集章奖品</h2>${campaignNotes(c.prizes)}<p>${escapeHTML(c.prizeNote)}</p><button data-campaign-view="posters">查看官方奖品海报 →</button></section>`;
  if(view==='posters')body=`<div class="campaign-section-title"><div><span>ON-SITE POSTERS</span><h2>两类独立海报，摊位版另分两款。</h2></div></div><p class="campaign-rule-note">找回的海报均保留原图。当前没有明确的最终验收／送印记录；单款与三款版分别下载，不合并成一张。</p>${c.posters.map(group=>campaignSection(group.title,group.summary,group.images,group.links)).join('')}<section><h2>奖品文字核对</h2>${campaignNotes(c.prizes)}<p>${escapeHTML(c.prizeNote)}</p></section>`;
  if(view==='booth')body=`<div class="campaign-section-title"><div><span>BOOTH & OPERATIONS</span><h2>第一周拼摊，第二周独立。</h2></div></div>${campaignWeeks(c)}${campaignSection('正背面画面与背景布','设计师原图、背景布与朝外背面素材分别保留状态。',c.boothArtwork)}${campaignSection('背面常规款陈列','中岛背面26款陈列mockup；货盘与抽钻产品一起统筹。',[c.assortment.images[0]],c.assortment.links)}${campaignSection('当前尺寸与设计交接','完整英文尺寸、设计师总包与互动3D。',c.boothImages,c.files[2].links)}${campaignSection('取货高度与可达性','160cm人物取货校核，保留最高排与侧面验证图。',c.reachImages)}${campaignSection('朝外画面与产品应用方向','耳机、保护包等应用画面为设计方向，按原记录标注确认状态。',c.boothApplications)}<details class="campaign-archive"><summary>背景布与灯具备选 · 尚未自动替代当前方案</summary>${campaignPhotos(c.boothAlternatives.slice(0,2))}</details><div class="campaign-section-title"><div><span>ON-SITE CHECKLIST</span><h2>进场、营业与撤展</h2></div><p>时间均为泰国当地时间，变更以主办方最新通知为准。</p></div>${campaignNotes(c.operations)}`;
  if(view==='marketing')body=`<div class="campaign-section-title"><div><span>MARKETING & CREATORS</span><h2>宣传、达人与现场体验一起排。</h2></div></div><p>${escapeHTML(c.marketing.summary)}</p><section class="campaign-activity"><div>${campaignNotes(c.marketing.points)}${campaignLinks(c.marketing.links)}</div>${campaignPhotos(c.marketing.images)}</section><p class="campaign-rule-note">Brief内部分内容形成较早。三款产品范围、IG集章与POPSTICKER买赠条件，以本工作区当前执行页为准；建议日期、20位达人目标不作为实际完成记录。</p>`;
  if(view==='files')body=`<div class="campaign-section-title"><div><span>FILES & HANDOFF</span><h2>先找执行文件，再回看历史。</h2></div></div><div class="campaign-notes">${c.files.map(group=>`<article><h3>${escapeHTML(group.title)}</h3>${campaignLinks(group.links)}</article>`).join('')}</div><section class="campaign-conversations"><h2>继续相关工作</h2><p>网页对话需通过验证并登录。</p>${campaignLinks(projects.map(p=>({label:p.campaign?'赛事赠礼与活动整理':p.title,href:chatUrl(p.conversation)})))}</section><h2>原有图稿、沟通里程碑与历史版本</h2><p class="campaign-rule-note">${escapeHTML(c.superseded)}</p><p>图稿确认、邮件发送、合作方审批与生产交付分别保留原记录。</p>${projects.map(p=>`<details class="campaign-archive"><summary>${escapeHTML(p.campaign?'MCT赛事赠送款':p.title)} · ${p.items.length}张图稿</summary>${p.milestone?`<div class="notice"><b>${escapeHTML(p.milestone.title)} · ${escapeHTML(p.milestone.status)}</b><p>${escapeHTML(p.milestone.summary)}</p></div>`:''}${campaignLinks(p.links)}<div class="gallery">${p.items.map(item=>art(item,shown.findIndex(x=>x.file===item.file))).join('')}</div>${projectProgress(p)}</details>`).join('')}`;
  $('#content').innerHTML=`<div class="campaign"><section class="campaign-header"><a href="#home" class="back">← 返回全部项目</a><div class="campaign-heading"><div><div class="eyebrow">SHANLE LAB / MLBB FRIEND FEST @ ICONSIAM</div><h1>${escapeHTML(project.title)}</h1><p>${escapeHTML(c.intro)}</p></div><div class="campaign-date"><b>10—13 / 17—20</b><span>DECEMBER 2026 · BANGKOK</span><small>整理于 ${escapeHTML(c.updated)}</small></div></div><div class="campaign-scope"><span>三款抽钻＋MCT赠礼</span><span>IG集章／购买赠礼</span><span>两类现场海报</span><span>两周展位／常规货盘</span><span>宣传／达人</span></div></section><nav class="campaign-tabs" aria-label="MLBB MCT 活动分区">${tabs.map(([key,label])=>`<button data-campaign-view="${key}" aria-pressed="${key===view}" class="${key===view?'active':''}">${label}</button>`).join('')}</nav><div class="campaign-body" id="campaign-body">${body}</div><p class="campaign-footnote">当前图稿与执行状态按各自记录保留；主办方保密附件及实际兑奖个人数据不在公开页展示。</p></div>`;
  document.querySelectorAll('[data-campaign-view]').forEach(button=>button.onclick=()=>{
    location.hash=project.id+(button.dataset.campaignView==='overview'?'':'/'+button.dataset.campaignView);
  });
}

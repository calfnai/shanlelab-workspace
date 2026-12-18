const one = s => document.querySelector(s)
const all = s => Array.from(document.querySelectorAll(s))
const video=one('video'), media=one('.media')
let target=0
video.addEventListener('loadedmetadata',()=>{
 if(target>0) video.currentTime=target
})
video.addEventListener('canplay',()=>{
 if(target>0 && video.seekable.length && video.seekable.end(video.seekable.length-1)>=target && Math.abs(video.currentTime-target)>1.5)video.currentTime=target
 target=0
})
all('[data-time]').forEach(button=>button.addEventListener('click',()=>{
  const sec=Number(button.dataset.time)
  media.classList.add('live')
  target=sec
  if(video.readyState>=1)video.currentTime=sec
  if(media.getBoundingClientRect().top<55||media.getBoundingClientRect().bottom>innerHeight)media.scrollIntoView({block:'center'})
  video.play().catch(()=>{video.controls=true})
}))
video.addEventListener('ended',()=>media.classList.remove('live'))
const modal=one('dialog')
all('[data-open]').forEach(button=>button.addEventListener('click',()=>{
  one('dialog img').src=button.dataset.open
  one('dialog img').alt=button.firstElementChild.alt
  one('dialog p').textContent=button.firstElementChild.alt
  modal.showModal()
}))
one('dialog button').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
let tab='tt'
const choose=id=>{
  tab=id
  all('[data-select]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.select===id))
  one('#tt').hidden=id!=='tt'
  one('#ig').hidden=id!=='ig'
  one('#copyBtn span').textContent=id==='tt'?'复制 TikTok 文案':'复制 Reels 文案'
  one('#rule').textContent=id==='tt'?'发布前，在 TikTok 提及列表中点选三位解说，检查账号是否对应。':'Instagram 只标记 @drmarkzth。Wawa 和 PORPON 的 Instagram 账号尚未核实，文案保留两人的艺名。'
  one('#status').textContent=''
}
all('[data-select]').forEach(el=>el.onclick=()=>choose(el.dataset.select))
async function copy(tags){
 const original=one('#'+tab+' .words').textContent.trim()
 const value=tags?original.match(/@[a-zA-Z0-9_]+/g).join(' '):original
 let done=false
 try{await navigator.clipboard.writeText(value);done=true}
 catch{
  const field=document.createElement('textarea')
  field.value=value
  Object.assign(field.style,{position:'fixed',top:0,left:0,opacity:'0'})
  document.body.append(field)
  field.focus();field.select()
  try{done=document.execCommand('copy')}catch{}
  field.remove()
 }
 if(!done){
  const range=document.createRange()
  range.selectNodeContents(one('#'+tab+' .words'));getSelection().removeAllRanges();getSelection().addRange(range)
 }
 one('#status').textContent=done?(tags?'已复制 '+value:'已复制完整文案，可粘贴到发布页。'):'已选中文案，请手动复制。'
}
one('#copyBtn').onclick=()=>copy(false)
one('#tagBtn').onclick=()=>copy(true)

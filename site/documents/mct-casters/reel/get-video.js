;(() => {
  const section = document.getElementById('downloads')
  const q = sel => section.querySelector(sel)
  const share = q('.dl-copy'), note = q('.dl-note')
  share.hidden = false
  share.onclick = async () => {
    const link = q('.dl-page').href
    try {
      await navigator.clipboard.writeText(link)
      share.lastElementChild.textContent = '已复制下载页链接'
      setTimeout(() => {share.lastElementChild.textContent = '复制下载页链接'}, 3000)
    } catch { window.prompt('请复制下载页链接', link) }
  }
  if (!window.crypto?.subtle || !window.fetch || !window.AbortController || !URL.createObjectURL) return
  const buttons = Array.from(section.querySelectorAll('.dl-fast'))
  const progress = q('progress'), panel = q('.dl-progress'), stop = q('.dl-stop'), save = q('.dl-save')
  let lastURL
  const block = 2 * 1024 * 1024
  async function download(btn) {
    if (lastURL) { URL.revokeObjectURL(lastURL); lastURL = null }
    const source = btn.parentElement.querySelector('a')
    const name = source.href.split('/').pop()
    const size = Number(btn.dataset.size), total = Math.ceil(size / block)
    const ranges = new Array(total)
    let done = 0, next = 0, cancelled = false, ended = false
    const pending = new Set()
    const abort = () => { ended = true; pending.forEach(req => req.abort()) }
    stop.onclick = () => {cancelled = true; abort()}
    buttons.forEach(b => b.disabled = true)
    panel.hidden = stop.hidden = false
    progress.hidden = save.hidden = true
    progress.value = 0
    note.textContent = '正在连接 · ' + btn.dataset.quality
    const getBlock = async i => {
      const lo = i * block, hi = Math.min(lo + block, size) - 1
      for (let attempt = 0; attempt < 3 && !ended; attempt++) {
        const request = new AbortController()
        pending.add(request)
        let timer
        const reset = () => { clearTimeout(timer); timer = setTimeout(() => request.abort(), 35000) }
        reset()
        try {
          const href = attempt === 1 ? btn.closest('.dl-card').querySelector('.dl-alt').href : source.href
          const reply = await fetch(href, {headers: {Range: 'bytes=' + lo + '-' + hi}, signal: request.signal, credentials: 'omit'})
          if (reply.status !== 206) { await reply.body?.cancel(); throw new Error('range') }
          const data = new Uint8Array(hi - lo + 1)
          const reader = reply.body.getReader()
          let at = 0
          while (at < data.length) {
            const chunk = await reader.read()
            if (chunk.done) throw new Error('length')
            reset()
            data.set(chunk.value, at)
            at += chunk.value.length
          }
          return data
        } catch (e) { request.abort(); if (ended || attempt === 2) throw e }
        finally {clearTimeout(timer); pending.delete(request)}
      }
      throw new Error('cancel')
    }
    async function pull() {
      while (!ended && next < total) {
        const i = next++, data = await getBlock(i)
        if (ended) return
        ranges[i] = data
        done += data.byteLength
        progress.hidden = false
        progress.value = Math.floor(100 * done / size)
        note.textContent = btn.dataset.quality + ' · 已下载 ' + progress.value + '%'
      }
    }
    try {
      await Promise.all(Array.from({length: Math.min(4, total)}, pull))
      if (cancelled) throw new Error('cancel')
      note.textContent = '正在校验完整视频…'
      const file = new Blob(ranges, {type:'video/mp4'})
      ranges.fill(null)
      const hash = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
      const sha = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2,'0')).join('')
      if (sha !== btn.dataset.sha || cancelled) throw new Error('checksum')
      lastURL = URL.createObjectURL(file)
      save.download = 'SHANLE-LAB_' + name
      save.href = lastURL
      save.hidden = false
      note.textContent = btn.dataset.quality + ' 校验通过，请保存到设备。'
    } catch {
      abort()
      note.textContent = cancelled ? '已取消分段下载。' : '分段下载未完成，请用直链或 GitHub 备用线路。'
    } finally {
      stop.hidden = progress.hidden = true
      buttons.forEach(b => b.disabled = false)
    }
  }
  buttons.forEach(btn => {
    btn.hidden = false
    btn.onclick = () => download(btn)
  })
})()

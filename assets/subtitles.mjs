// Keep SRT punctuation, text, BOM, numeric IDs and original line breaks intact.
const stamp = /^(\d{2}):([0-5]\d):([0-5]\d),(\d{3})$/
const maxTime = 100 * 3600000 - 1
export const maxBytes = 2 * 1024 * 1024

export function offsetMs(input) {
  const s = input.trim().replace(/^−/, '-')
  const raw = /^([+-]?)(\d{1,6})(?:\.(\d{1,3}))?$/.exec(s)
  if (!raw) throw new Error('请填秒数，最多三位小数。')
  const ms = Number(raw[2]) * 1000 + Number((raw[3] || '').padEnd(3,'0'))
  if (ms > maxTime) throw new Error('调整幅度需小于 100 小时。')
  return raw[1] === '-' ? -ms : ms
}

function toMs(value) {
  const match = stamp.exec(value)
  if (!match) throw new Error('时间码格式有误，请使用时:分:秒,毫秒。')
  const [, h, m, s, ms] = match
  return ((Number(h)*60+Number(m))*60+Number(s))*1000+Number(ms)
}
export function timecode(ms) {
  if (!Number.isSafeInteger(ms) || ms < 0 || ms > maxTime) throw new Error('调整后时间超出 00 至 99 小时，原件未动。')
  const pad = v => Math.floor(v).toString().padStart(2,'0')
  return [ms/3600000,ms/60000%60,ms/1000%60].map(pad).join(':')+','+String(ms%1000).padStart(3,'0')
}
export function parseSrt(text) {
  if (!text.trim()) throw new Error('字幕为空，请重新选文件。')
  if (text.includes('\0')) throw new Error('请用 UTF-8 编码保存字幕。')
  const times = []
  let state = 0, number = 0
  for (const row of text.matchAll(/([^\r\n]*)(?:\r\n|\r|\n|$)/g)) {
    number++
    const line = row[1]
    if (!line.trim()) {
      if (state === 1 || state === 2) throw new Error('有字幕缺少时间或正文。')
      state=0
      continue
    }
    if (state === 0) {
      if (!/^\d+$/.test(line.trim())) throw new Error('请选有序号和空行分隔的 SRT 字幕。')
      state = 1
    } else if (state === 1) {
      const pair = /^(\s*)(\S+)([ \t]+-->[ \t]+)(\S+)([ \t].*)?$/.exec(line)
      if (!pair) throw new Error('有一行缺少起止时间或箭头。')
      const a=toMs(pair[2]), b=toMs(pair[4])
      if (b<=a) throw new Error('结束时间须在开始时间之后。')
      const i=row.index+pair[1].length
      times.push({a, b, i, j:i+pair[2].length+pair[3].length})
      if(times.length>30000) throw new Error('字幕超过三万条，请分段校时。')
      state = 2
    } else {
      if (/^\s*\d+:\d+[^\r\n]*-->/.test(line)) throw new Error('第 '+number+' 行疑似漏分段，请检查时间码和空行。')
      state=3
    }
  }
  if (!times.length || state===1 || state===2) throw new Error('请检查字幕的序号、时间和正文。')
  let min=maxTime,max=0
  for (const {a,b} of times) {min=Math.min(min,a);max=Math.max(max,b)}
  function preview(ms) {
    timecode(min+ms);timecode(max+ms)
    return {count:times.length,first:timecode(times[0].a),after:timecode(times[0].a+ms)}
  }
  function shift(ms) {
    preview(ms)
    const parts=[]
    let start=0
    for (const {a,b,i,j} of times) {
      parts.push(text.slice(start,i),timecode(a+ms),text.slice(i+12,j),timecode(b+ms))
      start=j+12
    }
    return parts.join('')+text.slice(start)
  }
  return {preview,shift}
}

// 《秦淮雪》相机在水平面上离场景中心的距离。单位为场景单位和秒。
// 取自影片中实际使用的四段镜头。原片的俯仰、方位与视角另算。
export function hermite(start, end, tangentIn, tangentOut, fraction) {
  const t = Math.max(0, Math.min(1, fraction))
  const u = 1 - t
  return (start * (1 + 2*t) + tangentIn * t) * u * u +
         (end * (1 + 2*u) - tangentOut * u) * t * t
}

export const original = 8.04
export function radius(seconds, atEight = original) {
  if (!Number.isFinite(seconds) || !Number.isFinite(atEight) ||
      atEight < 7 || atEight > 9.6) throw new RangeError('镜头参数超出范围')
  if (seconds < 2) return hermite(1.573, 2.289, .541, 1.04, seconds / 2)
  if (seconds < 5) return hermite(2.289, 4.655, 1.56, 2.84, (seconds - 2) / 3)
  if (seconds < 8) return hermite(4.655, atEight, 2.84, 5.53, (seconds - 5) / 3)
  return hermite(atEight, 13.185, 6.424, 0, (seconds - 8) / 3.5)
}

// 同一条轨道上，原版在何时到达新位置？按单调距离反查原片。
// 这是按距离重定时的预览，所以雪花、灯和运镜一起变速。
export function sourceTime(seconds, atEight = original) {
  if (seconds <= 5 || seconds >= 11.5 || atEight === original) return seconds
  const target = radius(seconds, atEight)
  let a = 5, b = 11.5
  for (let i = 0; i < 22; i++) {
    const mid = (a + b) / 2
    if (radius(mid) < target) a = mid
    else b = mid
  }
  return (a + b) / 2
}

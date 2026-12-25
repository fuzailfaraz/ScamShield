// Story-sized (1080x1920) image. It never contains the message text.
const C = { scam: '#FF3B5C', suspicious: '#FFC247', safe: '#3DFFB0' }
const LINES = { scam: 'Scam Alert 🚨', suspicious: 'Sus lag raha hai 👀', safe: 'Koi pakki nishani nahi mili' }

export async function makeShareBlob(verdict, score, scamType) {
  const c = document.createElement('canvas')
  c.width = 1080; c.height = 1920
  const g = c.getContext('2d')
  g.fillStyle = '#0B0B12'; g.fillRect(0, 0, 1080, 1920)
  const grad = g.createRadialGradient(200, 100, 50, 200, 100, 1000)
  grad.addColorStop(0, 'rgba(124,92,255,.55)'); grad.addColorStop(1, 'rgba(124,92,255,0)')
  g.fillStyle = grad; g.fillRect(0, 0, 1080, 1920)
  const g2 = g.createRadialGradient(900, 1800, 50, 900, 1800, 900)
  g2.addColorStop(0, C[verdict] + '66'); g2.addColorStop(1, C[verdict] + '00')
  g.fillStyle = g2; g.fillRect(0, 0, 1080, 1920)
  g.textAlign = 'center'; g.fillStyle = '#F4F4FA'
  g.font = '700 64px "Space Grotesk", sans-serif'; g.fillText('🛡️ Scam Shield', 540, 220)
  g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = 36; g.lineCap = 'round'
  g.beginPath(); g.arc(540, 900, 320, Math.PI, 2 * Math.PI); g.stroke()
  g.strokeStyle = C[verdict]
  g.beginPath(); g.arc(540, 900, 320, Math.PI, Math.PI + (Math.PI * score) / 100); g.stroke()
  g.fillStyle = C[verdict]; g.font = '700 220px "Space Grotesk", sans-serif'; g.fillText(String(score), 540, 880)
  g.fillStyle = '#A3A3B8'; g.font = '40px Inter, sans-serif'; g.fillText('Scam-o-meter / 100', 540, 960)
  g.fillStyle = '#F4F4FA'; g.font = '700 84px "Space Grotesk", sans-serif'; g.fillText(LINES[verdict], 540, 1180)
  if (scamType && scamType !== 'none') { g.fillStyle = '#C6FF3D'; g.font = '48px Inter, sans-serif'; g.fillText(scamType.replace('_', ' '), 540, 1270) }
  g.fillStyle = '#A3A3B8'; g.font = '36px Inter, sans-serif'; g.fillText('Tum bhi apna message check karo', 540, 1700)
  return new Promise((r) => c.toBlob(r, 'image/png'))
}

export async function shareResult(verdict, score, scamType) {
  const blob = await makeShareBlob(verdict, score, scamType)
  const file = new File([blob], 'scam-shield.png', { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Scam Shield' }); return true } catch (e) { if (e.name === 'AbortError') return true }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = 'scam-shield.png'; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  return false
}

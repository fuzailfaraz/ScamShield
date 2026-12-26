// Allow only the fixed, localized result labels and number. No message text.
export async function saveCard({label,score,demo,lang}){
  await document.fonts.ready
  const canvas=document.createElement('canvas')
  canvas.width=1000; canvas.height=650
  const c=canvas.getContext('2d')
  c.fillStyle='#07594f';c.fillRect(0,0,1000,650)
  c.fillStyle='#fff';c.textAlign='center'
  c.font='bold 48px "Space Grotesk"';c.fillText('Scam Shield',500,98)
  c.font='bold 112px "Space Grotesk"';c.fillText(score+' / 100',500,270)
  const face=lang==='ur'?'"Noto Nastaliq Urdu"':'Inter'
  c.font='60px '+face;c.fillText(label,500,402)
  c.font='34px '+face;c.fillText(demo,500,555)
  const a=document.createElement('a')
  a.download='scam-shield-demo.png'; a.href=canvas.toDataURL();a.click()
}

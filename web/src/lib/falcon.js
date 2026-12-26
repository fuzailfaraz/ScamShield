import {studio,pose,mul,tau} from './studio'
const {sin,cos,PI}=Math
const milk='fffef5', cream='f2f4ea', jade='02a776', pine='085946', ink='152733', mango='ffac29',sun='ffd14b'
export function falcon(node,page){
  const scene=studio(node)
  if(!scene)return
  const {part,ball,rod,tube,seal,surface}=scene
  const study=page==='learn', play=page==='game', about=page==='about'
  const badge=!(study||play||about)
  const danger=page==='scam', unsure=page==='suspicious'
  const accent=danger?'e34645':unsure?'ee8d1b':jade
  part('body')
  ball(cream,0,-48,-8,78,85,68,0,0,0,.96,0,-.09)
  ball(milk,0,-56,13,66,68,56)
  for(const side of [-1,1]){
    part('foot'+side)
    ball('f08b16',0,3,-3,25,16,23,0,0,0,.88)
    for(let i=-1;i<=1;i++)ball(mango,i*13,-1,12-4*Math.abs(i),10,13,16,0,i*.17,0,.85)
    part('wing'+side)
    ball(cream,side*32,0,-4,52,34,28,side*.38)
    for(let i=0;i<3;i++){
      ball(i===2?'edf1e8':milk,side*(75-i*11),25-i*22,1+i*6,18,46-i*4,17,side*(-.87-i*.32),0,0,.92,0,-.17)
    }
  }
  part('scarf')
  ball('00805f',0,-5,0,84,24,79,-.095,0,0,.82)
  ball(jade,0,4,1,83,21,78,.065,0,0,.86)
  ball('039c70',-68,-6,31,23,21,18,.45)
  part('tail')
  for(let i=0;i<2;i++){
    surface(20,30,(u,v)=>{
      const k=v*PI,s=(.84+.16*v)*Math.min(1,Math.sqrt(Math.max(0,1-((v-.5)*2)**12))*1.15)
      return [-(138-i*26)*v,-(i?50:4)*v+sin(k*2.1)*12+s*(i?14:17)*sin(tau*u),-35*v+8*cos(tau*u)*s+sin(k)*19]
    },i?'038362':jade,0,-1)
  }
  part('head')
  ball(milk,0,0,0,103,87,89,0,0,0,.91,0,-.085)
  // Swept crest feathers.
  ball(cream,-20,84,-10,16,36,18,.95,0,-.34,.95,0,-.25)
  ball(milk,0,89,0,17,31,16,.42,0,-.3,.98,0,-.18)
  ball(milk,19,84,1,13,23,14,-.22,0,-.22)
  for(const side of [-1,1]){
    ball('ffbb99',side*62,-17,70,16,8,4.1,side*.02,side*.63,-.17,.91)
    ball('ffe2c6',side*58,-15,75,4,1.85,1,0,side*.58)
    ball('41605c',side*46,39,71,12,3.9,4.6,side*(danger?.27:-.125),side*.43,.36)
  }
  // Upper beak with a rounded tip, the lower mandible opens separately.
  
  ball('ffb52e',0,-7,97,23.8,12.6,21,0,0,.22,.84,0,-.16)
  ball('ffe589',-6,-2,116,5.2,2,1,-.15,0,.2)
  part('beak')
  ball('732e23',0,0,0,19,9,15)
  ball('ff8e1d',0,-2,1,17,8,16)
  for(const side of [-1,1]){
    part('eye'+side)
    ball('2c4846',0,0,0,17.6,22.2,8.7,0,0,0,.96,2)
    ball('0d1b25',0,1.1,2.3,16.5,20,8.5,0,0,0,.96,2)
    ball('ffffff',-4.6,8.4,10,5.5,5.6,2.2,0,0,0,1,4)
    ball('d7f7ff',4,1.6,10.8,2.25,2.25,1,0,0,0,1,4)
  }
  if(study){
    part('head')
    for(const s of [-1,1]){
      tube(ink,t=>[s*42+33*cos(t*tau),4+33*sin(t*tau),95-s*8*cos(t*tau)],3.8,1,52)
      rod(ink,s*74,7,s*100,14,83,3.2)
    }
    tube(ink,u=>[u*20-10,7+sin(PI*u)*3,103],3.1,1)
  }
  part('prop')
  if(badge){
    seal('005848',-7,1.07)
    seal('ffcd57',0,1.055,3)
    seal(accent,7,.93,1)
    if(danger||unsure){
      rod(milk,0,23,0,-4,16,6.6)
      ball(milk,0,-23,16,7.2)
    }else{
      rod(milk,-23,0,-6,-16,16,6.8)
      rod(milk,-6,-16,25,18,16,6.8)
    }
  }else if(play){
    const snow='e5f4f1'
    ball(pine,0,-2,-1,83,34,22,0,0,0,.68)
    ball(jade,0,3,7,84,32,21,0,0,0,.68,1)
    for(const s of [-1,1])ball('00986c',s*62,-10,4,25,44,22,s*.36,0,0,.83)
    ball(snow,0,6,15,81,32,17,0,0,0,.66)
    ball(ink,0,21,30,12,3,3)
    for(const s of [-1,1]){
      ball(ink,s*23,-8,32,12,12,3)
      ball('486162',s*23,-8,36,9,9,4)
    }
    for(let i=0;i<4;i++){
      const a=i*PI/2
      ball([mango,'ed6863','5196d6',jade][i],52+13*cos(a),8+13*sin(a),32,6,6,5,0,0,0,.85,1)
    }
    for(const v of [0,PI/2])ball(ink,-50,8,32,6,18,5,v,0,0,.36)
  }else if(about){
    part('shackle')
    tube('c3d3d9',u=>[32*cos(u*PI),10+48*sin(PI*u),0],10,3,44)
    part('prop')
    ball('e38921',0,-15,-4,55,42,20,0,0,0,.33,1)
    ball('ffbd32',0,-12,4,55,41,19,0,0,0,.35,1)
    ball('803d17',0,-4,23,12,12,2)
    ball('803d17',0,-18,23,6,11,2,0,0,0,.37)
  }else{
    for(const s of [-1,1]){
      ball('c65e28',s*41,-4,0,43,46,10,s*.06,-s*.34,0,.18)
      ball('f59f37',s*41,-4,5,43,46,9,s*.06,-s*.34,0,.2)
      ball('fff4dc',s*39,4,-3,39,44,9,s*.08,-s*.34,0,.28)
      ball('f5ba4b',s*42,-3,11,34,37,3,s*.05,-s*.34,0,.25)
      for(let j=0;j<3;j++)ball('ffe8ac',s*43,14-10*j,15,20-j*2,2,1.8,s*.04,-s*.34)
    }
    ball('da6b25',0,-6,0,9,44,7,0,0,0,.4)
    part('paper')
    ball('fff6df',37,4,-4,38,42,1,0,0,0,.24)
  }
  // A different accessory for every scene, on its own moving pivot.
  part('charm')
  if(page==='check'){
    ball('e7f2ff',0,0,0,35,24,7,0,0,0,.28,1)
    for(const s of [-1,1]){
      rod('98abc0',s*30,16,0,-5,7,1.65)
      rod('c5d4e3',s*27,-17,s*12,0,7,1.15)
    }
    ball('ff694a',29,19,9,14,14,8,0,0,0,1,1)
    rod(milk,29,26,29,19,17,1.95)
    ball(milk,29,14,17,1.9)
  }else if(play){
    ball('ee9125',0,0,-2,28,28,8,0,0,0,1,1)
    ball(sun,0,0,3,27,27,7,0,0,0,1,1)
    ball('ee9928',0,0,8,21,21,4)
    for(let i=0;i<5;i++){
      const a=i*tau/5
      ball('ffe274',-sin(a)*6,cos(a)*6,12,6,10,3,a,0,0,.91)
    }
  }else if(study){
    ball('ffc64a',0,0,0,8,35,8,0,0,0,.54,1)
    ball('f07d69',0,37,0,8,8,8,0,0,0,.5)
    ball('b6cdc4',0,30,0,9,6,9,0,0,0,.5,3)
    ball('f8dbab',0,-39,0,6,10,6,0,0,0,1,0,.53)
    ball(ink,0,-47,0,2.9,5,2.9,0,0,0,1,0,.6)
  }else if(about){
    tube('ffbf36',u=>[16*cos(tau*u),18+16*sin(tau*u),0],6.5,1,40)
    rod('ffb127',0,0,0,-37,0,5.6,1)
    for(const y of [-21,-35])rod(mango,2,y,12,y,0,4.1)
  }
  scene.finish()
  function frame(t,lookX,lookY,beat,scan,entry,hit){
    const wave=sin(t*2.35),hop=sin(PI*beat),flap=sin(t*4.7)
    const root=pose(0,-5+wave*6+hop*10,0,-.04,.08+lookX*.085+scan*tau,-.055+.04*wave+.09*hop,
      1-entry*.35)
    const m={body:root}
    const travel=scan<1?scan:0
    const reach=travel||hop*.14
    m.charm=pose(164+5*wave-101*reach,64+sin(t*2.9)*10-139*reach,8+travel*134,
      .1+.14*wave,.23*flap+(play?tau*beat:reach*2), (about?-.74:study?-.52:-.3)+.14*wave,
      (1-entry*.6)*Math.min(1,(1-travel)*4))

    m.head=mul(root,pose(0,46+wave*2+hop*4,5,lookY*.115+.04*wave+.19*Math.sin(scan*PI),.08+lookX*.22,.036-wave*.056-hop*.22))
    m.beak=mul(m.head,pose(0,-18-hop*6,97))
    m.scarf=mul(root,pose(0,-30,0))
    m.tail=mul(root,pose(-60,-30,3,0,sin(t*3)*.15,.13*sin(t*3.3)-hop*.32))
    const blink=Math.max(0,1-Math.abs((t+1.3)%4.3-3.35)*8.3)
    for(const side of [-1,1]){
      const squint=side===-1&&beat>.18&&beat<.78?Math.min(1,hop*1.55):blink
      m['eye'+side]=mul(m.head,pose(side*40,6,83,0,side*.32,0,1,1-.93*squint))
      m['foot'+side]=mul(root,pose(side*34,-128+side*flap*4,17,.13-hop*.38,side*.2,side*(.11+.12*wave)))
      const spread=badge&&side===-1
      const rz=spread?-.09+flap*.22-hop*.90:side*(-1.82+.045*flap)
      m['wing'+side]=mul(root,pose(side*59,-44,spread?3:26,-.21,spread?-.02:side*-.9,rz,spread?1:.65))
    }
    m.prop=mul(root,pose(badge?61:0,badge?-74:-81+hop*7,90,-.06+.06*wave,badge?.1:-.02,(badge?-.14:0)+.055*flap+hit*.28,1+hop*.06))
    if(about)m.shackle=mul(m.prop,pose(0,hop*18,-2,0,hop*.36))
    if(study)m.paper=mul(m.prop,pose(0,0,-6,0,-.34+beat*3.8))
    if(!badge){
      for(const s of [-1,1]){
        m['wing'+s]=mul(root,pose(s*68,-51,22,.37,-s*1.60,-s*(.46+flap*.07),.76))
      }
    }
    scene.draw(m,[['head',0,0,0,91],['body',0,-50,0,70],['scarf',0,0,0,71],
      ['head',0,-8,98,19],['eye1',0,0,0,16],['eye-1',0,0,0,16],
      ['wing1',37,2,0,29],['wing-1',-37,2,0,29],['prop',0,0,0,48],
      ['foot-1',0,0,0,18],['foot1',0,0,0,18],['scarf',-65,-5,20,19],
      ['head',-40,-18,15,53],['head',40,-18,15,53]])
  }
  return {...scene,frame}
}

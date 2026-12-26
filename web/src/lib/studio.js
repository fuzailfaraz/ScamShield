// Small WebGL stage. All geometry is generated once and batched by moving joint.
// Right-handed coordinates, +Y up. Matrices are column-major.
const {sin,cos,PI}=Math
export function pose(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1,h=s){
  const a=cos(rx),b=sin(rx),c=cos(ry),d=sin(ry),e=cos(rz),f=sin(rz)
  return [e*c*s,f*c*s,-d*s,0,(e*d*b-f*a)*h,(f*d*b+e*a)*h,c*b*h,0,(e*d*a+f*b)*s,(f*d*a-e*b)*s,c*a*s,0,x,y,z,1]
}
export function mul(a,b){
  const m=[]
  for(let i=0;i<16;i++){
    const j=i&3,k=i&12
    m[i]=a[j]*b[k]+a[j+4]*b[k+1]+a[j+8]*b[k+2]+a[j+12]*b[k+3]
  }
  return m
}
const at=(m,x,y,z)=>[0,1,2].map(i=>m[i]*x+m[4+i]*y+m[8+i]*z+m[12+i])
const diff=(a,b)=>a.map((v,i)=>v-b[i])
const power=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),p)
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const unit=v=>{const d=Math.hypot(...v)||1;return v.map(x=>x/d)}
export const tau=2*PI

const vert=`
attribute vec3 pos,normal;
attribute vec4 tint;
uniform mat4 joint;
uniform vec4 blockers[14];
varying vec3 N,P;
varying vec4 color;
varying float ao;
void main(){
  vec3 p=(joint*vec4(pos,1.)).xyz;
  vec3 n=normalize(mat3(joint)*normal);
  float occ=0.;
  for(int i=0;i<14;i++){
    vec3 r=blockers[i].xyz-p;
    float size=blockers[i].w;
    float inv=inversesqrt(dot(r,r)+.01);
    float w=clamp(size*inv,0.,1.);
    float cosAngle=dot(n,r)*inv;
    occ+=max(0.,(cosAngle+.28*w))*(w*w*w);
  }
  ao=1./(1.+occ*1.14);
  P=p; N=n; color=tint;
  float w=1.-p.z/1100.;
  gl_Position=vec4(p.x/250.,p.y/200.,-p.z/360.,w);
}`
const frag=`
precision highp float;
varying vec3 N,P;
varying vec4 color;
varying float ao;
void main(){
  vec3 n=normalize(N),v=normalize(vec3(0.,0.,1100.)-P);
  vec3 key=normalize(vec3(-.56,.83,.58));
  vec3 r=reflect(-v,n);
  float view=max(0.,dot(n,v));
  float f=pow(clamp(1.-view,0.,1.),3.);
  float k=dot(key,n);
  float mainLight=smoothstep(-.63,1.,k);
  float edge=pow(max(0.,dot(n,normalize(vec3(.82,.58,-.38)))),3.);
  float sky=clamp(n.y*.5+.5,0.,1.);
  vec3 light=mix(vec3(.57,.70,.75),vec3(.72,.79,.86),sky)
               +mainLight*vec3(.36,.275,.173);
  vec3 outColor=color.rgb*light*mix(vec3(.14,.24,.24),vec3(1.),vec3(ao));
  outColor+=vec3(1.,.94,.8)*edge*.25*ao;
  outColor+=vec3(.23,.30,.29)*f*ao;
  float shine=max(0.,dot(r,key));
  if(color.a<.5){
    outColor+=pow(shine,5.)*.036*ao;
  }else if(color.a<1.5){
    outColor+=vec3(1.,.92,.8)*pow(shine,16.)*.32*ao;
    outColor+=.06*pow(shine,3.);
  }else if(color.a<2.5){
    outColor+=vec3(.09,.16,.2)*smoothstep(.18,.97,r.y)*ao;
    outColor+=pow(shine,60.)*.23;
  }else if(color.a<3.5){
    float stripe=r.y+.18*r.x;
    float h=.62+.33*smoothstep(-.3,.65,stripe)+.33*smoothstep(.35,.42,-stripe);
    outColor=color.rgb*h*ao+.58*pow(max(0.,1.-abs(stripe-.36)),7.)+.44*pow(max(0.,1.-abs(stripe+.50)),9.);
  }else outColor=color.rgb;
  gl_FragColor=vec4(outColor,1.);
}`
export function studio(canvas){
  const gl=canvas.getContext('webgl',{antialias:true,alpha:true,powerPreference:'low-power'})
  if(!gl)return
  const program=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,src)
    gl.compileShader(shader)
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  const vertices=[],indices=[],joints=[],buffers=[]
  const uniform=name=>gl.getUniformLocation(program,name)
  const transform=uniform('joint'), occluders=uniform('blockers[0]')
  function part(name){joints.push({name,first:indices.length})}
  function surface(cols,rows,fn,color,finish=0,flip=1){
    const base=vertices.length/10
    const rgb=[0,2,4].map(i=>parseInt(color.slice(i,i+2),16)/255)
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const a=i/cols,b=j/rows,u=Math.min(.9999,Math.max(.0001,a)),v=Math.min(.9999,Math.max(.0001,b))
      const e=.000025
      const du=diff(fn(u+e,v),fn(u-e,v)),dv=diff(fn(u,v+e),fn(u,v-e))
      const n=unit(cross(du,dv)).map(n=>n*flip)
      vertices.push(...fn(a,b),...n,...rgb,finish)
      const p=base+j*(cols+1)+i
      if(j&&i)indices.push(p,p-1,p-cols-2,p,p-cols-2,p-cols-1)
    }
  }
  // Smooth superellipsoids range from round feathers to soft-edged objects.
  function ball(color,x,y,z,w,h=w,d=w,roll=0,yaw=0,pitch=0,pow=1,finish=0,taper=0){
    const m=pose(x,y,z,pitch,yaw,roll)
    const steps=w+h>118?48:w+h>39?28:16
    surface(steps,steps/2,(u,v)=>{
      const a=u*tau,b=(v-.5)*PI,t=power(sin(b),pow),r=power(cos(b),pow)*(1+taper*t)
      return at(m,w*power(sin(a),pow)*r,h*t,d*power(cos(a),pow)*r)
    },color,finish)
  }
  function tube(color,fn,r,finish=0,steps=24){
    surface(14,steps,(u,v)=>{
      const a=tau*u,p=fn(v),t=unit(diff(fn(v+.00001),fn(v-.00001)))
      const x=unit(cross(t,[0,0,1])),y=cross(t,x)
      return p.map((q,i)=>q+r*(cos(a)*x[i]+sin(a)*y[i]))
    },color,finish)
  }
  function rod(c,x,y,a,b,z,r,finish=0){
    tube(c,u=>[x+(a-x)*u,y+(b-y)*u,z],r,finish,2)
    for(const [u,v] of [[x,y],[a,b]])ball(c,u,v,z,r,r,r,0,0,0,1,finish)
  }
  function seal(color,z,s,finish=0){
    // Rounded shield with a convex enamel face and a rolled lip.
    const half=[[0,57],[17,55],[48,41],[54,39],[56,32],[55,12],[51,-6],[43,-23],[32,-36],[18,-48],[5,-55],[0,-56]]
    const all=half.concat(half.slice(1,-1).reverse().map(([x,y])=>[-x,y]))
    const profile=[[0,-9],[.9,-9],[.98,-7],[1,-4],[1,0],[.985,2],[.95,3.5],[.91,4.3],[.55,5.6],[0,6]]
    function curve(points,u,loop){
      const n=points.length,l=loop?n:n-1,j=Math.floor(u*l),t=u*l-j
      const pt=k=>points[loop?(n+j+k)%n:Math.min(n-1,Math.max(0,j+k))]
      return pt(0).map((b,i)=>{
        const a=pt(-1)[i],c=pt(1)[i],d=pt(2)[i]
        return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
      })
    }
    surface(60,18,(u,v)=>{
      const [x,y]=curve(all,u,true),[k,depth]=curve(profile,v,false)
      return [x*k*s,y*k*s,z+depth]
    },color,finish,-1)
  }
  function finish(){
    if(vertices.length/10>=65536)throw Error('Too many vertices')
    for(const [target,data] of [[gl.ARRAY_BUFFER,new Float32Array(vertices)],[gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices)]]){
      const buffer=gl.createBuffer()
      buffers.push(buffer)
      gl.bindBuffer(target,buffer)
      gl.bufferData(target,data,gl.STATIC_DRAW)
    }
    for(const [name,count,offset] of [['pos',3,0],['normal',3,12],['tint',4,24]]){
      const index=gl.getAttribLocation(program,name)
      gl.vertexAttribPointer(index,count,gl.FLOAT,false,40,offset)
      gl.enableVertexAttribArray(index)
    }
    joints.forEach((j,i)=>{j.count=(joints[i+1]?.first??indices.length)-j.first})
    vertices.length=0; indices.length=0
  }
  function draw(mats,shadows){
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    const data=new Float32Array(56)
    shadows.forEach(([key,x,y,z,r],i)=>data.set([...at(mats[key],x,y,z),r],4*i))
    gl.uniform4fv(occluders,data)
    for(const {name,first,count} of joints){
      if(!mats[name])continue
      gl.uniformMatrix4fv(transform,false,mats[name])
      gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,first*2)
    }
  }
  return {surface,part,ball,rod,tube,seal,finish,draw,resize(){
    const width=Math.min(860,Math.ceil(canvas.clientWidth*Math.max(1.5,devicePixelRatio)))
    if(width>0&&width!==canvas.width){canvas.width=width;canvas.height=Math.round(width*.8)}
    gl.viewport(0,0,canvas.width,canvas.height)
  },dispose(){buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(program)}}
}

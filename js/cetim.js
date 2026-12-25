/* A passada de cetim: uma dobra de tecido atravessa os quadros e troca a peça. */
(function(){
"use strict";
var trio=document.getElementById('trio'),cv=document.getElementById('cetim');
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var gl=cv.getContext('webgl',{premultipliedAlpha:true,antialias:false});
if(!gl)return;
var V='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
var F=[
'precision highp float;varying vec2 v;uniform float uF,uAsp,uT;uniform vec4 r0,r1,r2;',
'uniform sampler2D a0,a1,a2,b0,b1,b2;',
'uniform sampler2D uS;',
'vec3 peca(sampler2D a,sampler2D b,vec4 r,float s,float desl){',
' vec2 q=(v-r.xy)/r.zw;q.x+=desl;q=clamp(q,0.,1.);',
' return s<0.?texture2D(b,q).rgb:texture2D(a,q).rgb;}',
'float dentro(vec4 r){vec2 q=(v-r.xy)/r.zw;return r.z>0.&&q.x>=0.&&q.x<=1.&&q.y>=0.&&q.y<=1.?1.:0.;}',
'void main(){',
' vec2 p=vec2(v.x*uAsp,v.y);',
' float onda=sin(v.y*3.1+uF*3.)*.028+sin(v.y*6.3-uF*4.)*.008;',
' float larg=min(.24,.42/uAsp);',
' float s=v.x+(v.y-.5)*.32/uAsp+onda-uF;',
' float d=s/larg;',
' float desl=exp(-d*d*1.4)*.06*sin(v.y*14.+uF*8.);',
' vec4 c=vec4(0.);',
' if(dentro(r0)>0.)c=vec4(peca(a0,b0,r0,s,desl),1.);',
' if(dentro(r1)>0.)c=vec4(peca(a1,b1,r1,s,desl),1.);',
' if(dentro(r2)>0.)c=vec4(peca(a2,b2,r2,s,desl),1.);',
' float somb=smoothstep(1.75,1.,d)*step(1.,d)*.36+smoothstep(-1.45,-1.,d)*step(d,-1.)*.18;',
' c.rgb*=1.-somb*c.a;if(c.a<.5)c=vec4(vec3(.16,.08,.11)*somb*.4,somb*.4);',
' float al=(1.-smoothstep(.965,1.,abs(d)))*smoothstep(0.,.09,v.y)*smoothstep(1.,.91,v.y);',
' if(al>0.){',
'  vec2 q=vec2(d*.46+.5+sin(v.y*7.+uF*5.)*.035,v.y*.92+.04+sin(d*2.6+uF*3.)*.018);',
'  vec3 t=texture2D(uS,clamp(q,0.,1.)).rgb;',
'  float prega=sin(d*4.3+sin(v.y*4.2+uF*2.)*.9);',
'  t=clamp((t-.66)*1.05+.88,0.,1.)*vec3(1.,.985,.982);',
'  t*=1.+prega*.05;',
'  t*=mix(1.,.84,smoothstep(.55,1.,abs(d)));',
'  t+=vec3(.2)*exp(-pow((abs(d)-.9)*22.,2.));',
'  c=vec4(t*al+c.rgb*(1.-al),al+c.a*(1.-al));',
' }',
' gl_FragColor=c;}'].join('\n');
function sh(t,src){var s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(s));return null}return s}
var vs=sh(gl.VERTEX_SHADER,V),fs=sh(gl.FRAGMENT_SHADER,F);if(!vs||!fs)return;
var pg=gl.createProgram();gl.attachShader(pg,vs);gl.attachShader(pg,fs);gl.linkProgram(pg);
if(!gl.getProgramParameter(pg,gl.LINK_STATUS))return;gl.useProgram(pg);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
var U=function(n){return gl.getUniformLocation(pg,n)};
var uF=U('uF'),uA=U('uAsp'),uT=U('uT'),uR=[U('r0'),U('r1'),U('r2')];
['a0','a1','a2','b0','b1','b2','uS'].forEach(function(n,i){gl.uniform1i(U(n),i)});

var imgs=[],tex=[],lenco;
function carrega(i){
  if(imgs[i])return imgs[i];
  return imgs[i]=new Promise(function(ok,no){var m=new Image();m.onload=function(){
    var t=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);
    [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(function(k){gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)});
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);tex[i]=t;ok()};m.onerror=no;m.src=i==='s'?'img/lenco.webp':'img/h/'+i+'.webp'});
}
var quadros=[].slice.call(trio.querySelectorAll('.quadro')),vaos=[],tres=false;
function mede(){
  var b=cv.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
  cv.width=Math.round(b.width*dpr);cv.height=Math.round(b.height*dpr);gl.viewport(0,0,cv.width,cv.height);
  tres=quadros[0].offsetParent!==null&&getComputedStyle(quadros[0]).display!=='none';
  vaos=(tres?quadros:[quadros[1]]).map(function(q){var r=q.firstElementChild.getBoundingClientRect();return [(r.left-b.left)/b.width,(r.top-b.top)/b.height,r.width/b.width,r.height/b.height]});
  gl.uniform1f(uA,b.width/b.height);
}
/* passo n: o que cada quadro mostra */
function indices(n){
  if(tres){var g=n%3*3;return [g,g+1,g+2]}
  var k=(1+n)%9;return [k];
}
var placas=quadros.map(function(q){return q.querySelector('.placa')});
var NOMES=['Catrina violeira','Sereia com espelho','Flores com mandala','Deusa tripla','Bruxa na lua','Sereia e lua','Fases da lua','Peixe e estrelas','Bruxa sob a lua cheia'];
function legenda(){indices(passo).forEach(function(n,i){var p=placas[tres?i:1];p.textContent=NOMES[n];p.style.opacity=1})}
var passo=0,F0=-.6,F1=1.6,frente=F0,inicio=0,rodando=false,visivel=true,relogio=0;
function desenha(de,para,f,t){
  for(var i=0;i<3;i++){
    var tem=i<vaos.length;
    gl.uniform4fv(uR[i],tem?vaos[i]:[0,0,0,0]);
    gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[de[tem?i:0]]);
    gl.activeTexture(gl.TEXTURE3+i);gl.bindTexture(gl.TEXTURE_2D,tex[para[tem?i:0]]);
  }
  gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,tex.s);
  gl.uniform1f(uF,f);gl.uniform1f(uT,t);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
}
function parado(){desenha(indices(passo),indices(passo),F0,0)}
var DUR=1700,PAUSA=3200;
function quadro(t){
  if(!inicio)inicio=t;
  var x=Math.min(1,(t-inicio)/DUR),k=x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
  desenha(indices(passo),indices(passo+1),F0+(F1-F0)*k,t/1000);
  if(x<1){requestAnimationFrame(quadro);return}
  passo++;rodando=false;parado();legenda();agenda(PAUSA);
}
function agenda(ms){
  clearTimeout(relogio);
  relogio=setTimeout(function(){
    if(!visivel||document.hidden){agenda(800);return}
    Promise.all(indices(passo).concat(indices(passo+1)).map(carrega)).then(function(){
      if(rodando)return;rodando=true;inicio=0;placas.forEach(function(p){p.style.opacity=0});requestAnimationFrame(quadro);
    });
  },ms);
}
function comeca(){
  mede();
  Promise.all(indices(0).concat('s').map(carrega)).then(function(){
    parado();legenda();trio.classList.add('gl');
    /* primeira passada: a dobra cruza os quadros já na chegada */
    rodando=true;inicio=0;
    requestAnimationFrame(function ida(t){
      if(!inicio)inicio=t;var x=Math.min(1,(t-inicio)/1600),k=1-Math.pow(1-x,2.4);
      desenha(indices(0),indices(0),F0+(F1-F0)*k,t/1000);
      if(x<1)requestAnimationFrame(ida);else{rodando=false;parado();agenda(PAUSA-800)}
    });
    for(var i=0;i<9;i++)setTimeout(carrega,900+i*150,i);
  });
}
if('IntersectionObserver' in window)new IntersectionObserver(function(e){visivel=e[0].isIntersecting}).observe(trio);
var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){mede();if(!rodando&&tex[indices(passo)[0]])Promise.all(indices(passo).map(carrega)).then(function(){parado();legenda()})},120)});
cv.addEventListener('webglcontextlost',function(){trio.classList.remove('gl');clearTimeout(relogio)});
comeca();
})();

/* Shared vector shapes. Coordinates in CSS pixels, except inside world transforms. */
const ShelfDraw=(()=>{
'use strict';
const TAU=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
function shape(c,fill,stroke,weight=1){
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=weight;c.strokeStyle=stroke;c.stroke()}
}
function box(c,x,y,w,h,r,col,stroke,weight){
 c.beginPath();c.roundRect(x,y,w,h,r);shape(c,col,stroke,weight);
}
function poly(c,coords,color,outline,size=1){
 c.beginPath();
 for(let i=0;i<coords.length;i+=2)i?c.lineTo(coords[i],coords[i+1]):c.moveTo(coords[i],coords[i+1]);
 c.closePath();shape(c,color,outline,size);
}
function line(c,coords,col,width=1){
 c.beginPath();
 for(let i=0;i<coords.length;i+=2)i?c.lineTo(coords[i],coords[i+1]):c.moveTo(coords[i],coords[i+1]);
 c.strokeStyle=col;c.lineWidth=width;c.stroke();
}
function circle(c,x,y,r,col,outline,size=1){
 if(r<=0)return;
 c.beginPath();c.arc(x,y,r,0,TAU);shape(c,col,outline,size);
}
function ellipse(c,x,y,w,h,col,outline,size=1){
 if(w<=0||h<=0)return;
 c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);shape(c,col,outline,size);
}
function fade(c,x,y,xx,yy,...col){
 const grad=c.createLinearGradient(x,y,xx,yy);
 col.forEach((q,i)=>grad.addColorStop(i/(col.length-1),q));
 return grad;
}
function type(c,s,x,y,size,colour='#172821',weight=750,align='center'){
 c.textBaseline='middle';c.textAlign=align;c.font=weight+' '+size+'px "Segoe UI",Arial,sans-serif';c.fillStyle=colour;c.fillText(s,x,y);
}
function pill(c,x,y,word,fg,bg,size=13,pad=12,outline=null){
 c.font='750 '+size+'px "Segoe UI",Arial,sans-serif';
 const w=c.measureText(word).width+2*pad,h=size+13;
 box(c,x-w/2,y-h/2,w,h,h*.5,bg,outline,outline?1.5:0);
 type(c,word,x,y-.4,size,fg);
}
function star(c,x,y,r,color='#fff',angle=0){
 c.save();c.translate(x,y);c.rotate(angle);
 poly(c,[-r,0,-r*.23,-r*.22,0,-r,r*.23,-r*.22,r,0,r*.23,r*.22,0,r,-r*.23,r*.22],color);
 c.restore();
}
function coin(c,x,y,r,s=1){
 c.save();c.translate(x,y);c.scale(Math.max(.32,Math.abs(s)),1);
 circle(c,0,1,r,'#c67512','#88451c',1);
 circle(c,0,-1,r,'#ffdd3f','#fff5bc',1.6);
 circle(c,0,-1,.66*r,'#f5a92b','#d58417',1);
 poly(c,[0,-r*.64,r*.4,-1,0,r*.46,-r*.4,-1],'#fff68b');
 c.restore();
}
function trail(c,pts,col,width=2,dots=[3,9]){
 if(pts.length<2)return;
 c.save();c.beginPath();c.moveTo(pts[0].x,pts[0].y);
 for(let i=1;i<pts.length;i++)c.lineTo(pts[i].x,pts[i].y);
 c.strokeStyle=col;c.lineWidth=width;c.setLineDash(dots);c.stroke();c.restore();
}
function confetti(c,x,y,age,amount=30,spread=170){
 const colors=['#ffcd39','#fffdf6','#ff6d59','#6953d6','#87e747','#22dae8'];
 c.save();
 c.globalAlpha*=clamp((1.4-age)/.45);
 for(let i=0;i<amount;i++){
  const theta=-Math.PI*.94+(i*.618034%1)*Math.PI*.88;
  const speed=spread*(.57+((i*41)%97)/118);
  c.save();
  c.translate(x+Math.cos(theta)*speed*age,y+Math.sin(theta)*speed*age+160*age*age);
  c.rotate(theta*2+age*8);
  box(c,-3,-5,5+i%3,8,1.3,colors[i%colors.length]);c.restore();
 }
 c.restore();
}
function effects(c,g,project,time,scale=1){
 for(const e of g.effects){
  const age=time-e.at;
  if(age<0||age>1.45)continue;
  const p=project(e);
  c.save();
  if(e.kind==='coin'&&age<1){
   const y=p.y-(e.small?59:87)*scale-age*48;
   c.globalAlpha*=clamp((1-age)*3);
   coin(c,p.x-13,y,7,Math.cos(age*7));
   type(c,'+'+e.value,p.x+5,y,14,'#fff8cb',850);
  }else if(e.kind==='land'&&age<.6){
   c.globalAlpha*=1-age/.6;
   ellipse(c,p.x,p.y+2,(10+age*80)*scale,(4+age*25)*scale,null,'#edff98',3);
   confetti(c,p.x,p.y,age,12,114*scale);
  }else if(e.kind==='stop'&&age<.6){
   c.globalAlpha*=1-age/.6;
   star(c,p.x-27*scale,p.y-16,24*scale,'#ffeb3d',age);
  }else if(e.kind==='miss'&&age<.42){
   c.globalAlpha*=1-age/.42;circle(c,p.x,p.y+16,age*51,null,'#ffe4df',2);
  }else if(e.kind==='win')confetti(c,p.x,p.y-42,age,48,238);
  c.restore();
 }
}
return {TAU,mix,clamp,shape,box,poly,line,circle,ellipse,fade,type,pill,star,coin,trail,confetti,effects};
})();

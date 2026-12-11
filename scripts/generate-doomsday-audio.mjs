// Original cinematic music, created algorithmically for Incursion.
// No samples or melodies from any film score.
import {mkdirSync,writeFileSync} from 'node:fs';
const rate=22050, tempo=76, beat=60/tempo, bars=8;
const count=Math.round(rate*beat*4*bars), data=new Float64Array(count);
const tau=2*Math.PI;
let seed=72931;
const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296*2-1;};
const chords=[[38,45,53,57],[34,41,50,53],[31,38,46,50],[33,40,49,55],[38,45,53,57],[36,43,51,55],[34,41,50,53],[33,40,49,55]];
const hz=m=>440*2**((m-69)/12);
function mix(start,dur,fn){
 const n=Math.round(dur*rate), offset=Math.round(start*rate);
 for(let i=0;i<n;i++) data[(offset+i)%count]+=fn(i/rate,i/n);
}
function tone(start,dur,midi,level,kind,attack=.08){
 const f=hz(midi);
 mix(start,dur,(t,p)=>{
   const e=Math.min(1,t/attack)*Math.min(1,(dur-t)/Math.min(.55,dur*.35));
   const ph=tau*f*t;
   const wobble=.92+.08*Math.sin(tau*4.1*t);
   let wave;
   if(kind==='brass') wave=.68*Math.sin(ph)+.20*Math.sin(2*ph+.2*Math.sin(tau*3*t))+.09*Math.sin(3*ph)+.035*Math.sin(4*ph);
   else if(kind==='choir') wave=.55*Math.sin(ph)+.22*Math.sin(ph*1.004)+.13*Math.sin(ph*2)+.06*Math.sin(ph*3);
   else if(kind==='string') wave=.62*Math.sin(ph)+.20*Math.sin(ph*1.006)+.10*Math.sin(ph*2)+.05*Math.sin(ph*3);
   else wave=Math.sin(ph)+.12*Math.sin(2*ph);
   return wave*e*wobble*level;
 });
}
function drum(start,level,small=false){
 let low=0;
 mix(start,small?.37:1.12,(t)=>{
   low=low*.84+random()*.16;
   const env=(1-Math.exp(-t*120))*Math.exp(-t*(small?10:4.8));
   const phase=tau*(40*t+52*(1-Math.exp(-t*8))/8);
   return (Math.sin(phase)*.8+low*.65)*env*level;
 });
}
for(let b=0;b<bars;b++){
 const chord=chords[b],t=b*4*beat;
 tone(t,4.25*beat,chord[0]-12,.13,'bass',.35);
 chord.forEach((n,i)=>{
   tone(t,4.35*beat,n,.05,'brass',.35);
   if(i>0)tone(t+.05,4.1*beat,n+12,.035,'choir',.5);
 });
 for(let k=0;k<8;k++){
   if(k===0||k===4)drum(t+k*beat/2,k===0?.24:.16);
   if(k===3||k===7)drum(t+k*beat/2,.09,true);
   tone(t+k*beat/2,beat*.46,chord[k===6?1:0]+12,.075,'string',.025);
 }
 const melody=[69,65,62,64,69,67,65,61];
 tone(t+beat,beat*2.65,melody[b],.058,'brass',.22);
 if(b%2===1)tone(t+beat*2.5,beat*1.4,melody[b]-12,.037,'choir',.12);
}
const peak=data.reduce((a,x)=>Math.max(a,Math.abs(x)),.001);
const wav=Buffer.alloc(44+count*2);
wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVE',8);wav.write('fmt ',12);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(count*2,40);
for(let i=0;i<count;i++)wav.writeInt16LE(Math.round(Math.tanh(data[i]/peak*1.45)*30000),44+i*2);
mkdirSync('public/audio',{recursive:true});
writeFileSync('public/audio/sovereign-doomsday-v1.wav',wav);
console.log('Generated original Doomsday loop:',(count/rate).toFixed(2),'s;',wav.length,'bytes');

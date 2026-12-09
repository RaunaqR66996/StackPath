const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),{performance}=require('perf_hooks');
const source=fs.readFileSync(process.argv[2]||'StackPath_V35.html','utf8').split('<script>')[1].split('/* Interface */')[0];
const ctx=vm.createContext({performance});vm.runInContext(source,ctx);
const L=1200,W=1000,H=1800;
function measure(pallets,boxes){
 const items=new Map(boxes.map(b=>[b[0],b])),seen=new Set(),stats=[];
 for(const p of pallets){
  let vol=0,height=0,weight=0,wx=0,wy=0,inversions=0,minSupport=1,multi=0,reach=0;
  for(let i=0;i<p.length;i++){
   const [id,x,y,z,l,w,h]=p[i],orig=items.get(id);
   assert(orig&&!seen.has(id));seen.add(id);assert(h===orig[3]&&((l===orig[1]&&w===orig[2])||(l===orig[2]&&w===orig[1])));
   assert(x>=-1e-6&&y>=-1e-6&&z>=-1e-6&&x+l<=L+1e-6&&y+w<=W+1e-6&&z+h<=H+1e-6);
   let support=0,contacts=0;
   for(let j=0;j<p.length;j++){if(j===i)continue;const [aid,ax,ay,az,al,aw,ah]=p[j];const ox=Math.max(0,Math.min(x+l,ax+al)-Math.max(x,ax)),oy=Math.max(0,Math.min(y+w,ay+aw)-Math.max(y,ay));
    if(ox*oy>1e-7){assert(Math.min(z+h,az+ah)-Math.max(z,az)<=1e-6);
     if(j<i&&az>=z+h-1e-6)reach++;
     if(Math.abs(az+ah-z)<1e-6){support+=ox*oy;contacts++;if(orig[4]>items.get(aid)[4]+1e-9)inversions++;}
    }
   }
   if(z>1e-6){minSupport=Math.min(minSupport,support/(l*w));if(contacts>1)multi++;}
   vol+=l*w*h;height=Math.max(height,z+h);weight+=orig[4];wx+=orig[4]*(x+l/2);wy+=orig[4]*(y+w/2);
  }
  stats.push({count:p.length,vol,height,weight,offset:Math.hypot(wx/weight-L/2,wy/weight-W/2),inversions,minSupport,multi,reach});
 }
 assert.equal(seen.size,boxes.length);
 return {pallets:pallets.length,fill:stats.reduce((s,p)=>s+p.vol/(L*W*H),0)/stats.length,firstFill:stats[0].vol/(L*W*H),firstPlaced:stats[0].count/boxes.length,bestFill:Math.max(...stats.map(p=>p.vol/(L*W*H))),maxHeight:Math.max(...stats.map(p=>p.height)),offset:stats.reduce((s,p)=>s+p.offset,0)/stats.length,inversions:stats.reduce((s,p)=>s+p.inversions,0),minSupport:Math.min(...stats.map(p=>p.minSupport)),multi:stats.reduce((s,p)=>s+p.multi,0),reach:stats.reduce((s,p)=>s+p.reach,0),overweight:stats.filter(p=>p.weight>1000+1e-8).length,details:stats};
}
const cfg={L,W,H,gap:0,tieHi:false,hi:10,optimization:'configured',autoOrientation:0,mixed:true};
const rows=fs.readFileSync('inputs.jsonl','utf8').trim().split('\n').map(JSON.parse);
for(const row of rows){
 const m=row.boxes.map(([id,l,w,h,weight])=>({sku:String(id),cases:1,units:1,pack:1,dims:[l,w,h],weight,hi:null,ti:null,masterWeight:null,estimated:false}));
 const t=performance.now(),ps=ctx.plan(m,cfg),ms=performance.now()-t;
 const sp=ps.map(p=>p.boxes.map(b=>[Number(b.sku),b.x,b.y,b.z,b.l,b.w,b.h]));
 const out={n:row.n,seed:row.seed,stackpath:{ms,...measure(sp,row.boxes)},native:{ms:row.native.ms,...measure(row.native.pallets,row.boxes)},aligned:{ms:row.aligned.ms,...measure(row.aligned.pallets,row.boxes)},strict:{ms:row.strict.ms,...measure(row.strict.pallets,row.boxes)}};
 fs.appendFileSync('results.jsonl',JSON.stringify(out)+'\n');fs.appendFileSync('stackpath_layouts.jsonl',JSON.stringify({n:row.n,seed:row.seed,pallets:sp})+'\n');
 if(row.seed%5===0)console.log(row.n,row.seed,ms.toFixed(0),out.stackpath.pallets,out.aligned.pallets);
}

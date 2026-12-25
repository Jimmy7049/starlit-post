// One-hand foreground silhouette, mirrored square input. Never store a camera frame outside this session.
export function outline(frame,background){
 const n=112,mask=new Uint8Array(n*n),queue=new Int32Array(n*n);
 let total=0;
 for(let i=0;i<mask.length;i++){
  const j=i*4,dr=frame[j]-background[j],dg=frame[j+1]-background[j+1],db=frame[j+2]-background[j+2];
  if(Math.abs(dr)+Math.abs(dg)+Math.abs(db)>105||Math.abs(dr-dg)+Math.abs(dg-db)>54){mask[i]=1;total++}
 }
 if(total>n*n*.52)return 'reset';
 if(total<160)return null;
 let best=180,points=null;
 for(let i=0;i<mask.length;i++){
  if(!mask[i])continue;
  let end=1;queue[0]=i;mask[i]=0;
  for(let k=0;k<end;k++){
   const a=queue[k];
   for(const b of [a-1,a+1,a-n,a+n]){
    if(mask[b]&&Math.abs(b%n-a%n)<=1){mask[b]=0;queue[end++]=b}
   }
  }
  if(end>best){best=end;points=queue.slice(0,end)}
 }
 if(!points)return null;
 let top=n,bottom=0;
 mask.fill(0);
 for(const p of points){const y=p/n|0;top=Math.min(top,y);bottom=Math.max(bottom,y);mask[p]=1}
 if(top<2||bottom-top<17)return null;
 let palm=0,cy=0,cx=0;
 const rows=[];
 for(let y=top;y<=bottom;y++){
  let runs=0,len=0,sum=0,count=0;
  for(let x=0;x<n;x++){
   if(mask[y*n+x]){len++;count++;sum+=x;if(len===2)runs++}else len=0
  }
  rows[y]={runs,count,x:sum/Math.max(1,count)};
  if(count>palm){palm=count;cy=y;cx=rows[y].x}
 }
 if(palm<14||palm>65||cx<9||cx>103)return null;
 if(cy-top<5&&rows[bottom].count>palm*.82)return null;
 // Count separated fingers above the first broad band of the palm.
 const votes=[0,0,0,0];let base=cy;
 for(let y=top;y<cy;y++){
  const {runs,count}=rows[y];
  if(count>=palm*.77&&runs===1){base=y;break}
  if(count>=5)votes[Math.min(3,runs)]++
 }
 const height=base-top;
 const sign=votes[3]>=3?'open':votes[2]>=4&&height>palm*.39?'victory':
   height<palm*.34&&votes[2]<3&&bottom-top>palm*.64?'fist':'rest';
 const open=sign==='open',v=sign==='victory';
 return {local:true,x:cx/n,y:Math.min(.74,(base+palm*.36)/n),angle:0,width:palm/n*.65,sign,tilt:0,thumb:open?1:0,separation:open ? .9 : .35,fingers:[+(open||v),+(open||v),+open,+open]}
}

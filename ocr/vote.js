// No rubric, language-model completion or answer key. Choose a representative
// line by edit distance, then align independent image transforms to that line.
export function combine(readings){
 const cols=readings.map(tokens=>tokens.filter(t=>t.char.trim()));
 function align(a,b){
  const grid=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));
  for(let i=0;i<=a.length;i++)grid[i][0]=i;
  for(let j=0;j<=b.length;j++)grid[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)
   grid[i][j]=Math.min(grid[i-1][j]+1,grid[i][j-1]+1,grid[i-1][j-1]+Number(a[i-1].char!==b[j-1].char));
  const cells=Array(a.length).fill(null);
  let i=a.length,j=b.length;
  while(i||j){
   if(i&&j&&grid[i][j]===grid[i-1][j-1]+Number(a[i-1].char!==b[j-1].char))cells[--i]=b[--j];
   else if(i&&grid[i][j]===grid[i-1][j]+1)i--;
   else j--;
  }
  return {cells,distance:grid[a.length][b.length]};
 }
 const rank=cols.map((a,i)=>{
  const pairs=cols.map(b=>align(a,b));
  const mean=a.reduce((s,t)=>s+t.prob,0)/Math.max(1,a.length);
  return {i,pairs,cost:pairs.reduce((s,x)=>s+x.distance,0)-mean};
 }).sort((a,b)=>a.cost-b.cost)[0];
 const flags=[];
 let text='',at=0;
 for(const token of readings[rank.i]){
  if(!token.char.trim()){if(text&&!text.endsWith(' '))text+=' ';continue}
  const cells=rank.pairs.map(p=>p.cells[at]);at++;
  const votes=new Map(),others=new Map();
  for(const t of cells){
   if(!t)continue;
   const v=votes.get(t.char)||{n:0,total:0};
   v.n++;v.total+=t.prob;votes.set(t.char,v);
   for(const [char,prob] of t.alt)others.set(char,(others.get(char)||0)+prob);
  }
  const choices=[...votes].sort((a,b)=>b[1].n-a[1].n||b[1].total-a[1].total);
  const [char,v]=choices[0][1].n>cells.length/2?choices[0]:[token.char,votes.get(token.char)];
  const avg=v.total/v.n;
  const alt=[...others].filter(([c])=>c!==char&&/[가-힣A-Za-z0-9]/.test(c)).sort((a,b)=>b[1]-a[1]);
  const other=(alt[0]?.[1]||0)/cells.length;
  if(/[가-힣A-Za-z0-9]/.test(char)&&(avg<.78||v.n/cells.length<=.67||other>.11||(v.n<cells.length&&avg<.82))){
   const suggestions=[...choices.map(x=>x[0]),...alt.filter(([,p])=>p>.025*cells.length).map(x=>x[0])];
   flags.push({start:text.length,end:text.length+char.length,alts:[...new Set(suggestions)].filter(c=>c!==char&&/^[가-힣a-zA-Z0-9]$/.test(c)).slice(0,3)});
  }
  text+=char;
 }
 return {text:text.trimEnd(),flags};
}

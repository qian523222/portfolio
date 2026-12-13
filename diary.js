const records=[[5650.0, 8.8, 6.0], [14477.0, 11.18, 6.5], [7827.0, 13.08, 6.0], [4465.0, 10.65, 5.0], [2947.0, 11.63, 4.0], [12434.0, 9.5, 7.0], [3908.0, 9.51, 5.0], [12523.0, 8.11, 6.5], [6399.0, 11.61, 5.0], [3885.0, 10.68, 5.0], [6663.0, 12.81, 5.0], [4179.0, 13.28, 4.0], [6383.0, 10.26, 5.0], [3576.0, 9.95, 5.0], [6201.0, 7.1, 6.0], [23305.0, 11.16, 7.0], [10438.0, 9.56, 7.0], [362.0, 11.21, 3.0], [9457.0, 10.56, 6.0], [9485.0, 7.93, 7.0], [4481.0, 7.86, 5.0], [6825.0, 10.36, 6.0], [5284.0, 12.56, 5.0], [5028.0, 12.23, 5.0], [3627.0, 13.4, 4.0], [10398.0, 11.68, 5.5], [8034.0, 10.56, 6.5], [4393.0, 8.5, 5.5], [10168.0, 7.75, 7.0], [13180.0, 8.28, 6.5]];
const dates=Array.from({length:30},(_,i)=>new Date(Date.UTC(2026,2,i+1)))
const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const cal=document.getElementById('calendar')
cal.innerHTML=days.map(d=>'<span>'+d+'</span>').join('')
const fmt=n=>n.toLocaleString('en-IE')
const avg=a=>a.reduce((s,n)=>s+n,0)/a.length
const mood=records.map(r=>r[2])
const describeDay=i=>days[dates[i].getUTCDay()]+' '+(i+1)+' Mar'
records.forEach(([steps,time,score],i)=>{
 const btn=document.createElement('button')
 btn.textContent=i+1
 btn.style.setProperty('--shade','hsl(231 73% '+(94-(score-3)*13)+'%)')
 btn.style.setProperty('--ink',score>=5.5?'white':'#152159')
 btn.setAttribute('aria-label',describeDay(i)+', mood '+score+' out of 7')
 btn.onclick=()=>chooseDay(i)
 cal.append(btn)
})
function graph(id,col,xmin,xmax,ticks,unit){
 const x=records.map(r=>r[col]),mx=avg(x),my=avg(mood)
 const xx=x.reduce((s,n)=>s+(n-mx)**2,0),yy=mood.reduce((s,n)=>s+(n-my)**2,0)
 const xy=x.reduce((s,n,i)=>s+(n-mx)*(mood[i]-my),0)
 const r=xy/Math.sqrt(xx*yy)
 const X=v=>34+290*(v-xmin)/(xmax-xmin),Y=v=>229-(v-3)*47
 const line=v=>Y(my+xy/xx*(v-mx))
 const plot=document.getElementById(id)
 plot.querySelector('b').textContent='r = '+(r>0?'+':'−')+Math.abs(r).toFixed(3)
 plot.querySelector('svg').innerHTML='<text x="34" y="16">Mood / 7</text>'+
 [3,4,5,6,7].map(v=>'<path stroke="#bfc6df" d="M34 '+Y(v)+'h290"/><text x="13" y="'+(Y(v)+4)+'">'+v+'</text>').join('')+
 ticks.map(v=>'<text text-anchor="middle" x="'+X(v)+'" y="253">'+(col?v:v===0?0:v/1000+'k')+'</text>').join('')+
 '<text x="324" y="278" text-anchor="end">'+unit+'</text><path d="M'+X(Math.min(...x))+' '+line(Math.min(...x))+' L'+X(Math.max(...x))+' '+line(Math.max(...x))+'" stroke="#434965" stroke-width="1.5" stroke-dasharray="4 4"/>'+
 x.map((v,i)=>'<circle cx="'+X(v)+'" cy="'+Y(mood[i])+'" data-i="'+i+'"><title>'+describeDay(i)+' · '+fmt(v)+' '+unit+' · Mood '+mood[i]+'</title></circle>').join('')
 plot.querySelectorAll('circle').forEach(c=>c.onclick=()=>chooseDay(+c.dataset.i))
}
function chooseDay(i){
 cal.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 document.querySelectorAll('.plots svg').forEach(svg=>{
 let active
 svg.querySelectorAll('circle').forEach(c=>{
 const on=+c.dataset.i===i
 if(on)active=c
 c.setAttribute('r',on?7:4.7);c.setAttribute('fill',on?'#ad3b1a':'#233cceb0');c.setAttribute('stroke',on?'white':'none')
 })
 svg.append(active)
 })
 const [steps,t,m]=records[i]
 document.getElementById('selected').innerHTML=[['Selected date',describeDay(i)],['Steps',fmt(steps)],['Screen time',t.toFixed(2)+' h'],['Mood',m+' / 7']].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')
}
graph('walk',0,0,25000,[0,5000,10000,15000,20000,25000],'steps')
graph('screen',1,7,14,[7,9,11,13,14],'hours')
chooseDay(17)

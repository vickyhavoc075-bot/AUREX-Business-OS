const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const toast = (message) => { const el=$("#toast"); el.textContent=message; el.classList.add("show"); clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove("show"),2400); };

const seedTransactions = [
 {id:"INV-2048",name:"Northstar Retail",date:"Dec 13, 2026",type:"Receivable",amount:240000,status:"Due soon"},
 {id:"BILL-0982",name:"Vertex Supplies",date:"Dec 15, 2026",type:"Payable",amount:86500,status:"Upcoming"},
 {id:"INV-2039",name:"Bluepeak Systems",date:"Dec 08, 2026",type:"Receivable",amount:125000,status:"Overdue"},
 {id:"INV-2032",name:"Aster Digital",date:"Dec 05, 2026",type:"Receivable",amount:98000,status:"Overdue"},
 {id:"BILL-0976",name:"Metro Logistics",date:"Dec 18, 2026",type:"Payable",amount:131900,status:"Upcoming"},
 {id:"INV-2024",name:"Cedar & Co.",date:"Dec 20, 2026",type:"Receivable",amount:172000,status:"Upcoming"}
];
let transactions = [...seedTransactions];
let clients = [{name:"Northstar Retail",type:"Retail partner",outstanding:240000},{name:"Bluepeak Systems",type:"Technology",outstanding:125000},{name:"Aster Digital",type:"Professional services",outstanding:98000},{name:"Cedar & Co.",type:"Retail partner",outstanding:172000},{name:"Vertex Supplies",type:"Supplier",outstanding:0},{name:"Metro Logistics",type:"Logistics",outstanding:0}];
let approvals = [
 {title:"Send payment reminder",desc:"Prepare a reminder for Bluepeak Systems · INV-2039",state:"Pending"},
 {title:"Schedule supplier payment",desc:"Prepare payment of ₹86,500 to Vertex Supplies",state:"Pending"},
 {title:"Flag overdue invoice",desc:"Add an overdue follow-up task for Aster Digital",state:"Pending"}
];
let activity = [];
const money = n => "₹"+Math.round(n).toLocaleString("en-IN");
const escapeHtml = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function go(page){
 $$(".page").forEach(p=>p.classList.toggle("active-page",p.id==="page-"+page));
 $$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
 $("#crumbPage").textContent=page.charAt(0).toUpperCase()+page.slice(1);
 $("#sidebar").classList.remove("open");
 if(page==="finance") renderTransactions();
 if(page==="clients") renderClients();
 if(page==="approvals") renderApprovals();
}
$$(".nav-item").forEach(b=>b.addEventListener("click",()=>go(b.dataset.page)));
$$("[data-goto]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.goto)));
$("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#themeToggle").addEventListener("click",()=>{document.body.classList.toggle("dark");drawChart();drawGlobe();});

function renderTransactions(){
 const q=($("#transactionSearch")?.value||"").toLowerCase();
 $("#transactionTable").innerHTML=transactions.filter(t=>(t.name+t.id+t.type).toLowerCase().includes(q)).map(t=>`<tr><td><strong>${escapeHtml(t.id)}</strong></td><td>${escapeHtml(t.name)}</td><td>${escapeHtml(t.date)}</td><td>${escapeHtml(t.type)}</td><td>${money(t.amount)}</td><td><span class="tag ${t.status==="Overdue"?"red-tag":t.status==="Due soon"?"amber-tag":"blue-tag"}">${escapeHtml(t.status)}</span></td></tr>`).join("");
}
$("#transactionSearch").addEventListener("input",renderTransactions);
$("#addTransaction").addEventListener("click",()=>{const name=prompt("Transaction description or client name:");if(!name)return;const amount=Number(prompt("Amount in INR:","25000"));if(!Number.isFinite(amount)||amount<=0)return toast("Enter a valid amount.");transactions.unshift({id:"DEMO-"+Date.now().toString().slice(-5),name,date:"Today",type:"Receivable",amount,status:"Upcoming"});renderTransactions();toast("Demo transaction added.");});
function renderClients(){
 $("#clientGrid").classList.remove("hidden");$("#clientDetail").classList.add("hidden");
 $("#clientGrid").innerHTML=clients.map((c,i)=>`<article class="client-card" data-client="${i}"><div class="eyebrow">${escapeHtml(c.type)}</div><h3>${escapeHtml(c.name)}</h3><p>Client workspace · View details →</p><strong>${money(c.outstanding)}</strong><small>Outstanding balance</small></article>`).join("");
 $$(".client-card").forEach(card=>card.addEventListener("click",()=>openClient(Number(card.dataset.client))));
}
function openClient(i){const c=clients[i];$("#clientGrid").classList.add("hidden");$("#clientDetail").classList.remove("hidden");$("#clientTitle").textContent=c.name;$("#clientMeta").textContent=c.type+" · Client workspace";$("#clientOutstanding").textContent=money(c.outstanding);$("#clientNotes").innerHTML="";}
$("#backClients").addEventListener("click",renderClients);
$("#addClient").addEventListener("click",()=>{const name=prompt("New client name:");if(!name)return;clients.push({name,type:"New client",outstanding:0});renderClients();toast("Demo client added.");});
$("#saveNote").addEventListener("click",()=>{const note=$("#clientNote").value.trim();if(!note)return toast("Write a note first.");$("#clientNotes").insertAdjacentHTML("afterbegin",`<p class="document-row">${escapeHtml(note)}</p>`);$("#clientNote").value="";toast("Note added to this demo workspace.");});

function renderApprovals(){
 $("#approvalCount").textContent=approvals.filter(a=>a.state==="Pending").length;
 $("#approvalList").innerHTML=approvals.map((a,i)=>`<article class="approval-card"><span class="activity-icon amber-icon">◷</span><div class="approval-copy"><h3>${escapeHtml(a.title)}</h3><p>${escapeHtml(a.desc)}</p></div><span class="tag ${a.state==="Pending"?"amber-tag":"green-tag"}">${a.state}</span>${a.state==="Pending"?`<div class="approval-actions"><button class="approve" data-approve="${i}">Approve</button><button class="reject" data-reject="${i}">Reject</button></div>`:""}</article>`).join("");
 $$("[data-approve]").forEach(b=>b.addEventListener("click",()=>{const a=approvals[Number(b.dataset.approve)];a.state="Approved";activity.unshift("Approved: "+a.title);renderApprovals();renderActivity();toast("Approved in demo. No external action was executed.");}));
 $$("[data-reject]").forEach(b=>b.addEventListener("click",()=>{const a=approvals[Number(b.dataset.reject)];a.state="Rejected";activity.unshift("Rejected: "+a.title);renderApprovals();renderActivity();toast("Request rejected.");}));
}
function renderActivity(){if(!activity.length)return;$("#activityList").innerHTML=activity.slice(0,5).map(x=>`<div class="activity-item"><span class="activity-icon green-icon">✓</span><div><strong>${escapeHtml(x)}</strong><small>Approval centre · just now</small></div><span class="activity-label">You</span></div>`).join("")+$("#activityList").innerHTML;}
$("#thresholdSlider").addEventListener("input",e=>{$("#thresholdValue").textContent=money(Number(e.target.value));});
$("#paymentSlider").addEventListener("input",e=>{const n=Number(e.target.value);$("#paymentRate").textContent=n+"%";$("#paymentScore").textContent=n;$("#paymentAdvice").textContent=n>=80?"Collection outlook is positive. Follow up on the 3 overdue invoices.":n>=60?"Collection outlook is moderate. Prioritise overdue customer follow-ups.":"Collection risk is elevated. Review overdue invoices and expected receipts.";});
$("#documentInput").addEventListener("change",e=>{const files=[...e.target.files];if(!files.length)return;const list=$("#documentList");if(list.querySelector(".empty-state"))list.innerHTML="";files.forEach(f=>{const row=document.createElement("div");row.className="document-row";row.innerHTML=`<span>▤ ${escapeHtml(f.name)}</span><span>${(f.size/1024).toFixed(1)} KB · Selected locally</span>`;list.appendChild(row);});toast("Files selected in this browser only; not uploaded.");});
$("#saveSettings").addEventListener("click",()=>toast("Demo preferences saved for this session."));
$("#exportBtn").addEventListener("click",()=>{const rows=[["Metric","Value"],["Total cash","2480000"],["Revenue","1842500"],["Receivables","635000"],["Expenses","918200"]];const csv=rows.map(r=>r.join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="aurex-overview-demo.csv";a.click();URL.revokeObjectURL(a.href);toast("Overview CSV exported.");});
$("#chartDetails").addEventListener("click",()=>go("finance"));
$("#chartMenu").addEventListener("click",()=>toast("Choose a metric and period to explore the chart."));
$("#kpiPeriod").addEventListener("change",e=>toast("KPI period changed to "+e.target.value+" (sample data)."));
let metric="cash";
$$("[data-metric]").forEach(b=>b.addEventListener("click",()=>{$$("[data-metric]").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");metric=b.dataset.metric;drawChart();}));
$("#chartRange").addEventListener("change",drawChart);

function drawChart(){
 const canvas=$("#financeChart"),ctx=canvas.getContext("2d"),rect=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
 canvas.width=Math.max(1,rect.width*dpr);canvas.height=Math.max(1,rect.height*dpr);ctx.scale(dpr,dpr);
 const w=rect.width,h=rect.height, dark=document.body.classList.contains("dark"),grid=dark?"#2b394b":"#edf0f5",muted=dark?"#9ba8bb":"#99a3b2";
 const datasets={cash:[15,18,17,22,20,25,23,28,26,31,29,35],revenue:[9,12,11,15,14,17,19,18,22,24,23,27],expenses:[8,9,10,9,12,11,13,12,14,13,15,14],profit:[2,3,1,6,2,6,6,8,8,11,8,13]};
 const values=datasets[metric],count=Number($("#chartRange").value),data=values.slice(-count),pad={l:34,r:10,t:12,b:25},cw=w-pad.l-pad.r,ch=h-pad.t-pad.b;
 ctx.font="9px system-ui";ctx.fillStyle=muted;ctx.strokeStyle=grid;ctx.lineWidth=1;
 for(let i=0;i<4;i++){const y=pad.t+i*ch/3;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke();ctx.fillText(String(40-i*10),2,y+3);}
 const max=Math.max(...data)*1.18,min=0,points=data.map((v,i)=>({x:pad.l+(data.length===1?0:i*cw/(data.length-1)),y:pad.t+ch-(v-min)/(max-min)*ch,v}));
 const grad=ctx.createLinearGradient(0,pad.t,0,h);grad.addColorStop(0,"rgba(52,120,246,.20)");grad.addColorStop(1,"rgba(52,120,246,0)");
 ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.lineTo(points.at(-1).x,pad.t+ch);ctx.lineTo(points[0].x,pad.t+ch);ctx.closePath();ctx.fillStyle=grad;ctx.fill();
 ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle="#3478f6";ctx.lineWidth=2.5;ctx.lineJoin="round";ctx.stroke();
 ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(points.at(-1).x,points.at(-1).y);ctx.lineTo(w-pad.r,pad.t+ch*.18);ctx.strokeStyle="#a8bee7";ctx.lineWidth=1.5;ctx.stroke();ctx.setLineDash([]);
 points.forEach((p,i)=>{ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();ctx.strokeStyle="#3478f6";ctx.lineWidth=2;ctx.stroke();ctx.fillStyle=muted;ctx.font="8px system-ui";ctx.textAlign="center";ctx.fillText(["Jul","Aug","Sep","Oct","Nov","Dec"].slice(-count)[i]||"",p.x,h-5);});
 canvas._points=points;canvas._plot={pad,ch};
 $("#chartTotal").innerHTML=(metric==="cash"?"₹24.8L":metric==="revenue"?"₹18.4L":metric==="expenses"?"₹9.1L":"₹9.2L")+` <small>${metric} · demo</small>`;
 canvas.onmousemove=e=>{const r=canvas.getBoundingClientRect(),x=e.clientX-r.left;const nearest=points.reduce((a,b)=>Math.abs(b.x-x)<Math.abs(a.x-x)?b:a);const tip=$("#chartTooltip");tip.style.display="block";tip.style.left=Math.min(w-100,Math.max(0,nearest.x+8))+"px";tip.style.top=Math.max(0,nearest.y-25)+"px";tip.textContent="₹"+(nearest.v*100000).toLocaleString("en-IN")+" · sample";};
 canvas.onmouseleave=()=>$("#chartTooltip").style.display="none";
 canvas.onclick=e=>{const r=canvas.getBoundingClientRect(),x=e.clientX-r.left;const p=points.reduce((a,b)=>Math.abs(b.x-x)<Math.abs(a.x-x)?b:a);$("#chartHint").textContent="Selected period value: ₹"+(p.v*100000).toLocaleString("en-IN")+" (sample)";};
}
function drawGlobe(){
 const c=$("#globe"),ctx=c.getContext("2d"),w=c.width,h=c.height;ctx.clearRect(0,0,w,h);
 const cx=w/2,cy=h/2-2,r=83,t=Date.now()/6000;
 const grad=ctx.createRadialGradient(cx-28,cy-32,5,cx,cy,r);grad.addColorStop(0,"#263b5c");grad.addColorStop(.7,"#101a2b");grad.addColorStop(1,"#080e18");
 ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle=grad;ctx.fill();
 ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
 for(let lat=-1.2;lat<=1.21;lat+=.35){ctx.beginPath();for(let i=0;i<=100;i++){const lon=i/100*Math.PI*2+t, x=cx+r*Math.cos(lat)*Math.cos(lon),y=cy+r*Math.sin(lat);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.strokeStyle="rgba(115,161,225,.32)";ctx.lineWidth=.7;ctx.stroke();}
 for(let lon=0;lon<Math.PI;lon+=Math.PI/8){ctx.beginPath();for(let i=0;i<=100;i++){const lat=-Math.PI/2+i/100*Math.PI,a=lon+t,x=cx+r*Math.cos(lat)*Math.cos(a),y=cy+r*Math.sin(lat);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.strokeStyle="rgba(115,161,225,.28)";ctx.lineWidth=.7;ctx.stroke();}
 ctx.restore();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle="rgba(104,157,239,.65)";ctx.lineWidth=1.2;ctx.stroke();
 for(let i=0;i<14;i++){const a=i*2.399+t*1.5,rr=35+(i*17)%47,x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr*.72;ctx.beginPath();ctx.arc(x,y,1.4,0,Math.PI*2);ctx.fillStyle="#8bb8ff";ctx.fill();}
}
function animateGlobe(){drawGlobe();requestAnimationFrame(animateGlobe);}
function renderActivity(){ }
renderTransactions();renderClients();renderApprovals();drawChart();animateGlobe();window.addEventListener("resize",drawChart);

const invoices = [
  {id:"INV-1001",customer:"GreenLeaf Retail",amount:85000,due:"2026-08-05",late:17},
  {id:"INV-1002",customer:"Metro Foods",amount:42000,due:"2026-08-12",late:10},
  {id:"INV-1003",customer:"Sunrise Traders",amount:125000,due:"2026-07-20",late:33},
  {id:"INV-1004",customer:"BlueSky Services",amount:18000,due:"2026-08-18",late:4},
  {id:"INV-1005",customer:"Prime Distributors",amount:76000,due:"2026-07-28",late:25},
  {id:"INV-1006",customer:"Urban Mart",amount:31000,due:"2026-08-20",late:2}
];

function risk(i){
  if(i.late >= 25 || i.amount >= 100000) return "High";
  if(i.late >= 10 || i.amount >= 50000) return "Medium";
  return "Low";
}
function priority(i){
  const r = risk(i);
  const score = Math.min(99, Math.round(i.late*1.6 + i.amount/5000 + (r==="High"?20:r==="Medium"?10:0)));
  return score;
}
function money(n){return "₹"+n.toLocaleString("en-IN")}
function render(){
  const q=document.getElementById("search").value.toLowerCase();
  const rf=document.getElementById("riskFilter").value;
  const list=invoices.filter(i=>(i.id.toLowerCase().includes(q)||i.customer.toLowerCase().includes(q))&&(rf==="All"||risk(i)===rf));
  document.getElementById("invoiceBody").innerHTML=list.map(i=>`
    <tr>
      <td>${i.id}</td><td>${i.customer}</td><td>${money(i.amount)}</td><td>${i.due}</td>
      <td>${i.late}</td><td><span class="badge ${risk(i).toLowerCase()}">${risk(i)}</span></td>
      <td class="priority">${priority(i)}/100</td>
      <td><button onclick="generate('${i.id}')">Generate</button></td>
    </tr>`).join("");
  updateStats();
}
function updateStats(){
  const outstanding=invoices.reduce((s,i)=>s+i.amount,0);
  const high=invoices.filter(i=>risk(i)==="High");
  const potential=invoices.filter(i=>priority(i)>=55).reduce((s,i)=>s+i.amount,0);
  document.getElementById("outstanding").textContent=money(outstanding);
  document.getElementById("overdue").textContent=invoices.length;
  document.getElementById("risk").textContent=high.length;
  document.getElementById("potential").textContent=money(potential);
}
function generate(id){
  const i=invoices.find(x=>x.id===id);
  const urgency=risk(i)==="High"?"high priority":"priority";
  document.getElementById("message").value=
`Subject: Friendly payment reminder – ${i.id}

Hello ${i.customer} team,

This is a friendly reminder that invoice ${i.id} for ${money(i.amount)} is ${i.late} days overdue. We would appreciate it if you could arrange the payment at your earliest convenience.

If payment has already been made, please ignore this message or share the payment reference with us.

Thank you for your support.`;
  document.getElementById("message").scrollIntoView({behavior:"smooth",block:"center"});
}
document.getElementById("demoBtn").onclick=()=>render();
document.getElementById("prioritizeBtn").onclick=()=>{invoices.sort((a,b)=>priority(b)-priority(a));render()};
document.getElementById("search").oninput=render;
document.getElementById("riskFilter").onchange=render;
document.getElementById("copyBtn").onclick=async()=>{await navigator.clipboard.writeText(document.getElementById("message").value);alert("Message copied!")};
document.getElementById("clearBtn").onclick=()=>document.getElementById("message").value="";
window.generate=generate;
render();
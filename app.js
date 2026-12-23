const groups=["Supermarket","Discount stores","Household / DIY","Pet shop","Other"];
const KEY="shoplist-pwa-v1";
let data=load();
const $=s=>document.querySelector(s);
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{items:[],shops:{},listName:"",notes:"",receiptStyle:false}}catch{return {items:[],shops:{},listName:"",notes:"",receiptStyle:false}}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));$("#saveState").textContent="● Saved locally";$("#summary").textContent=`${data.items.length} items · ${data.items.filter(x=>x.done).length} purchased`;}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){const host=$("#categories");host.innerHTML="";groups.forEach((g,i)=>{const items=data.items.filter(x=>x.group===g);const section=document.createElement("section");section.className="category";section.innerHTML=`<div class="cat-title"><h3>${["🛒","🏷️","🧰","🐾","📌"][i]} ${g}</h3><span class="count">${items.filter(x=>x.done).length}/${items.length} done</span></div><div class="shop-row"><label for="shop${i}">Shop</label><input class="input" id="shop${i}" placeholder="Add shop name (optional)" value="${esc(data.shops[g]||"")}"></div><form class="add-row"><input class="input" aria-label="Add item to ${g}" placeholder="Add an item…" maxlength="120" required><button class="add" aria-label="Add item">+</button></form><ul class="items">${items.length?items.map(x=>`<li class="item ${x.done?"done":""}" data-id="${x.id}"><input type="checkbox" ${x.done?"checked":""} aria-label="Purchased"><span class="item-text">${esc(x.name)}</span><button class="remove" aria-label="Remove item">×</button></li>`).join(""):'<li class="empty">Nothing added yet</li>'}</ul>`;
section.querySelector(".shop-row input").addEventListener("change",e=>{data.shops[g]=e.target.value.trim();save()});
section.querySelector("form").addEventListener("submit",e=>{e.preventDefault();const input=e.currentTarget.querySelector("input");const name=input.value.trim();if(!name)return;data.items.push({id:Date.now()+Math.random(),group:g,name,done:false});input.value="";save();render();section.querySelector("form input").focus()});
section.querySelectorAll(".item").forEach(li=>{const id=Number(li.dataset.id);li.querySelector("input").addEventListener("change",e=>{const x=data.items.find(a=>a.id===id);x.done=e.target.checked;save();render()});li.querySelector(".remove").addEventListener("click",()=>{data.items=data.items.filter(a=>a.id!==id);save();render()})});host.append(section)});$("#listName").value=data.listName||"";$("#extraNotes").value=data.notes||"";$("#receiptStyle").checked=!!data.receiptStyle;save();}
function textList(){let out=[data.listName||"SHOPPING LIST",""];groups.forEach(g=>{const a=data.items.filter(x=>x.group===g);if(!a.length)return;out.push(g.toUpperCase());if(data.shops[g])out.push("Shop: "+data.shops[g]);a.forEach(x=>out.push((x.done?"[x] ":"[ ] ")+x.name));out.push("")});if(data.notes?.trim())out.push("NOTES",data.notes.trim());return out.join("\n")}
function toast(s){const t=$("#toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1900)}
$("#listName").addEventListener("change",e=>{data.listName=e.target.value.trim();save()});$("#extraNotes").addEventListener("input",e=>{data.notes=e.target.value;save()});$("#receiptStyle").addEventListener("change",e=>{data.receiptStyle=e.target.checked;save();toast(data.receiptStyle?"Receipt style enabled":"Standard style enabled")});
$("#copyBtn").onclick=async()=>{try{await navigator.clipboard.writeText(textList());toast("Shopping list copied")}catch{toast("Clipboard unavailable — use Print list")}};
$("#clearBtn").onclick=()=>{if(!data.items.length&&!Object.values(data.shops).some(Boolean)&&!data.notes)return;if(confirm("Clear all items and shop names?")){data={items:[],shops:{},listName:data.listName,notes:"",receiptStyle:data.receiptStyle};save();render();toast("List cleared")}};
function printDoc(thermal=false){const receipt=!!data.receiptStyle;const width=thermal?"50mm":"100%";const rows=groups.map(g=>{const a=data.items.filter(x=>x.group===g);if(!a.length)return"";return `<section><h2>${esc(g)}</h2>${data.shops[g]?`<small>${esc(data.shops[g])}</small>`:""}${a.map(x=>`<p class="${x.done?"done":""}">${x.done?"☑":"☐"} ${esc(x.name)}</p>`).join("")}</section>`}).join("")+(data.notes?.trim()?`<section><h2>NOTES</h2><p>${esc(data.notes.trim()).replace(/\n/g,"<br>")}</p></section>`:"");const html=`<!doctype html><html><head><meta charset="utf-8"><title>Shopping list</title><style>@page{size:${thermal?"50mm auto":"A4"};margin:${thermal?"3mm":"12mm"}}.preview-close{position:fixed;top:8px;right:8px;z-index:9999;border:0;border-radius:7px;background:#a50034;color:#fff;padding:9px 13px;font:600 13px Arial,sans-serif;cursor:pointer;box-shadow:0 1px 5px #0004}@media print{.preview-close{display:none!important}}body{font:${thermal?"10px":"14px"} ${receipt?"'Courier New',monospace":"Arial,sans-serif"};width:${width};color:#111;${receipt?"letter-spacing:.1px":""}}h1{text-align:${receipt?"center":"left"};font-size:${thermal?"14px":"22px"};margin:0 0 10px;text-transform:${receipt?"uppercase":"none"}}h1:after{${receipt?'content:"\\A--------------------------------";white-space:pre;display:block;font-size:10px;margin-top:8px':""}}h2{font-size:${thermal?"11px":"16px"};${receipt?"text-align:center;text-transform:uppercase;border-top:1px dashed #555;padding-top:7px": "border-bottom:1px solid #888;padding-bottom:3px"};margin:12px 0 4px}p{margin:4px 0;overflow-wrap:anywhere;line-height:1.35}.done{text-decoration:line-through;color:#777}small{display:block;text-align:${receipt?"center":"left"};font-weight:bold;margin-bottom:4px}</style></head><body><button class="preview-close" onclick="window.close()">✕ Close preview</button><h1>${esc(data.listName||"Shopping list")}</h1>${rows}${receipt?'<p style="text-align:center;border-top:1px dashed #555;padding-top:8px">*** END OF LIST ***</p>':""}</body></html>`;const w=window.open("","_blank");if(!w){toast("Allow pop-ups to print");return}w.document.write(html);w.document.close();w.onload=()=>{w.focus();w.print()}}
$("#printBtn").onclick=()=>printDoc(false);$("#thermalBtn").onclick=()=>printDoc(true);
async function deliverCanvasImage(canvas,filename,successMessage){
  canvas.toBlob(async blob=>{
    if(!blob){toast("Couldn't create image");return}
    const file=new File([blob],filename,{type:"image/png"});
    try{
      if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
        await navigator.share({files:[file],title:filename.replace(/\.png$/i,"")});
        toast("Image ready to share");
        return;
      }
    }catch(err){
      if(err&&err.name==="AbortError")return;
    }
    const url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
    toast(successMessage);
  },"image/png");
}
$("#imageBtn").onclick=()=>{
  const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  const scale=2,w=760,pad=34,line=31,receipt=!!data.receiptStyle;
  let lines=[{text:data.listName||"SHOPPING LIST",type:"title"}];
  groups.forEach(g=>{
    const a=data.items.filter(x=>x.group===g);
    if(!a.length)return;
    lines.push({text:g.toUpperCase(),type:"heading"});
    if(data.shops[g])lines.push({text:"Shop: "+data.shops[g],type:"shop"});
    a.forEach(x=>lines.push({text:(x.done?"☑ ":"☐ ")+x.name,type:x.done?"done":"item"}));
    lines.push({text:"",type:"space"});
  });
  if(data.notes?.trim()){
    lines.push({text:"NOTES",type:"heading"});
    data.notes.trim().split("\n").forEach(t=>lines.push({text:t,type:"item"}));
  }
  if(receipt)lines.push({text:"*** END OF LIST ***",type:"end"});
  const height=Math.max(190,pad*2+lines.reduce((n,x)=>n+(x.type==="title"?46:x.type==="heading"?36:x.type==="space"?15:x.type==="end"?42:line),0));
  canvas.width=w*scale;canvas.height=height*scale;ctx.scale(scale,scale);
  ctx.fillStyle="#fff";ctx.fillRect(0,0,w,height);
  let y=pad;
  const rule=()=>{ctx.save();ctx.setLineDash([5,4]);ctx.strokeStyle="#222";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(w-pad,y);ctx.stroke();ctx.restore()};
  lines.forEach(x=>{
    if(x.type==="title"){
      ctx.fillStyle="#111";ctx.textAlign=receipt?"center":"left";
      ctx.font=receipt?"bold 25px 'Courier New',monospace":"bold 24px Arial";
      ctx.fillText(receipt?x.text.toUpperCase():x.text,receipt?w/2:pad,y+23);
      y+=receipt?38:line;
      if(receipt){rule();y+=15}
    }else if(x.type==="heading"){
      if(receipt){rule();y+=7}
      ctx.fillStyle="#111";ctx.textAlign=receipt?"center":"left";
      ctx.font=receipt?"bold 17px 'Courier New',monospace":"bold 17px Arial";
      ctx.fillText(x.text,receipt?w/2:pad,y+19);y+=receipt?31:line;
    }else if(x.type==="shop"){
      ctx.fillStyle="#333";ctx.textAlign=receipt?"center":"left";
      ctx.font=receipt?"bold 14px 'Courier New',monospace":"bold 14px Arial";
      ctx.fillText(x.text,receipt?w/2:pad,y+17);y+=line;
    }else if(x.type==="space"){y+=receipt?15:line}
    else if(x.type==="end"){
      rule();y+=10;ctx.font="bold 14px 'Courier New',monospace";ctx.fillStyle="#111";ctx.textAlign="center";ctx.fillText(x.text,w/2,y+16);y+=32;
    }else{
      ctx.font=receipt?"15px 'Courier New',monospace":"15px Arial";
      ctx.fillStyle=x.type==="done"?"#888":"#222";ctx.textAlign="left";
      const max=w-pad*2,words=x.text.split(/\s+/);let row="",rows=[];
      for(const word of words){const test=row?row+" "+word:word;if(ctx.measureText(test).width>max&&row){rows.push(row);row=word}else row=test}
      if(row)rows.push(row);
      rows.forEach((r,i)=>{const yy=y+18+i*line;ctx.fillText(r,pad,yy);if(x.type==="done"){ctx.strokeStyle="#888";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad,yy-5);ctx.lineTo(pad+ctx.measureText(r).width,yy-5);ctx.stroke()}});
      y+=Math.max(1,rows.length)*line;
    }
  });
  deliverCanvasImage(canvas,"shopping-list.png","Image saved");
};
$("#thermalImageBtn").onclick=()=>{
  const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  const scale=3,width=400,pad=22,line=27,receipt=!!data.receiptStyle;
  let lines=[{text:data.listName||"SHOPPING LIST",type:"title"}];
  groups.forEach(g=>{
    const a=data.items.filter(x=>x.group===g);
    if(!a.length)return;
    lines.push({text:g.toUpperCase(),type:"heading"});
    if(data.shops[g])lines.push({text:"Shop: "+data.shops[g],type:"shop"});
    a.forEach(x=>lines.push({text:(x.done?"☑ ":"☐ ")+x.name,type:x.done?"done":"item"}));
    lines.push({text:"",type:"space"});
  });
  if(data.notes?.trim()){
    lines.push({text:"NOTES",type:"heading"});
    data.notes.trim().split("\n").forEach(t=>lines.push({text:t,type:"item"}));
  }
  if(receipt)lines.push({text:"*** END OF LIST ***",type:"end"});
  const height=Math.max(150,pad*2+lines.reduce((n,x)=>n+(x.type==="title"?40:x.type==="heading"?34:x.type==="space"?14:x.type==="end"?40:line),0));
  canvas.width=width*scale;canvas.height=height*scale;ctx.scale(scale,scale);
  ctx.fillStyle="#fff";ctx.fillRect(0,0,width,height);
  let y=pad;
  const rule=()=>{ctx.save();ctx.setLineDash([4,3]);ctx.strokeStyle="#222";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(width-pad,y);ctx.stroke();ctx.restore()};
  lines.forEach(x=>{
    if(x.type==="title"){
      ctx.fillStyle="#111";ctx.textAlign=receipt?"center":"left";
      ctx.font=receipt?"bold 18px 'Courier New',monospace":"bold 21px Arial";
      ctx.fillText(receipt?x.text.toUpperCase():x.text,receipt?width/2:pad,y+20);
      y+=receipt?32:34;
      if(receipt){rule();y+=12}
    }else if(x.type==="heading"){
      if(receipt){rule();y+=6}
      ctx.font=receipt?"bold 13px 'Courier New',monospace":"bold 15px Arial";
      ctx.fillStyle="#111";ctx.textAlign=receipt?"center":"left";
      ctx.fillText(x.text,receipt?width/2:pad,y+16);y+=receipt?27:29;
    }else if(x.type==="shop"){
      ctx.font=receipt?"bold 11px 'Courier New',monospace":"bold 12px Arial";
      ctx.fillStyle="#444";ctx.textAlign=receipt?"center":"left";
      ctx.fillText(x.text,receipt?width/2:pad,y+15);y+=line;
    }else if(x.type==="space"){y+=receipt?14:12}
    else if(x.type==="end"){
      rule();y+=8;ctx.font="bold 11px 'Courier New',monospace";ctx.fillStyle="#111";ctx.textAlign="center";ctx.fillText(x.text,width/2,y+15);y+=30;
    }else{
      ctx.font=receipt?"12px 'Courier New',monospace":"13px Arial";
      ctx.fillStyle=x.type==="done"?"#888":"#111";ctx.textAlign="left";
      const max=width-pad*2,words=x.text.split(/\s+/);let row="",rows=[];
      for(const word of words){const test=row?row+" "+word:word;if(ctx.measureText(test).width>max&&row){rows.push(row);row=word}else row=test}
      if(row)rows.push(row);
      rows.forEach((r,i)=>{
        const yy=y+16+i*line;ctx.fillText(r,pad,yy);
        if(x.type==="done"){ctx.strokeStyle="#888";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad,yy-4);ctx.lineTo(pad+ctx.measureText(r).width,yy-4);ctx.stroke()}
      });
      y+=Math.max(1,rows.length)*line;
    }
  });
  deliverCanvasImage(canvas,"shopping-list-50mm.png","50 mm image saved");
};
let refreshingAfterUpdate=false;
if("serviceWorker" in navigator){
  navigator.serviceWorker.addEventListener("controllerchange",()=>{
    if(refreshingAfterUpdate){window.location.reload()}
  });
  window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}
$("#refreshBtn").addEventListener("click",async()=>{
  const btn=$("#refreshBtn");
  if(!("serviceWorker" in navigator)){toast("App updates are not supported in this browser");return}
  btn.disabled=true;btn.textContent="Checking for updates…";
  try{
    const reg=await navigator.serviceWorker.getRegistration("./");
    if(!reg){await navigator.serviceWorker.register("./sw.js");toast("App update check enabled. Please tap again to check.");return}
    let updateFound=false;
    const check=reg.update();
    await check;
    if(reg.waiting){
      updateFound=true;
      refreshingAfterUpdate=true;
      reg.waiting.postMessage({type:"SKIP_WAITING"});
      toast("Update found — refreshing app…");
      return;
    }
    if(reg.installing){
      updateFound=true;
      const worker=reg.installing;
      await new Promise(resolve=>{
        if(worker.state==="installed"||worker.state==="activated"||worker.state==="redundant"){resolve();return}
        worker.addEventListener("statechange",()=>{
          if(worker.state==="installed"||worker.state==="activated"||worker.state==="redundant")resolve();
        });
      });
      if(reg.waiting){
        refreshingAfterUpdate=true;
        reg.waiting.postMessage({type:"SKIP_WAITING"});
        toast("Update found — refreshing app…");
        return;
      }
    }
    toast(updateFound?"App update checked":"You're using the latest version");
  }catch(err){
    toast("Couldn't check for updates — check your connection");
  }finally{
    setTimeout(()=>{btn.disabled=false;btn.textContent="↻ Check for app updates"},700);
  }
});
render();

// Persisted adjustable text size. Default is 150% of the original size.
(() => {
  const select = document.getElementById('textSizeSelect');
  if (!select) return;
  const key = 'shopListTextScale';
  const saved = localStorage.getItem(key) || '1.5';
  document.documentElement.style.setProperty('--shoplist-text-scale', saved);
  select.value = saved;
  select.addEventListener('change', () => {
    const scale = select.value;
    document.documentElement.style.setProperty('--shoplist-text-scale', scale);
    localStorage.setItem(key, scale);
  });
})();

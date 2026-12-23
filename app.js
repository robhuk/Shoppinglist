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
function printDoc(thermal=false){const receipt=!!data.receiptStyle;const width=thermal?"50mm":"100%";const rows=groups.map(g=>{const a=data.items.filter(x=>x.group===g);if(!a.length)return"";return `<section><h2>${esc(g)}</h2>${data.shops[g]?`<small>${esc(data.shops[g])}</small>`:""}${a.map(x=>`<p class="${x.done?"done":""}">${x.done?"☑":"☐"} ${esc(x.name)}</p>`).join("")}</section>`}).join("")+(data.notes?.trim()?`<section><h2>NOTES</h2><p>${esc(data.notes.trim()).replace(/\n/g,"<br>")}</p></section>`:"");const html=`<!doctype html><html><head><meta charset="utf-8"><title>Shopping list</title><style>@page{size:${thermal?"50mm auto":"A4"};margin:${thermal?"3mm":"12mm"}}body{font:${thermal?"10px":"14px"} ${receipt?"'Courier New',monospace":"Arial,sans-serif"};width:${width};color:#111;${receipt?"letter-spacing:.1px":""}}h1{text-align:${receipt?"center":"left"};font-size:${thermal?"14px":"22px"};margin:0 0 10px;text-transform:${receipt?"uppercase":"none"}}h1:after{${receipt?'content:"\\A--------------------------------";white-space:pre;display:block;font-size:10px;margin-top:8px':""}}h2{font-size:${thermal?"11px":"16px"};${receipt?"text-align:center;text-transform:uppercase;border-top:1px dashed #555;padding-top:7px": "border-bottom:1px solid #888;padding-bottom:3px"};margin:12px 0 4px}p{margin:4px 0;overflow-wrap:anywhere;line-height:1.35}.done{text-decoration:line-through;color:#777}small{display:block;text-align:${receipt?"center":"left"};font-weight:bold;margin-bottom:4px}</style></head><body><h1>${esc(data.listName||"Shopping list")}</h1>${rows}${receipt?'<p style="text-align:center;border-top:1px dashed #555;padding-top:8px">*** END OF LIST ***</p>':""}</body></html>`;const w=window.open("","_blank");if(!w){toast("Allow pop-ups to print");return}w.document.write(html);w.document.close();w.onload=()=>{w.focus();w.print()}}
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
$("#imageBtn").onclick=()=>{const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");const scale=2,w=760,pad=34,line=31;let lines=[data.listName||"SHOPPING LIST",""];groups.forEach(g=>{const a=data.items.filter(x=>x.group===g);if(a.length){lines.push(g.toUpperCase());if(data.shops[g])lines.push("Shop: "+data.shops[g]);a.forEach(x=>lines.push((x.done?"☑ ":"☐ ")+x.name));lines.push("")}});canvas.width=w*scale;canvas.height=Math.max(170,(lines.length*line+pad*2))*scale;ctx.scale(scale,scale);ctx.fillStyle="#fff";ctx.fillRect(0,0,w,canvas.height/scale);let y=pad;lines.forEach((s,i)=>{ctx.fillStyle=data.receiptStyle?"#111":(i===0?"#a50034":"#222");ctx.font=data.receiptStyle?(i===0?"bold 24px monospace":(groups.includes(s)?"bold 17px monospace":"15px monospace")):(i===0?"bold 24px Arial":(groups.includes(s)?"bold 17px Arial":"15px Arial"));ctx.fillText(s, pad,y);y+=line});deliverCanvasImage(canvas,"shopping-list.png","Image saved")};
$("#thermalImageBtn").onclick=()=>{const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");const scale=2,width=400,pad=22,line=27;let lines=[{text:data.listName||"SHOPPING LIST",type:"title"}];groups.forEach(g=>{const a=data.items.filter(x=>x.group===g);if(a.length){lines.push({text:g.toUpperCase(),type:"heading"});if(data.shops[g])lines.push({text:data.shops[g],type:"shop"});a.forEach(x=>lines.push({text:(x.done?"☑ ":"☐ ")+x.name,type:x.done?"done":"item"}));lines.push({text:"",type:"space"})}});if(data.notes?.trim()){lines.push({text:"NOTES",type:"heading"});data.notes.trim().split("\n").forEach(t=>lines.push({text:t,type:"item"}))}const height=Math.max(150, pad*2+lines.reduce((n,x)=>n+(x.type==="title"?34:x.type==="heading"?29:x.type==="space"?12:line),0));canvas.width=width*scale;canvas.height=height*scale;ctx.scale(scale,scale);ctx.fillStyle="#fff";ctx.fillRect(0,0,width,height);let y=pad;lines.forEach(x=>{if(x.type==="title"){ctx.font=data.receiptStyle?"bold 21px monospace":"bold 21px Arial";ctx.fillStyle="#111";ctx.fillText(x.text,pad,y+20);y+=34}else if(x.type==="heading"){y+=5;ctx.font=data.receiptStyle?"bold 15px monospace":"bold 15px Arial";ctx.fillStyle="#111";ctx.fillText(x.text,pad,y+17);y+=29;ctx.fillRect(pad,y-3,width-pad*2,1)}else if(x.type==="shop"){ctx.font=data.receiptStyle?"bold 12px monospace":"bold 12px Arial";ctx.fillStyle="#444";ctx.fillText("Shop: "+x.text,pad,y+16);y+=line}else if(x.type==="space"){y+=12}else{ctx.font=data.receiptStyle?"13px monospace":"13px Arial";ctx.fillStyle=x.type==="done"?"#888":"#111";let text=x.text,max=width-pad*2;const words=text.split(" ");let row="";for(const word of words){const test=row?row+" "+word:word;if(ctx.measureText(test).width>max&&row){ctx.fillText(row,pad,y+16);y+=line;row=word}else row=test}if(row)ctx.fillText(row,pad,y+16);if(x.type==="done"){ctx.strokeStyle="#888";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad+15,y+10);ctx.lineTo(pad+15+ctx.measureText(row).width,y+10);ctx.stroke()}y+=line}});deliverCanvasImage(canvas,"shopping-list-50mm.png","50 mm image saved")};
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
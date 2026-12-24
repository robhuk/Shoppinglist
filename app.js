const groups=["Supermarket","Discount stores","Household / DIY","Pet shop","Other"];
const KEY="shoplist-pwa-v1";
let data=load();
const $=s=>document.querySelector(s);
function load(){
  try{
    const d=JSON.parse(localStorage.getItem(KEY))||{};
    d.items ||= []; d.shops ||= {}; d.listName ||= ""; d.notes ||= ""; d.receiptStyle=!!d.receiptStyle;
    d.customGroups ||= [];
    d.collapsed ||= {};
    Object.keys(d.shops).forEach(k=>{if(typeof d.shops[k]==="string")d.shops[k]=d.shops[k].trim()?[d.shops[k].trim()]:[]});
    Object.keys(d.shops).forEach(k=>{if(!Array.isArray(d.shops[k]))d.shops[k]=[]});
    return d;
  }catch{return {items:[],shops:{},listName:"",notes:"",receiptStyle:false,customGroups:[],collapsed:{}}}
}
function allGroups(){return [...groups,...(data.customGroups||[])];}
function shopsFor(g){if(!Array.isArray(data.shops[g]))data.shops[g]=data.shops[g]?[String(data.shops[g])]:[];return data.shops[g];}
function save(){localStorage.setItem(KEY,JSON.stringify(data));$("#saveState").textContent="● Saved locally";$("#summary").textContent=`${data.items.length} items · ${data.items.filter(x=>x.done).length} purchased`;}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){
  const host=$("#categories");host.innerHTML="";
  allGroups().forEach((g,i)=>{
    const items=data.items.filter(x=>x.group===g), shops=shopsFor(g);
    const section=document.createElement("section");
    const collapsed=!!data.collapsed[g];
    section.className="category"+(collapsed?" collapsed":"");
    const isCustom=i>=groups.length;
    const icon=["🛒","🏷️","🧰","🐾","📌"][i]||"🏪";
    section.innerHTML=`<div class="cat-title">
      <button type="button" class="cat-toggle" aria-expanded="${!collapsed}">
        <span class="cat-chevron">▼</span><h3>${icon} ${esc(g)}</h3>
      </button>
      <span class="count">${items.filter(x=>x.done).length}/${items.length} done</span>
      <div class="cat-actions">${isCustom?'<button type="button" class="cat-delete" aria-label="Remove custom shop/category">Remove</button>':""}</div>
    </div>
    <div class="category-body">
      <div class="shop-list">${shops.map((shop,j)=>`<div class="shop-row"><label>Shop</label><input class="input shop-name" data-shop-index="${j}" maxlength="60" placeholder="Shop name" value="${esc(shop)}"><button type="button" class="shop-delete" data-shop-index="${j}" aria-label="Remove shop">×</button></div>`).join("")}</div>
      <button type="button" class="add-shop-btn">＋ Add shop</button>
      <form class="add-row"><input class="input" aria-label="Add item to ${esc(g)}" placeholder="Add an item…" maxlength="120" required><button class="add" aria-label="Add item">+</button></form>
      <ul class="items">${items.length?items.map(x=>`<li class="item ${x.done?"done":""}" data-id="${x.id}"><input type="checkbox" ${x.done?"checked":""} aria-label="Purchased"><span class="item-text">${esc(x.name)}</span><button class="remove" aria-label="Remove item">×</button></li>`).join(""):'<li class="empty">Nothing added yet</li>'}</ul>
    </div>`;
    section.querySelector(".cat-toggle").addEventListener("click",()=>{
      data.collapsed[g]=!data.collapsed[g];save();render();
    });
    section.querySelector(".add-shop-btn").addEventListener("click",()=>{
      shops.push("");save();render();
      const inputs=section.querySelectorAll(".shop-name");
      if(inputs.length)inputs[inputs.length-1].focus();
    });
    section.querySelectorAll(".shop-name").forEach(input=>input.addEventListener("change",e=>{
      const n=Number(e.target.dataset.shopIndex);shops[n]=e.target.value.trim();save();
    }));
    section.querySelectorAll(".shop-delete").forEach(btn=>btn.addEventListener("click",()=>{
      shops.splice(Number(btn.dataset.shopIndex),1);save();render();
    }));
    section.querySelector(".add-row").addEventListener("submit",e=>{
      e.preventDefault();const input=e.currentTarget.querySelector("input"),name=input.value.trim();if(!name)return;
      data.items.push({id:Date.now()+Math.random(),group:g,name,done:false});save();render();
      const next=[...host.querySelectorAll(".category")].find(x=>x.querySelector("h3")?.textContent.includes(g));
      next?.querySelector(".add-row input")?.focus();
    });
    section.querySelectorAll(".item").forEach(li=>{
      const id=Number(li.dataset.id);
      li.querySelector("input").addEventListener("change",e=>{const x=data.items.find(a=>a.id===id);x.done=e.target.checked;save();render()});
      li.querySelector(".remove").addEventListener("click",()=>{data.items=data.items.filter(a=>a.id!==id);save();render()});
    });
    section.querySelector(".cat-delete")?.addEventListener("click",()=>{
      if(confirm(`Remove "${g}"? Items in this shop/category will be moved to Other.`)){
        data.items.forEach(x=>{if(x.group===g)x.group="Other"});
        data.customGroups=data.customGroups.filter(x=>x!==g);
        delete data.shops[g];delete data.collapsed[g];save();render();
      }
    });
    host.append(section);
  });
  $("#listName").value=data.listName||"";$("#extraNotes").value=data.notes||"";
  $("#receiptStyle").checked=!!data.receiptStyle;save();
}
function textList(){
  let out=[data.listName||"SHOPPING LIST",""];
  allGroups().forEach(g=>{
    const a=data.items.filter(x=>x.group===g),shops=shopsFor(g);
    if(!a.length&&!shops.some(Boolean))return;
    out.push(g.toUpperCase());shops.filter(Boolean).forEach(s=>out.push("Shop: "+s));
    a.forEach(x=>out.push((x.done?"[x] ":"[ ] ")+x.name));out.push("");
  });
  if(data.notes?.trim())out.push("NOTES",data.notes.trim());return out.join("\n");
}
function toast(s){const t=$("#toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1900)}
$("#listName").addEventListener("change",e=>{data.listName=e.target.value.trim();save()});$("#extraNotes").addEventListener("input",e=>{data.notes=e.target.value;save()});$("#receiptStyle").addEventListener("change",e=>{data.receiptStyle=e.target.checked;save();toast(data.receiptStyle?"Receipt style enabled":"Standard style enabled")});
$("#addCategoryBtn").addEventListener("click",()=>{
  const input=$("#newCategoryName"),name=input.value.trim();
  if(!name){toast("Enter a shop or category name");return}
  if(allGroups().some(g=>g.toLowerCase()===name.toLowerCase())){toast("That category already exists");return}
  data.customGroups.push(name);data.shops[name]=[];input.value="";save();render();toast("Custom shop/category added");
});
$("#newCategoryName").addEventListener("keydown",e=>{if(e.key==="Enter")$("#addCategoryBtn").click()});
$("#copyBtn").onclick=async()=>{try{await navigator.clipboard.writeText(textList());toast("Shopping list copied")}catch{toast("Clipboard unavailable — use Print list")}};
$("#clearBtn").onclick=()=>{if(!data.items.length&&!Object.values(data.shops).flat().some(Boolean)&&!data.notes)return;if(confirm("Clear all items and shop names?")){data={items:[],shops:{},listName:data.listName,notes:"",receiptStyle:data.receiptStyle,customGroups:data.customGroups||[],collapsed:data.collapsed||{}};save();render();toast("List cleared")}};
function printDoc(requestedStyle){
  const style=requestedStyle||$("#printStyle")?.value||"a4";
  const narrow=style==="narrow";
  const receipt=!!data.receiptStyle||narrow||style==="dotmatrix";
  const width=narrow?"58mm":style==="dotmatrix"?"9.5in":"100%";
  const page=style==="dotmatrix"?"9.5in 11in":style==="a4"||style==="a4compact"||style==="large"?"A4":`${width} auto`;
  const margin=narrow?"3mm":style==="dotmatrix"?"8mm 10mm":style==="a4compact"?"8mm":"12mm";
  const fontChoice=localStorage.getItem("shopListPrintFont")||"standard";
  const fontMap={
    standard:"Arial,Helvetica,sans-serif",
    dotmatrix:"'Courier New','Lucida Console',monospace",
    thermal:"'Arial Narrow',Arial,Helvetica,sans-serif",
    typewriter:"'American Typewriter','Courier New',monospace"
  };
  const font=fontMap[fontChoice]||fontMap.standard;
  const base=narrow?10:style==="dotmatrix"?12:style==="large"?18:style==="a4compact"?11:14;
  const rows=allGroups().map(g=>{
    const a=data.items.filter(x=>x.group===g),shops=shopsFor(g).filter(Boolean);
    if(!a.length&&!shops.length)return"";
    return `<section><h2>${esc(g)}</h2>${shops.map(s=>`<small>${esc(s)}</small>`).join("")}${a.map(x=>`<p class="${x.done?"done":""}">${x.done?"☑":"☐"} ${esc(x.name)}</p>`).join("")}</section>`;
  }).join("")+(data.notes?.trim()?`<section><h2>NOTES</h2><p>${esc(data.notes.trim()).replace(/\n/g,"<br>")}</p></section>`:"");
  const dotted=style==="dotmatrix"||fontChoice==="dotmatrix";
  const html=`<!doctype html><html><head><meta charset="utf-8"><title>Shopping list</title><style>
  @page{size:${page};margin:${margin}}
  *{box-sizing:border-box}
  .preview-close{position:fixed;top:8px;right:8px;z-index:9999;border:0;border-radius:7px;background:#a50034;color:#fff;padding:9px 13px;font:600 13px Arial,sans-serif;cursor:pointer;box-shadow:0 1px 5px #0004}
  @media print{.preview-close{display:none!important}}
  body{font:${base}px ${font};width:${width};max-width:100%;color:#111;${receipt?"letter-spacing:.1px":""};${dotted?"line-height:1.5":""}}
  h1{text-align:${receipt?"center":"left"};font-size:${base*(narrow?1.35:1.7)}px;margin:0 0 10px;text-transform:${receipt?"uppercase":"none"}}
  h1:after{${receipt?'content:"\\A--------------------------------";white-space:pre;display:block;font-size:10px;margin-top:8px':""}}
  h2{font-size:${base*(narrow?1.1:1.25)}px;${receipt?"text-align:center;text-transform:uppercase;border-top:1px dashed #555;padding-top:7px":"border-bottom:1px solid #888;padding-bottom:3px"};margin:12px 0 4px}
  p{margin:4px 0;overflow-wrap:anywhere;line-height:1.4}
  .done{text-decoration:line-through;color:#777}
  small{display:block;text-align:${receipt?"center":"left"};font-weight:bold;margin-bottom:4px}
  ${dotted?"body{border-top:1px dashed #777;border-bottom:1px dashed #777}h2{border-top:1px dashed #777;border-bottom:1px dashed #777;padding:5px 0}p{margin:6px 0}":""}
  </style></head><body><button class="preview-close" onclick="window.close()">✕ Close preview</button><h1>${esc(data.listName||"Shopping list")}</h1>${rows}${receipt?'<p style="text-align:center;border-top:1px dashed #555;padding-top:8px">*** END OF LIST ***</p>':""}</body></html>`;
  const w=window.open("","_blank");if(!w){toast("Allow pop-ups to print");return}
  w.document.write(html);w.document.close();w.onload=()=>{w.focus();w.print()};
}
$("#printBtn").onclick=()=>printDoc();$("#thermalBtn").onclick=()=>printDoc("narrow");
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
  allGroups().forEach(g=>{
    const a=data.items.filter(x=>x.group===g);
    if(!a.length)return;
    lines.push({text:g.toUpperCase(),type:"heading"});
    shopsFor(g).filter(Boolean).forEach(shop=>lines.push({text:"Shop: "+shop,type:"shop"}));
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
  const scale=3,width=440,pad=22,line=27,receipt=true;
  let lines=[{text:data.listName||"SHOPPING LIST",type:"title"}];
  allGroups().forEach(g=>{
    const a=data.items.filter(x=>x.group===g);
    if(!a.length)return;
    lines.push({text:g.toUpperCase(),type:"heading"});
    shopsFor(g).filter(Boolean).forEach(shop=>lines.push({text:"Shop: "+shop,type:"shop"}));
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
  deliverCanvasImage(canvas,"shopping-list-narrow.png","Narrow printer image saved");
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

// Settings popup: print font, text size and app update check.
(() => {
  const overlay=$("#settingsOverlay"), open=$("#settingsBtn"), close=$("#closeSettingsBtn");
  const size=$("#textSizeSelect"), font=$("#printFont");
  const savedSize=localStorage.getItem("shopListTextScale")||"1.5";
  document.documentElement.style.setProperty("--shoplist-text-scale",savedSize);
  size.value=savedSize;
  size.addEventListener("change",()=>{document.documentElement.style.setProperty("--shoplist-text-scale",size.value);localStorage.setItem("shopListTextScale",size.value)});
  font.value=localStorage.getItem("shopListPrintFont")||"standard";
  font.addEventListener("change",()=>localStorage.setItem("shopListPrintFont",font.value));
  function closeSettings(){overlay.classList.remove("open");overlay.setAttribute("aria-hidden","true");document.body.classList.remove("settings-open");open.focus()}
  open.addEventListener("click",()=>{overlay.classList.add("open");overlay.setAttribute("aria-hidden","false");document.body.classList.add("settings-open");close.focus()});
  close.addEventListener("click",closeSettings);
  overlay.addEventListener("click",e=>{if(e.target===overlay)closeSettings()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&overlay.classList.contains("open"))closeSettings()});
})();

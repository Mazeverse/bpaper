const $ = (id) => document.getElementById(id);

const canvas = $("newspaperCanvas");
const ctx = canvas.getContext("2d");
const controls = {
  photo: $("photoInput"),
  layout: $("layout"),
  ratio: $("ratio"),
  paperName: $("paperName"),
  headline: $("headline"),
  dateText: $("dateText"),
  locationText: $("locationText"),
  caption: $("caption"),
  brightness: $("brightness"),
  grain: $("grain")
};

const toneInputs = [...document.querySelectorAll('input[name="photoTone"]')];
const getPhotoTone = () => document.querySelector('input[name="photoTone"]:checked')?.value || "bw";

let uploadedImage = null;
let renderTimer = null;

const defaults = {
  layout: "classic",
  ratio: "portrait",
  paperName: "BEIGE PAPER",
  headline: "A Quiet Summer Afternoon",
  locationText: "Daegu",
  caption: "평범한 하루도 시간이 지나면 오래 기억하고 싶은 한 장면이 됩니다.",
  brightness: "100",
  grain: "18",
  photoTone: "bw"
};

const today = new Date();
controls.dateText.value = today.toLocaleDateString("en-CA").replaceAll("-", ".");

function scheduleRender() {
  clearTimeout(renderTimer);
  renderTimer = setTimeout(render, 30);
}

Object.values(controls).forEach((el) => {
  if (!el) return;
  el.addEventListener("input", scheduleRender);
  el.addEventListener("change", scheduleRender);
});
toneInputs.forEach((el) => el.addEventListener("change", scheduleRender));

controls.brightness.addEventListener("input", () => $("brightnessValue").textContent = controls.brightness.value);
controls.grain.addEventListener("input", () => $("grainValue").textContent = controls.grain.value);

const uploadBox = document.querySelector(".upload-box");
["dragenter", "dragover"].forEach(type => uploadBox.addEventListener(type, e => {
  e.preventDefault(); uploadBox.classList.add("drag");
}));
["dragleave", "drop"].forEach(type => uploadBox.addEventListener(type, e => {
  e.preventDefault(); uploadBox.classList.remove("drag");
}));
uploadBox.addEventListener("drop", e => {
  const file = e.dataTransfer.files?.[0];
  if (file) loadFile(file);
});
controls.photo.addEventListener("change", e => {
  const file = e.target.files?.[0];
  if (file) loadFile(file);
});

function loadFile(file) {
  if (!file.type.startsWith("image/")) {
    setStatus("이미지 파일을 선택해 주세요.");
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => setStatus("사진을 읽지 못했습니다.");
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      uploadedImage = img;
      setStatus("사진을 불러왔습니다.");
      render();
    };
    img.onerror = () => setStatus("이 이미지 형식은 현재 브라우저에서 열 수 없습니다.");
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function setCanvasSize() {
  const ratio = controls.ratio.value;
  if (ratio === "square") {
    canvas.width = 1080; canvas.height = 1080;
  } else if (ratio === "story") {
    canvas.width = 1080; canvas.height = 1920;
  } else {
    canvas.width = 1080; canvas.height = 1350;
  }
}

function fitText(text, maxWidth, startSize, family, weight = 700) {
  let size = startSize;
  while (size > 22) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 2;
  }
  return size;
}

function wrapText(text, x, y, maxWidth, lineHeight, maxLines = 4, align = "left") {
  const words = String(text || "").split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line); line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  ctx.textAlign = align;
  lines.slice(0, maxLines).forEach((l, i) => {
    let out = l;
    if (i === maxLines - 1 && lines.length > maxLines) out = out.replace(/[.,]?$/.test(out) ? /$/ : /$/, "…");
    ctx.fillText(out, x, y + i * lineHeight);
  });
  return Math.min(lines.length, maxLines) * lineHeight;
}

function drawPaper() {
  const w = canvas.width, h = canvas.height;
  ctx.fillStyle = "#f1e7d6";
  ctx.fillRect(0, 0, w, h);
  const grad = ctx.createRadialGradient(w*.35,h*.2,10,w*.5,h*.5,Math.max(w,h));
  grad.addColorStop(0,"rgba(255,255,255,.20)");
  grad.addColorStop(1,"rgba(111,88,55,.08)");
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,w,h);

  const grain = Number(controls.grain.value);
  if (grain > 0) {
    ctx.save();
    ctx.globalAlpha = grain / 240;
    for (let i = 0; i < w*h/170; i++) {
      const v = Math.random() > .5 ? 40 : 220;
      ctx.fillStyle = `rgb(${v},${v-5},${v-12})`;
      const s = Math.random() * 1.6 + .3;
      ctx.fillRect(Math.random()*w, Math.random()*h, s, s);
    }
    ctx.restore();
  }
}

function drawImageCover(x, y, w, h) {
  if (!uploadedImage) {
    ctx.fillStyle = "#d8cbb7";
    ctx.fillRect(x,y,w,h);
    ctx.strokeStyle = "rgba(43,39,33,.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x,y,w,h);
    ctx.fillStyle = "#746c60";
    ctx.textAlign = "center";
    ctx.font = `500 ${Math.max(22,w*.035)}px Arial`;
    ctx.fillText("사진을 선택하세요", x+w/2, y+h/2);
    ctx.font = `400 ${Math.max(14,w*.022)}px Arial`;
    ctx.fillText("PHOTO AREA", x+w/2, y+h/2+34);
    return;
  }

  const ir = uploadedImage.width/uploadedImage.height;
  const tr = w/h;
  let sx=0, sy=0, sw=uploadedImage.width, sh=uploadedImage.height;
  if (ir > tr) { sw = uploadedImage.height*tr; sx=(uploadedImage.width-sw)/2; }
  else { sh = uploadedImage.width/tr; sy=(uploadedImage.height-sh)/2; }

  ctx.save();
  const toneFilter = getPhotoTone() === "bw"
    ? "grayscale(1) contrast(1.12) sepia(.10)"
    : "saturate(1.03) contrast(1.02)";
  ctx.filter = `${toneFilter} brightness(${controls.brightness.value}%)`;
  ctx.drawImage(uploadedImage,sx,sy,sw,sh,x,y,w,h);
  ctx.filter = "none";
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = "rgba(93,70,43,.08)";
  ctx.fillRect(x,y,w,h);
  ctx.globalCompositeOperation = "source-over";
  ctx.restore();

  // subtle halftone
  ctx.save();
  ctx.globalAlpha = .12;
  ctx.fillStyle = "#1f1b17";
  for(let yy=y+4; yy<y+h; yy+=8){
    for(let xx=x+4; xx<x+w; xx+=8){
      ctx.beginPath(); ctx.arc(xx,yy,.65,0,Math.PI*2); ctx.fill();
    }
  }
  ctx.restore();
}

function line(x1,y1,x2,y2,width=2) {
  ctx.strokeStyle="#2b2721";ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
}

function drawClassic() {
  const w=canvas.width,h=canvas.height,pad=Math.round(w*.055);
  ctx.fillStyle="#29251f";
  ctx.textBaseline="alphabetic";

  ctx.font=`400 ${Math.round(w*.016)}px Georgia`;
  ctx.textAlign="left";ctx.fillText(controls.dateText.value,pad,pad*.78);
  ctx.textAlign="right";ctx.fillText("VOL. 01 · SPECIAL EDITION",w-pad,pad*.78);
  line(pad,pad,w-pad,pad,2);

  const name = controls.paperName.value || "BEIGE PAPER";
  const nameSize=fitText(name,w-pad*2,Math.round(w*.105),"Georgia");
  ctx.font=`700 ${nameSize}px Georgia`;ctx.textAlign="center";
  ctx.fillText(name,w/2,pad+nameSize*.92);
  line(pad,pad+nameSize*1.18,w-pad,pad+nameSize*1.18,4);
  line(pad,pad+nameSize*1.25,w-pad,pad+nameSize*1.25,1);

  const headY=pad+nameSize*1.75;
  const head=controls.headline.value || "Today's Memory";
  const hs=fitText(head,w-pad*2,Math.round(w*.055),"Georgia");
  ctx.font=`700 ${hs}px Georgia`;ctx.textAlign="left";
  ctx.fillText(head,pad,headY);

  const imageY=headY+hs*.52;
  const bottomArea=Math.max(190,Math.round(h*.20));
  const imageH=h-imageY-bottomArea-pad;
  drawImageCover(pad,imageY,w-pad*2,imageH);

  const textY=imageY+imageH+Math.round(pad*.55);
  line(pad,textY-pad*.3,w-pad,textY-pad*.3,2);
  ctx.fillStyle="#29251f";
  ctx.font=`700 ${Math.round(w*.022)}px Georgia`;ctx.textAlign="left";
  ctx.fillText("A MOMENT TO REMEMBER",pad,textY);
  ctx.font=`400 ${Math.round(w*.017)}px Georgia`;
  wrapText(controls.caption.value,pad,textY+34,w*.57,Math.round(w*.025),4);
  line(w*.69,textY-18,w*.69,h-pad,1);
  ctx.font=`700 ${Math.round(w*.018)}px Arial`;ctx.fillText("PLACE & DATE",w*.72,textY);
  ctx.font=`400 ${Math.round(w*.018)}px Georgia`;
  ctx.fillText(controls.locationText.value || "Somewhere",w*.72,textY+38);
  ctx.fillText(controls.dateText.value,w*.72,textY+70);
}

function drawKorean() {
  const w=canvas.width,h=canvas.height,pad=Math.round(w*.055);
  ctx.fillStyle="#29251f";
  line(pad,pad,w-pad,pad,2);
  ctx.font=`400 ${Math.round(w*.017)}px serif`;ctx.textAlign="left";
  ctx.fillText(controls.dateText.value,pad,pad*.78);
  ctx.textAlign="right";ctx.fillText("제 1호",w-pad,pad*.78);

  const name=controls.paperName.value || "베이지일보";
  const ns=fitText(name,w-pad*2,Math.round(w*.095),'serif');
  ctx.font=`700 ${ns}px serif`;ctx.textAlign="center";ctx.fillText(name,w/2,pad+ns);
  line(pad,pad+ns*1.24,w-pad,pad+ns*1.24,4);

  const headline=controls.headline.value || "오늘의 한 장면";
  const hs=fitText(headline,w-pad*2,Math.round(w*.055),'serif');
  ctx.font=`700 ${hs}px serif`;ctx.textAlign="center";ctx.fillText(headline,w/2,pad+ns*1.9);

  const imageY=pad+ns*2.25;
  const imageH=Math.round(h*.53);
  drawImageCover(pad,imageY,w-pad*2,imageH);
  line(pad,imageY+imageH+24,w-pad,imageY+imageH+24,2);

  const textY=imageY+imageH+62;
  ctx.textAlign="left";ctx.font=`700 ${Math.round(w*.022)}px serif`;
  ctx.fillText("무더위 속 소소한 행복",pad,textY);
  ctx.font=`400 ${Math.round(w*.017)}px serif`;
  const colGap=28,colW=(w-pad*2-colGap)/2;
  wrapText(controls.caption.value,pad,textY+36,colW,Math.round(w*.026),6);
  line(pad+colW+colGap/2,textY-20,pad+colW+colGap/2,h-pad,1);
  wrapText(`${controls.locationText.value || "오늘의 장소"}에서 남긴 기록. 특별하지 않아도 충분히 오래 기억될 하루의 한 장면입니다.`,pad+colW+colGap,textY+36,colW,Math.round(w*.026),6);
}

function drawModern() {
  const w=canvas.width,h=canvas.height,pad=Math.round(w*.06);
  ctx.fillStyle="#29251f";
  const name=controls.paperName.value || "CITY NOTE";
  const ns=fitText(name,w*.62,Math.round(w*.105),"Georgia");
  ctx.font=`700 ${ns}px Georgia`;ctx.textAlign="left";ctx.fillText(name,pad,pad+ns*.8);
  ctx.font=`400 ${Math.round(w*.018)}px Arial`;ctx.textAlign="right";
  ctx.fillText(controls.dateText.value,w-pad,pad+20);
  ctx.fillText(controls.locationText.value || "Daegu",w-pad,pad+50);
  line(pad,pad+ns*1.05,w-pad,pad+ns*1.05,2);

  const imageY=pad+ns*1.35;
  const imageW=Math.round(w*.62);
  const imageH=h-imageY-pad;
  drawImageCover(pad,imageY,imageW-pad,imageH);

  const tx=imageW+Math.round(pad*.35);
  const tw=w-pad-tx;
  ctx.textAlign="left";
  const hs=fitText(controls.headline.value || "A Quiet Moment",tw,Math.round(w*.057),"Georgia");
  ctx.font=`700 ${hs}px Georgia`;
  wrapText(controls.headline.value || "A Quiet Moment",tx,imageY+hs,tw,hs*1.08,4);
  line(tx,imageY+hs*4.7, w-pad,imageY+hs*4.7,1);
  ctx.font=`400 ${Math.round(w*.018)}px Georgia`;
  wrapText(controls.caption.value,tx,imageY+hs*5.35,tw,Math.round(w*.028),8);
}

function render() {
  setCanvasSize();
  drawPaper();
  if (controls.layout.value === "korean") drawKorean();
  else if (controls.layout.value === "modern") drawModern();
  else drawClassic();
}

function canvasBlob() {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("이미지를 만들지 못했습니다.")), "image/png", 1);
  });
}

$("downloadBtn").addEventListener("click", async () => {
  try {
    render();
    const blob = await canvasBlob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const date = (controls.dateText.value || "memory").replace(/[^\dA-Za-z가-힣]+/g,"-");
    a.href=url;a.download=`bpaper-${date}.png`;
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
    setStatus("PNG 파일을 저장했습니다.");
  } catch(e) { setStatus(e.message); }
});

$("shareBtn").addEventListener("click", async () => {
  try {
    render();
    const blob = await canvasBlob();
    const file = new File([blob],"bpaper-memory.png",{type:"image/png"});
    if (navigator.canShare && navigator.canShare({files:[file]})) {
      await navigator.share({files:[file],title:"BPaper",text:"Made with BPaper"});
      setStatus("공유 메뉴를 열었습니다.");
    } else {
      setStatus("이 브라우저는 이미지 공유를 지원하지 않아 PNG로 저장합니다.");
      $("downloadBtn").click();
    }
  } catch(e) {
    if (e.name !== "AbortError") setStatus("공유하지 못했습니다.");
  }
});

$("resetBtn").addEventListener("click", () => {
  Object.entries(defaults).forEach(([key,val]) => {
    if (key === "photoTone") {
      const tone = document.querySelector(`input[name="photoTone"][value="${val}"]`);
      if (tone) tone.checked = true;
    } else {
      controls[key].value = val;
    }
  });
  controls.dateText.value = today.toLocaleDateString("en-CA").replaceAll("-", ".");
  uploadedImage = null;
  controls.photo.value = "";
  $("brightnessValue").textContent = defaults.brightness;
  $("grainValue").textContent = defaults.grain;
  setStatus("초기 상태로 돌아왔습니다.");
  render();
});

function setStatus(text) {
  $("status").textContent = text;
  clearTimeout(setStatus.timer);
  setStatus.timer = setTimeout(()=> $("status").textContent="",3500);
}

render();

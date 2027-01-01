// Baut die öffentliche Spielversion nach ./public-dist:
// kopiert spacejack/, minifiziert die Skripte in index.html (schwer lesbar),
// lässt Entwickler-Dateien weg und legt .nojekyll an (für /.well-known/).
import fs from "fs";import path from "path";import {minify} from "terser";
const SRC="spacejack",OUT="public-dist",SKIP=new Set(["live.json","balance.html","wiki.html","wiki","peerjs.min.js"]);
fs.rmSync(OUT,{recursive:true,force:true});
const cp=(a,b)=>{for(const f of fs.readdirSync(a,{withFileTypes:true})){if(SKIP.has(f.name))continue;const s=path.join(a,f.name),d=path.join(b,f.name);if(f.isDirectory()){fs.mkdirSync(d,{recursive:true});cp(s,d)}else fs.copyFileSync(s,d)}};
fs.mkdirSync(OUT,{recursive:true});cp(SRC,OUT);
// Stand der Entwicklerseite (live.json) fest einbauen: nur Balancing, Beute und normale Beute
const LJ=(()=>{try{const j=JSON.parse(fs.readFileSync(path.join(SRC,"live.json"),"utf8")),o={};for(const k of ["bal","loot","std"])if(j[k]&&Object.keys(j[k]).length)o[k]=j[k];return Object.keys(o).length?o:null}catch(e){return null}})();
const p=path.join(OUT,"index.html");let h=fs.readFileSync(p,"utf8").replace("const PUB=/*PUB*/0","const PUB=1").replace("const LVP=/*LVP*/null","const LVP="+JSON.stringify(LJ)),out="",i=0,n=0;
for(;;){const a=h.indexOf("<script>",i);if(a<0){out+=h.slice(i);break}const b=h.indexOf("</script>",a);
  const r=await minify(h.slice(a+8,b),{compress:{passes:1},mangle:true,format:{comments:false}});
  out+=h.slice(i,a+8)+r.code;i=b;n++}
fs.writeFileSync(p,out.replace("</head>","<style>#m-wiki,#m-xupl,#m-all{display:none!important}</style></head>"));
// Auf der eigenen Domain liegt das Spiel im Hauptordner: Geltungsbereich der App = "./"
{const m=path.join(OUT,"manifest.webmanifest");if(fs.existsSync(m))fs.writeFileSync(m,fs.readFileSync(m,"utf8").replace(/"scope":\s*"\.\.\/"/,'"scope": "./"'))}fs.writeFileSync(path.join(OUT,".nojekyll"),"");
// Ohne Mehrspieler: peerjs nicht vorab speichern (sonst scheitert die Offline-Installation)
{const w=path.join(OUT,"sw.js");fs.writeFileSync(w,fs.readFileSync(w,"utf8").replace(/,\s*"peerjs\.min\.js"/,""))}
console.log(`Fertig: ${n} Skripte minifiziert, ${(fs.statSync(p).size/1024).toFixed(0)} KB`);

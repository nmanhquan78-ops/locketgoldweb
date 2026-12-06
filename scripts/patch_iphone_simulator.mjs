import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TARGET_HTML = path.resolve(__dirname, "../public/iphone18-simulator.html");
const SOURCE_HTML = process.argv[2] || process.env.SIMULATOR_SOURCE || TARGET_HTML;

let html = fs.readFileSync(SOURCE_HTML, "utf8");

function replaceExact(target, replacement, label) {
  const idx = html.indexOf(target);
  if (idx === -1) {
    throw new Error(`Pattern not found for: ${label}`);
  }
  html = html.slice(0, idx) + replacement + html.slice(idx + target.length);
}

replaceExact(
  'screenOff:!1,locked:!0,faceId:"idle",openApp:null,appOrigin:null,recentApps:[],showCC:!1,showNC:!1,showSwitcher:!1,homePage:0,hud:null,deviceColor:"glacier",darkMode:!1',
  'screenOff:!1,locked:!1,faceId:"idle",openApp:(typeof window<"u"&&new URLSearchParams(window.location.search).get("app"))||"fforum",appOrigin:null,recentApps:["fforum","photos","music"],showCC:!1,showNC:!1,showSwitcher:!1,homePage:0,hud:null,deviceColor:"glacier",darkMode:!0',
  "default openApp + unlocked + darkMode"
);

replaceExact(
  'ffIcon=()=>t.jsxs(Se,{bg:"url(#g-fforum)",defs:t.jsx(Ve,{id:"g-fforum",a:"#22201E",b:"#0D0D0C"}),children:[t.jsx("rect",{x:"14",y:"13",width:"6",height:"34",rx:"2",fill:"#fff"}),t.jsx("rect",{x:"14",y:"13",width:"28",height:"6",rx:"2",fill:"#fff"}),t.jsx("rect",{x:"14",y:"27",width:"19",height:"5.5",rx:"1.8",fill:"#fff"}),t.jsx("path",{d:"M30 33l5 5 11-12",fill:"none",stroke:"#E04A32",strokeWidth:"4",strokeLinecap:"round",strokeLinejoin:"round"})]})',
  'ffIcon=()=>t.jsxs(Se,{bg:"url(#g-fforum)",defs:t.jsx(Ve,{id:"g-fforum",a:"#FDE047",b:"#D97706"}),children:[t.jsx("path",{d:"M30 46.5c-.6 0-1.2-.2-1.7-.6C20.1 39.7 13 33.4 13 24.8c0-5.4 4.2-9.5 9.4-9.5 3.1 0 5.9 1.5 7.6 3.9 1.7-2.4 4.5-3.9 7.6-3.9 5.2 0 9.4 4.1 9.4 9.5 0 8.6-7.1 14.9-15.3 21.1-.5.4-1.1.6-1.7.6z",fill:"#18140C"}),t.jsx("circle",{cx:"43",cy:"17",r:"3.2",fill:"#FFFBEB"})]})',
  "ffIcon -> Locket Gold Icon"
);

replaceExact('fforum:"F-Forum"', 'fforum:"Locket"', "ic English label");
replaceExact('"fforum":"F-Forum"', '"fforum":"Locket"', "icVi Vietnamese label");

const v5Start = html.indexOf("function V5(");
const v5End = html.indexOf("function S5(");
if (v5Start === -1 || v5End === -1) throw new Error("V5/S5 boundaries missing");
const customV5 = `function V5({onLaunch:i}){return t.jsxs("button",{onClick:r=>i("fforum",r.currentTarget),className:"relative w-[158px] h-[158px] rounded-[24px] overflow-hidden text-left text-white p-3 flex flex-col justify-between press cursor-pointer",style:{background:"linear-gradient(155deg,#132238 0%,#1E293B 48%,#291D10 100%)",border:"1.5px solid rgba(251,191,36,0.45)",boxShadow:"0 12px 28px -10px rgba(0,0,0,0.45)"},children:[t.jsx("div",{className:"icon-gloss absolute inset-0 rounded-[24px]"}),t.jsxs("svg",{viewBox:"0 0 140 140",className:"absolute inset-0 w-full h-full pointer-events-none",children:[t.jsx("circle",{cx:"26",cy:"24",r:"1.8",fill:"#fff",opacity:"0.7"}),t.jsx("circle",{cx:"114",cy:"20",r:"2",fill:"#FDE047",opacity:"0.8"}),t.jsx("circle",{cx:"98",cy:"44",r:"1.5",fill:"#fff",opacity:"0.6"}),t.jsx("circle",{cx:"70",cy:"86",r:"34",fill:"#F59E0B",opacity:"0.18"}),t.jsx("path",{d:"M44 106 Q70 94 96 106 L88 122 L52 122 Z",fill:"#D97706"}),t.jsx("circle",{cx:"70",cy:"78",r:"22",fill:"#FBBF24"}),t.jsx("ellipse",{cx:"70",cy:"84",rx:"15",ry:"12",fill:"#FEF3C7"}),t.jsx("path",{d:"M51 64 L56 44 L67 58 Z",fill:"#D97706"}),t.jsx("path",{d:"M89 64 L84 44 L73 58 Z",fill:"#D97706"}),t.jsx("path",{d:"M52 58 L70 36 L88 58 Z",fill:"#DC2626"}),t.jsx("rect",{x:"50",y:"55",width:"40",height:"6",rx:"3",fill:"#FFF"}),t.jsx("circle",{cx:"70",cy:"35",r:"5",fill:"#FFF"}),t.jsx("rect",{x:"58",y:"73",width:"10",height:"6",rx:"2",fill:"#111"}),t.jsx("rect",{x:"72",y:"73",width:"10",height:"6",rx:"2",fill:"#111"}),t.jsx("circle",{cx:"70",cy:"82",r:"2.6",fill:"#111"})]}),t.jsxs("div",{className:"relative z-10 flex items-center justify-between",children:[t.jsx("span",{className:"px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase",style:{background:"rgba(251,191,36,0.22)",color:"#FDE047",border:"1px solid rgba(251,191,36,0.4)"},children:"GOLD"}),t.jsx("span",{className:"text-[10px] font-semibold text-white/80",children:"Noel"})]}),t.jsxs("div",{className:"relative z-10",children:[t.jsx("div",{className:"text-[12px] font-bold leading-tight text-white drop-shadow",children:"Shiba Chill"}),t.jsx("div",{className:"text-[10px] text-amber-200/85",children:"108 bạn · chạm mở"})]})]})}`;
html = html.slice(0, v5Start) + customV5 + html.slice(v5End);

replaceExact(
  'j=(V,S)=>{if(S.velocity.y<-500||S.offset.y<-220){n();return}if(S.offset.y<-70){r(),jr(d,0,{type:"spring",stiffness:300,damping:30}),jr(p,0);return}',
  'j=(V,S)=>{if(S.velocity.y<-300||S.offset.y<-85){n();return}if(S.offset.y<-45){r(),jr(d,0,{type:"spring",stiffness:300,damping:30}),jr(p,0);return}',
  "lower RU pan-up threshold"
);
replaceExact(
  't.jsx(se.div,{className:"absolute bottom-0 left-0 right-0 h-[34px] z-[90] touch-none",onPan:k,onPanEnd:j,onClick:()=>{},children:t.jsx("div",{className:"absolute bottom-[8px] left-1/2 -translate-x-1/2 w-[139px] h-[5px] rounded-full"',
  't.jsx(se.div,{className:"absolute bottom-0 left-0 right-0 h-[42px] z-[90] touch-none cursor-pointer",title:"Vuốt lên hoặc chạm để về Màn hình chính",onPan:k,onPanEnd:j,onClick:()=>n(),children:t.jsx("div",{className:"absolute bottom-[9px] left-1/2 -translate-x-1/2 w-[146px] h-[5.5px] rounded-full transition-transform hover:scale-x-105"',
  "Home Bar clickable + easier swipe"
);

replaceExact(
  'style:ffE?{paddingBottom:36}:void 0',
  'style:ffE?{paddingBottom:0}:void 0',
  "remove embed bottom color bar padding"
);

replaceExact(
  '!n&&t.jsx("div",{className:"absolute bottom-2 left-0 right-0 flex justify-center gap-3"',
  '!n&&!ffE&&t.jsx("div",{className:"absolute bottom-2 left-0 right-0 flex justify-center gap-3"',
  "hide 4 color dots in embed=phone"
);

const ffStart = html.indexOf("function FFApp(){");
const drStart = html.indexOf("const Dr={", ffStart);
if (ffStart === -1 || drStart === -1) throw new Error("FFApp/Dr boundary missing");

const locketAppCode = `function FFApp(){
  const {goHome:goPhoneHome}=qe();
  const [sceneIdx,setSceneIdx]=K.useState(0);
  const [hearts,setHearts]=K.useState([]);
  const [flash,setFlash]=K.useState(!1);
  const [likes,setLikes]=K.useState(108);
  const [season,setSeason]=K.useState(()=>{
    try{
      if(window.__locketSeason)return window.__locketSeason;
      const sp=new URLSearchParams(window.location.search).get("season");
      if(sp)return sp;
    }catch{}
    const d=new Date(),m=d.getMonth()+1;
    if(m===12)return"christmas";
    if(m===10||m===11)return"halloween";
    if(m===1||m===2)return"tet";
    return"christmas";
  });

  K.useEffect(()=>{
    const h=(e)=>{
      if(e.data&&e.data.type==="locket:season"&&e.data.season){
        window.__locketSeason=e.data.season;
        setSeason(e.data.season);
      }
    };
    window.addEventListener("message",h);
    return()=>window.removeEventListener("message",h);
  },[]);

  const scenes=[
    {
      id:"shiba",
      caption:"Shiba đi phát quà Noel",
      user:"bas.ceo",
      time:"vừa xong",
      bg:"linear-gradient(160deg,#0A192F 0%,#162A4A 48%,#2E1C0E 100%)"
    },
    {
      id:"tree",
      caption:"56 khung viền Noel & Gold",
      user:"minh.anh",
      time:"2 phút",
      bg:"linear-gradient(155deg,#0B241A 0%,#143B2B 52%,#2A1E0A 100%)"
    },
    {
      id:"squad",
      caption:"Up ảnh HD · Kèm Free Spotify",
      user:"khanh.vy",
      time:"5 phút",
      bg:"linear-gradient(160deg,#23150B 0%,#442810 52%,#141418 100%)"
    }
  ];
  const cur=scenes[sceneIdx%scenes.length];

  const popHeart=(kind="heart")=>{
    const id=Date.now()+Math.random();
    const x=18+Math.random()*64;
    setLikes(v=>v+1);
    setHearts(prev=>[...prev.slice(-9),{id,x,kind}]);
    setTimeout(()=>setHearts(prev=>prev.filter(h=>h.id!==id)),1150);
  };

  const triggerShutter=()=>{
    setFlash(!0);
    popHeart("star");
    popHeart("heart");
    setTimeout(()=>{
      setFlash(!1);
      setSceneIdx(i=>(i+1)%scenes.length);
    },160);
  };

  const MiniHeartSvg=(color="#FBBF24")=>t.jsx("svg",{viewBox:"0 0 24 24",width:"14",height:"14",fill:color,children:t.jsx("path",{d:"M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"})});
  const MiniStarSvg=(color="#FDE047")=>t.jsx("svg",{viewBox:"0 0 24 24",width:"14",height:"14",fill:color,children:t.jsx("path",{d:"M12 2l2.6 6.4 6.9.6-5.2 4.5 1.6 6.8L12 16.7l-5.9 3.6 1.6-6.8L2.5 9l6.9-.6z"})});
  const MiniSnowSvg=(color="#93C5FD")=>t.jsx("svg",{viewBox:"0 0 24 24",width:"14",height:"14",fill:"none",stroke:color,strokeWidth:"2",strokeLinecap:"round",children:[t.jsx("path",{d:"M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"})]});

  return t.jsxs("div",{
    className:"absolute inset-0 flex flex-col justify-between overflow-hidden select-none",
    style:{
      background:"radial-gradient(circle at 50% 15%, rgba(251,191,36,0.16), transparent 55%), #09090B",
      color:"#FAFAF9",
      padding:"54px 16px 42px"
    },
    children:[
      t.jsxs("div",{
        className:"flex items-center justify-between gap-2 z-10",
        children:[
          t.jsxs("div",{
            className:"flex items-center gap-2 px-3 py-1.5 rounded-full",
            style:{background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.12)"},
            children:[
              t.jsx("span",{className:"w-2 h-2 rounded-full bg-emerald-400 animate-pulse"}),
              t.jsx("span",{className:"text-[12px] font-bold text-white",children:"108 bạn"})
            ]
          }),
          t.jsx("div",{
            className:"flex items-center gap-1.5 px-3 py-1.5 rounded-full",
            style:{background:"linear-gradient(135deg,#FDE047,#F59E0B)",color:"#18140C"},
            children:t.jsx("span",{className:"text-[10.5px] font-black tracking-wide",children:season==="christmas"?"LOCKET GOLD · NOEL":season==="tet"?"LOCKET GOLD · TẾT":season==="halloween"?"LOCKET GOLD · MA QUÁI":"LOCKET GOLD VIP"})
          }),
          t.jsx("button",{
            type:"button",
            onClick:goPhoneHome,
            className:"px-2.5 py-1.5 rounded-full text-[11px] font-bold text-amber-200 hover:bg-white/10 transition-colors cursor-pointer",
            style:{background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.12)"},
            children:"iOS 26"
          })
        ]
      }),

      t.jsxs("div",{
        onClick:()=>popHeart("heart"),
        className:"relative w-full aspect-square rounded-[36px] overflow-hidden cursor-pointer shadow-2xl my-auto",
        style:{
          background:cur.bg,
          border:"2.5px solid rgba(251,191,36,0.65)",
          boxShadow:"0 22px 45px -16px rgba(0,0,0,0.85), 0 0 28px -8px rgba(251,191,36,0.3)"
        },
        children:[
          cur.id==="shiba"&&t.jsxs("svg",{
            viewBox:"0 0 320 320",
            className:"absolute inset-0 w-full h-full",
            children:[
              t.jsx("circle",{cx:"260",cy:"58",r:"26",fill:"#FEF08A",opacity:"0.88"}),
              t.jsx("circle",{cx:"260",cy:"58",r:"40",fill:"#FBBF24",opacity:"0.15"}),
              t.jsx("path",{d:"M0 245 Q90 212 190 240 T320 228 L320 320 L0 320 Z",fill:"#E2E8F0",opacity:"0.92"}),
              t.jsx("path",{d:"M0 268 Q120 242 320 264 L320 320 L0 320 Z",fill:"#F8FAFC"}),
              t.jsx("path",{d:"M56 135 L24 235 L88 235 Z",fill:"#15803D"}),
              t.jsx("path",{d:"M56 108 L32 186 L80 186 Z",fill:"#16A34A"}),
              t.jsx("circle",{cx:"56",cy:"102",r:"6",fill:"#FDE047"}),
              t.jsx("circle",{cx:"46",cy:"162",r:"4.5",fill:"#EF4444"}),
              t.jsx("circle",{cx:"66",cy:"174",r:"4.5",fill:"#FBBF24"}),
              t.jsx("circle",{cx:"42",cy:"210",r:"4.5",fill:"#38BDF8"}),
              t.jsx("circle",{cx:"70",cy:"216",r:"4.5",fill:"#EF4444"}),
              t.jsxs(se.g,{
                animate:{y:[0,-8,0],rotate:[-3,3,-3]},
                transition:{duration:2.2,repeat:Infinity,ease:"easeInOut"},
                style:{transformOrigin:"175px 210px"},
                children:[
                  t.jsx("rect",{x:"118",y:"238",width:"118",height:"16",rx:"8",fill:"#F59E0B",stroke:"#FFF",strokeWidth:"2"}),
                  t.jsx("path",{d:"M134 246 H220",stroke:"#18140C",strokeWidth:"2.5",strokeLinecap:"round",strokeDasharray:"8 6"}),
                  t.jsx("path",{d:"M150 238 L156 196 C158 184 196 184 198 196 L204 238 Z",fill:"#F59E0B"}),
                  t.jsx("ellipse",{cx:"177",cy:"216",rx:"14",ry:"18",fill:"#FEF3C7"}),
                  t.jsx("path",{d:"M152 192 Q177 204 202 192 Q212 196 226 190",stroke:"#DC2626",strokeWidth:"10",strokeLinecap:"round",fill:"none"}),
                  t.jsx("path",{d:"M146 154 L152 126 L166 144 Z",fill:"#D97706"}),
                  t.jsx("path",{d:"M208 154 L202 126 L188 144 Z",fill:"#D97706"}),
                  t.jsx("ellipse",{cx:"177",cy:"166",rx:"32",ry:"26",fill:"#FBBF24"}),
                  t.jsx("ellipse",{cx:"177",cy:"174",rx:"22",ry:"16",fill:"#FFFBEB"}),
                  t.jsx("path",{d:"M146 150 Q174 106 212 134 L198 150 Z",fill:"#DC2626"}),
                  t.jsx("circle",{cx:"214",cy:"136",r:"7",fill:"#FFF"}),
                  t.jsx("rect",{x:"144",y:"144",width:"64",height:"10",rx:"5",fill:"#FFF"}),
                  t.jsx("rect",{x:"155",y:"160",width:"18",height:"9",rx:"3",fill:"#111"}),
                  t.jsx("rect",{x:"181",y:"160",width:"18",height:"9",rx:"3",fill:"#111"}),
                  t.jsx("line",{x1:"173",y1:"164",x2:"181",y2:"164",stroke:"#111",strokeWidth:"2.5"}),
                  t.jsx("circle",{cx:"177",cy:"174",r:"3.5",fill:"#111"}),
                  t.jsx("path",{d:"M170 180 Q177 187 184 180",stroke:"#111",strokeWidth:"2.4",strokeLinecap:"round",fill:"none"})
                ]
              }),
              t.jsxs(se.g,{
                animate:{y:[0,260]},
                transition:{duration:4.5,repeat:Infinity,ease:"linear"},
                children:[
                  t.jsx("circle",{cx:"48",cy:"20",r:"2.8",fill:"#FFF",opacity:"0.8"}),
                  t.jsx("circle",{cx:"124",cy:"45",r:"2.2",fill:"#FDE047",opacity:"0.8"}),
                  t.jsx("circle",{cx:"210",cy:"12",r:"3",fill:"#FFF",opacity:"0.75"}),
                  t.jsx("circle",{cx:"288",cy:"65",r:"2.4",fill:"#FFF",opacity:"0.8"}),
                  t.jsx("circle",{cx:"88",cy:"-40",r:"2.6",fill:"#FFF",opacity:"0.7"}),
                  t.jsx("circle",{cx:"242",cy:"-20",r:"2.8",fill:"#FDE047",opacity:"0.75"})
                ]
              })
            ]
          }),

          cur.id==="tree"&&t.jsxs("svg",{
            viewBox:"0 0 320 320",
            className:"absolute inset-0 w-full h-full",
            children:[
              t.jsx("circle",{cx:"160",cy:"155",r:"105",fill:"#FBBF24",opacity:"0.12"}),
              t.jsx("path",{d:"M160 54 L90 232 L230 232 Z",fill:"#15803D"}),
              t.jsx("path",{d:"M160 40 L106 168 L214 168 Z",fill:"#16A34A"}),
              t.jsx("path",{d:"M160 26 L124 110 L196 110 Z",fill:"#22C55E"}),
              t.jsx("rect",{x:"148",y:"232",width:"24",height:"30",fill:"#78350F"}),
              t.jsx("circle",{cx:"160",cy:"22",r:"11",fill:"#FDE047"}),
              t.jsxs(se.g,{
                animate:{scale:[1,1.08,1]},
                transition:{duration:1.4,repeat:Infinity},
                style:{transformOrigin:"160px 140px"},
                children:[
                  t.jsx("circle",{cx:"140",cy:"95",r:"6",fill:"#EF4444"}),
                  t.jsx("circle",{cx:"180",cy:"130",r:"6.5",fill:"#FDE047"}),
                  t.jsx("circle",{cx:"130",cy:"176",r:"7",fill:"#38BDF8"}),
                  t.jsx("circle",{cx:"192",cy:"205",r:"7",fill:"#FB7185"}),
                  t.jsx("circle",{cx:"158",cy:"148",r:"5.5",fill:"#FFF"})
                ]
              }),
              t.jsxs(se.g,{
                animate:{y:[0,-6,0]},
                transition:{duration:1.8,repeat:Infinity},
                children:[
                  t.jsx("rect",{x:"205",y:"218",width:"52",height:"44",rx:"7",fill:"#F59E0B"}),
                  t.jsx("rect",{x:"227",y:"218",width:"8",height:"44",fill:"#DC2626"}),
                  t.jsx("rect",{x:"201",y:"212",width:"60",height:"12",rx:"4",fill:"#FBBF24"}),
                  t.jsx("circle",{cx:"231",cy:"208",r:"7",fill:"#DC2626"})
                ]
              })
            ]
          }),

          cur.id==="squad"&&t.jsx("div",{
            className:"absolute inset-0 flex flex-col items-center justify-center p-5 gap-3",
            children:t.jsxs("div",{
              className:"grid grid-cols-2 gap-3 w-full max-w-[238px]",
              children:[
                t.jsxs("div",{className:"rounded-2xl p-3 bg-amber-400/20 border border-amber-300/40 text-center -rotate-3",children:[t.jsx("div",{className:"flex justify-center",children:MiniHeartSvg("#FBBF24")}),t.jsx("div",{className:"text-[11px] font-bold mt-1.5 text-amber-100",children:"Shiba Gold"})]}),
                t.jsxs("div",{className:"rounded-2xl p-3 bg-emerald-400/20 border border-emerald-300/40 text-center rotate-3",children:[t.jsx("div",{className:"flex justify-center",children:MiniStarSvg("#4ADE80")}),t.jsx("div",{className:"text-[11px] font-bold mt-1.5 text-emerald-100",children:"Spotify Free"})]}),
                t.jsxs("div",{className:"rounded-2xl p-3 bg-rose-400/20 border border-rose-300/40 text-center rotate-2",children:[t.jsx("div",{className:"flex justify-center",children:MiniSnowSvg("#FDA4AF")}),t.jsx("div",{className:"text-[11px] font-bold mt-1.5 text-rose-100",children:"Khung Noel"})]}),
                t.jsxs("div",{className:"rounded-2xl p-3 bg-sky-400/20 border border-sky-300/40 text-center -rotate-2",children:[t.jsx("div",{className:"flex justify-center",children:MiniStarSvg("#93C5FD")}),t.jsx("div",{className:"text-[11px] font-bold mt-1.5 text-sky-100",children:"Nét 1080p"})]})
              ]
            })
          }),

          hearts.map(h=>t.jsx(se.div,{
            initial:{opacity:1,y:0,scale:0.85},
            animate:{opacity:0,y:-150,scale:1.65},
            transition:{duration:1.1,ease:"easeOut"},
            className:"absolute bottom-14 pointer-events-none",
            style:{left:h.x+"%"},
            children:h.kind==="snow"?MiniSnowSvg("#93C5FD"):h.kind==="star"?MiniStarSvg("#FDE047"):MiniHeartSvg("#FBBF24")
          },h.id)),

          flash&&t.jsx("div",{className:"absolute inset-0 bg-white/85 pointer-events-none z-20"}),

          t.jsxs("div",{
            className:"absolute bottom-3.5 inset-x-3.5 flex items-center justify-between gap-2 px-3.5 py-2 rounded-2xl backdrop-blur-md",
            style:{background:"rgba(9,9,11,0.72)",border:"1px solid rgba(255,255,255,0.16)"},
            children:[
              t.jsxs("div",{
                className:"min-w-0",
                children:[
                  t.jsx("div",{className:"text-[13px] font-bold text-white truncate",children:cur.caption}),
                  t.jsxs("div",{className:"text-[11px] text-amber-300/90 font-medium",children:["@",cur.user," · ",cur.time]})
                ]
              }),
              t.jsxs("span",{
                className:"inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0",
                style:{background:"rgba(251,191,36,0.2)",color:"#FDE047"},
                children:[MiniHeartSvg("#FDE047"),likes]
              })
            ]
          })
        ]
      }),

      t.jsxs("div",{
        className:"flex flex-col gap-3 z-10",
        children:[
          t.jsx("div",{
            className:"flex items-center justify-center gap-2",
            children:[
              {k:"heart",lb:"Thả tim",ic:MiniHeartSvg("#FBBF24")},
              {k:"snow",lb:"Tuyết rơi",ic:MiniSnowSvg("#93C5FD")},
              {k:"star",lb:"Tỏa sáng",ic:MiniStarSvg("#FDE047")}
            ].map(item=>t.jsxs("button",{
              type:"button",
              onClick:()=>popHeart(item.k),
              className:"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold bg-white/10 hover:bg-amber-400/25 border border-white/15 text-white transition-transform active:scale-90 cursor-pointer",
              children:[item.ic,item.lb]
            },item.k))
          }),
          t.jsxs("div",{
            className:"flex items-center justify-around px-3",
            children:[
              t.jsx("button",{
                type:"button",
                onClick:()=>setSceneIdx(i=>(i+scenes.length-1)%scenes.length),
                className:"w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-white cursor-pointer hover:bg-white/20",
                "aria-label":"Ảnh trước",
                children:t.jsxs("svg",{viewBox:"0 0 24 24",width:"20",height:"20",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[t.jsx("rect",{x:"3",y:"4",width:"18",height:"16",rx:"3"}),t.jsx("circle",{cx:"8.5",cy:"9.5",r:"1.5",fill:"currentColor"}),t.jsx("path",{d:"M4 17l5-5 4 4 3-3 4 4"})]})
              }),
              t.jsx("button",{
                type:"button",
                onClick:triggerShutter,
                "aria-label":"Chụp đổi cảnh Locket",
                className:"w-16 h-16 rounded-full border-[4px] border-amber-400 p-1 cursor-pointer active:scale-90 transition-transform",
                children:t.jsx("div",{className:"w-full h-full rounded-full bg-white"})
              }),
              t.jsx("button",{
                type:"button",
                onClick:goPhoneHome,
                "aria-label":"Mở màn hình chính iPhone",
                className:"w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-xs font-bold text-amber-300 cursor-pointer hover:bg-white/20",
                children:"iOS"
              })
            ]
          })
        ]
      })
    ]
  });
}
`;

html = html.slice(0, ffStart) + locketAppCode + html.slice(drStart);

fs.writeFileSync(TARGET_HTML, html, "utf8");
console.log("Successfully wrote patched iPhone 18 Pro simulator to:", TARGET_HTML);

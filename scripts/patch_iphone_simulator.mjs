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
const customV5 = `function V5({onLaunch:i}){return t.jsxs("button",{onClick:r=>i("fforum",r.currentTarget),className:"relative w-[158px] h-[158px] rounded-[24px] overflow-hidden text-left text-white p-3 flex flex-col justify-between press cursor-pointer",style:{backgroundColor:"#09090B",border:"1.5px solid rgba(251,191,36,0.55)",boxShadow:"0 12px 28px -10px rgba(0,0,0,0.55)"},children:[t.jsx("img",{src:"/assets/locket-xmas-shiba.jpg",alt:"Locket Gold",className:"absolute inset-0 w-full h-full object-cover",style:{objectPosition:"center 35%"}}),t.jsx("div",{className:"absolute inset-0 pointer-events-none",style:{background:"linear-gradient(180deg, rgba(9,9,11,0.45) 0%, rgba(9,9,11,0.08) 45%, rgba(9,9,11,0.82) 100%)"}}),t.jsx("div",{className:"icon-gloss absolute inset-0 rounded-[24px]"}),t.jsxs("div",{className:"relative z-10 flex items-center justify-between",children:[t.jsx("span",{className:"px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase",style:{background:"rgba(251,191,36,0.92)",color:"#18140C"},children:"GOLD"}),t.jsx("span",{className:"px-2 py-0.5 rounded-full text-[9px] font-bold",style:{background:"rgba(9,9,11,0.65)",color:"#FDE047",border:"1px solid rgba(251,191,36,0.35)"},children:"Noel"})]}),t.jsxs("div",{className:"relative z-10",children:[t.jsx("div",{className:"text-[12px] font-bold leading-tight text-white",children:"Shiba Chill"}),t.jsx("div",{className:"text-[10px]",style:{color:"rgba(253,230,138,0.9)"},children:"108 bạn · chạm mở"})]})]})}`;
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
  const [rim,setRim]=K.useState("gold");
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
      type:"image",
      src:"/assets/locket-xmas-shiba.jpg",
      caption:"Shiba đi dạo Noel",
      user:"bas.ceo",
      time:"vừa xong",
      tag:"GOLD 4K"
    },
    {
      id:"cocoa",
      type:"image",
      src:"/assets/locket-xmas-cocoa.jpg",
      caption:"Gửi ảnh 4K nét căng",
      user:"minh.anh",
      time:"2 phút",
      tag:"NOEL"
    },
    {
      id:"video",
      type:"video",
      src:"/assets/Gradient_Lab_001.mp4",
      poster:"/assets/Gradient_Lab_001_poster.jpg",
      caption:"Tặng kèm Spotify VIP",
      user:"khanh.vy",
      time:"5 phút",
      tag:"MUSIC"
    }
  ];
  const cur=scenes[sceneIdx%scenes.length];

  const rimStyles={
    gold:{
      border:"2.5px solid rgba(251,191,36,0.82)",
      boxShadow:"0 22px 46px -14px rgba(0,0,0,0.92), 0 0 32px -6px rgba(251,191,36,0.38)",
      accent:"#FDE047"
    },
    noel:{
      border:"2.5px solid rgba(239,68,68,0.82)",
      boxShadow:"0 22px 46px -14px rgba(0,0,0,0.92), 0 0 32px -6px rgba(220,38,38,0.38)",
      accent:"#FCA5A5"
    },
    neon:{
      border:"2.5px solid rgba(56,189,248,0.82)",
      boxShadow:"0 22px 46px -14px rgba(0,0,0,0.92), 0 0 32px -6px rgba(56,189,248,0.38)",
      accent:"#7DD3FC"
    }
  };
  const curRim=rimStyles[rim]||rimStyles.gold;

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

  const MiniHeartSvg=(color="#FBBF24")=>t.jsx("svg",{viewBox:"0 0 24 24",width:"13",height:"13",fill:color,children:t.jsx("path",{d:"M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"})});
  const MiniStarSvg=(color="#FDE047")=>t.jsx("svg",{viewBox:"0 0 24 24",width:"13",height:"13",fill:color,children:t.jsx("path",{d:"M12 2l2.6 6.4 6.9.6-5.2 4.5 1.6 6.8L12 16.7l-5.9 3.6 1.6-6.8L2.5 9l6.9-.6z"})});
  const MiniSnowSvg=(color="#93C5FD")=>t.jsx("svg",{viewBox:"0 0 24 24",width:"13",height:"13",fill:"none",stroke:color,strokeWidth:"2",strokeLinecap:"round",children:[t.jsx("path",{d:"M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"})]});
  const SpotifyDot=()=>t.jsxs("svg",{viewBox:"0 0 24 24",width:"14",height:"14",fill:"#22C55E",children:[t.jsx("circle",{cx:"12",cy:"12",r:"10",fill:"#22C55E"}),t.jsx("path",{d:"M7.5 9.8c3.2-.9 6.7-.7 9.4.7M8 12.6c2.6-.7 5.5-.5 7.7.6M8.7 15.2c2-.5 4.2-.4 6 .4",fill:"none",stroke:"#07100A",strokeWidth:"1.8",strokeLinecap:"round"})]});

  return t.jsxs("div",{
    className:"absolute inset-0 flex flex-col justify-between overflow-hidden select-none",
    style:{
      backgroundColor:"#070709",
      backgroundImage:"radial-gradient(circle at 50% 10%, rgba(251,191,36,0.14), transparent 52%)",
      color:"#FAFAF9",
      padding:"46px 15px 32px"
    },
    children:[
      t.jsxs("div",{
        className:"flex flex-col gap-2 z-10",
        children:[
          t.jsxs("div",{
            className:"flex items-center justify-between gap-2",
            children:[
              t.jsxs("div",{
                className:"flex items-center gap-1.5 px-2.5 py-1 rounded-full",
                style:{background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.14)"},
                children:[
                  t.jsx("span",{style:{width:7,height:7,borderRadius:99,background:"#34D399"}}),
                  t.jsx("span",{className:"text-[11px] font-bold text-white",children:"108 bạn"})
                ]
              }),
              t.jsx("div",{
                className:"flex items-center gap-1.5 px-3 py-1 rounded-full",
                style:{background:"linear-gradient(135deg,#FDE047,#F59E0B)",color:"#18140C"},
                children:t.jsx("span",{className:"text-[10px] font-black tracking-wide",children:season==="christmas"?"LOCKET GOLD · NOEL":season==="tet"?"LOCKET GOLD · TẾT":season==="halloween"?"LOCKET GOLD · MA QUÁI":"LOCKET GOLD VIP"})
              }),
              t.jsx("button",{
                type:"button",
                onClick:goPhoneHome,
                className:"px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer",
                style:{background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.14)",color:"#FDE68A"},
                children:"iOS 26"
              })
            ]
          }),
          t.jsxs("div",{
            className:"flex items-center justify-between gap-2 px-3 py-1.5 rounded-full",
            style:{background:"rgba(255,255,255,0.06)",border:"1px solid rgba(34,197,94,0.28)"},
            children:[
              t.jsxs("div",{
                className:"flex items-center gap-2 min-w-0",
                children:[
                  SpotifyDot(),
                  t.jsx("span",{className:"text-[11px] font-semibold truncate",style:{color:"#DCFCE7"},children:"Chill Xmas · Spotify FREE DNS"})
                ]
              }),
              t.jsx("span",{className:"text-[9.5px] font-extrabold tracking-wider px-1.5 py-0.5 rounded-full",style:{background:"rgba(34,197,94,0.2)",color:"#4ADE80"},children:"VIP"})
            ]
          })
        ]
      }),

      t.jsxs("div",{
        onClick:()=>popHeart("heart"),
        className:"relative overflow-hidden cursor-pointer",
        style:{
          width:"min(100%, 284px)",
          aspectRatio:"1 / 1",
          margin:"auto",
          flexShrink:0,
          borderRadius:30,
          backgroundColor:"#09090B",
          border:curRim.border,
          boxShadow:curRim.boxShadow
        },
        children:[
          cur.type==="video"?t.jsx("video",{
            src:cur.src,
            poster:cur.poster,
            autoPlay:!0,
            loop:!0,
            muted:!0,
            playsInline:!0,
            className:"absolute inset-0 w-full h-full object-cover"
          }):t.jsx("img",{
            src:cur.src,
            alt:cur.caption,
            className:"absolute inset-0 w-full h-full object-cover",
            style:{objectPosition:"center 40%"}
          }),

          t.jsx("div",{
            className:"absolute inset-0 pointer-events-none",
            style:{background:"linear-gradient(180deg, rgba(7,7,9,0.28) 0%, transparent 32%, rgba(7,7,9,0.72) 100%)"}
          }),

          cur.id==="video"&&t.jsxs("div",{
            className:"absolute pointer-events-none",
            style:{top:52,left:14,right:14,padding:"11px 13px",borderRadius:18,background:"rgba(9,9,11,0.78)",border:"1px solid rgba(251,191,36,0.42)",backdropFilter:"blur(10px)"},
            children:[
              t.jsxs("div",{
                className:"flex items-center gap-2.5",
                children:[
                  SpotifyDot(),
                  t.jsxs("div",{
                    className:"min-w-0",
                    children:[
                      t.jsx("div",{className:"text-[12px] font-bold text-white truncate",children:"All I Want For Xmas"}),
                      t.jsx("div",{className:"text-[10px]",style:{color:"#86EFAC"},children:"Spotify Premium · Tặng FREE trong DNS"})
                    ]
                  })
                ]
              })
            ]
          }),

          t.jsxs(se.div,{
            animate:{y:[0,290]},
            transition:{duration:5.4,repeat:Infinity,ease:"linear"},
            className:"absolute inset-0 pointer-events-none",
            children:[
              t.jsx("span",{style:{position:"absolute",left:"14%",top:"-6%",width:4,height:4,borderRadius:99,background:"#FFF",opacity:0.75}}),
              t.jsx("span",{style:{position:"absolute",left:"42%",top:"18%",width:3,height:3,borderRadius:99,background:"#FDE047",opacity:0.8}}),
              t.jsx("span",{style:{position:"absolute",left:"76%",top:"6%",width:4,height:4,borderRadius:99,background:"#FFF",opacity:0.7}}),
              t.jsx("span",{style:{position:"absolute",left:"88%",top:"40%",width:3,height:3,borderRadius:99,background:"#FDE047",opacity:0.75}})
            ]
          }),

          t.jsxs("div",{
            className:"absolute top-3 left-3.5 right-3.5 flex items-center justify-between pointer-events-none",
            children:[
              t.jsx("span",{
                className:"px-2.5 py-0.5 rounded-full text-[9.5px] font-extrabold tracking-wider",
                style:{background:"rgba(9,9,11,0.68)",color:curRim.accent,border:"1px solid rgba(255,255,255,0.16)"},
                children:cur.tag
              }),
              t.jsxs("div",{
                className:"flex items-center gap-1",
                children:scenes.map((sc,idx)=>t.jsx("span",{
                  style:{
                    width:idx===sceneIdx%scenes.length?16:6,
                    height:6,
                    borderRadius:99,
                    background:idx===sceneIdx%scenes.length?"#FBBF24":"rgba(255,255,255,0.38)",
                    transition:"all 200ms"
                  }
                },sc.id))
              })
            ]
          }),

          hearts.map(h=>t.jsx(se.div,{
            initial:{opacity:1,y:0,scale:0.85},
            animate:{opacity:0,y:-150,scale:1.65},
            transition:{duration:1.1,ease:"easeOut"},
            className:"absolute bottom-14 pointer-events-none",
            style:{left:h.x+"%"},
            children:h.kind==="snow"?MiniSnowSvg("#93C5FD"):h.kind==="star"?MiniStarSvg("#FDE047"):MiniHeartSvg("#FBBF24")
          },h.id)),

          flash&&t.jsx("div",{className:"absolute inset-0 pointer-events-none z-20",style:{backgroundColor:"rgba(255,255,255,0.85)"}}),

          t.jsxs("div",{
            className:"absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 px-3 py-2 rounded-2xl",
            style:{background:"rgba(9,9,11,0.78)",border:"1px solid rgba(255,255,255,0.16)"},
            children:[
              t.jsxs("div",{
                className:"min-w-0",
                children:[
                  t.jsx("div",{className:"text-[12.5px] font-bold text-white truncate",children:cur.caption}),
                  t.jsxs("div",{className:"text-[10.5px] font-medium",style:{color:"#FCD34D"},children:["@",cur.user," · ",cur.time]})
                ]
              }),
              t.jsxs("span",{
                className:"inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0",
                style:{background:"rgba(251,191,36,0.22)",color:"#FDE047"},
                children:[MiniHeartSvg("#FDE047"),likes]
              })
            ]
          })
        ]
      }),

      t.jsxs("div",{
        className:"flex flex-col gap-2.5 z-10",
        children:[
          t.jsx("div",{
            className:"flex items-center justify-center gap-1.5",
            children:[
              {k:"gold",lb:"Viền Gold",dot:"#FBBF24"},
              {k:"noel",lb:"Viền Noel",dot:"#EF4444"},
              {k:"neon",lb:"Viền Neon",dot:"#38BDF8"}
            ].map(item=>t.jsxs("button",{
              type:"button",
              onClick:()=>{setRim(item.k);popHeart(item.k==="noel"?"snow":"star");},
              className:"inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer",
              style:{
                background:rim===item.k?"rgba(251,191,36,0.22)":"rgba(255,255,255,0.08)",
                border:rim===item.k?"1px solid rgba(251,191,36,0.6)":"1px solid rgba(255,255,255,0.14)",
                color:rim===item.k?"#FDE047":"#E7E5E4"
              },
              children:[
                t.jsx("span",{style:{width:7,height:7,borderRadius:99,background:item.dot}}),
                item.lb
              ]
            },item.k)).concat(
              t.jsxs("button",{
                type:"button",
                onClick:()=>popHeart("heart"),
                className:"inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer",
                style:{background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.14)",color:"#FBBF24"},
                children:[MiniHeartSvg("#FBBF24"),"Tim"]
              },"heart")
            )
          }),
          t.jsxs("div",{
            className:"flex items-center justify-around",
            style:{padding:"0 12px",flexShrink:0},
            children:[
              t.jsx("button",{
                type:"button",
                onClick:()=>setSceneIdx(i=>(i+1)%scenes.length),
                className:"flex items-center justify-center text-white cursor-pointer",
                style:{width:40,height:40,borderRadius:14,background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.14)"},
                "aria-label":"Đổi khoảnh khắc",
                children:t.jsxs("svg",{viewBox:"0 0 24 24",width:"18",height:"18",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[t.jsx("rect",{x:"3",y:"4",width:"18",height:"16",rx:"3"}),t.jsx("circle",{cx:"8.5",cy:"9.5",r:"1.5",fill:"currentColor"}),t.jsx("path",{d:"M4 17l5-5 4 4 3-3 4 4"})]})
              }),
              t.jsx("button",{
                type:"button",
                onClick:triggerShutter,
                "aria-label":"Chụp đổi cảnh Locket",
                className:"rounded-full cursor-pointer transition-transform",
                style:{width:54,height:54,padding:4,border:"3.5px solid #FBBF24",flexShrink:0},
                children:t.jsx("div",{className:"w-full h-full rounded-full",style:{backgroundColor:"#FFFFFF"}})
              }),
              t.jsx("button",{
                type:"button",
                onClick:goPhoneHome,
                "aria-label":"Mở màn hình chính iPhone",
                className:"flex items-center justify-center text-xs font-bold cursor-pointer",
                style:{width:40,height:40,borderRadius:14,background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.14)",color:"#FDE047"},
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

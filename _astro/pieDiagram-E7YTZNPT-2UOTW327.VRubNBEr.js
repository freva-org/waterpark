import{t as e}from"./chunk-VII2H2IX.D8En3PUl.js";import{M as t}from"./chunk-KOCW2XDZ.DP2-vjYU.js";import{p}from"./render-O7CIS3YK.DUpqw3YO.js";import{t as r}from"./ordinal.BAxfPAgN.js";import{h,i}from"./chunk-S2UQUSRU.BDdOgslz.js";import{t as g}from"./arc.DZZhQgwA.js";import{t as s}from"./pie.Bl__IGwV.js";import"./chunk-WGJ4HU3W.CIvJXw4P.js";import{C,E,J as u,Q as d,Y as f,b,l,m,o,x}from"./chunk-W7FHEGFS.BQ4rak85.js";import{t as v}from"./chunk-YJFJOXZG.Cu7ZjN6p.js";import{n}from"./chunk-AMVFOWMQ.znu94Pz3.js";import"./src.Wi8jfEzq.js";var y=m.pie,_={sections:new Map,showData:!1,config:y},S=_.sections,c=_.showData,w=structuredClone(y),T={getConfig:n(()=>structuredClone(w),`getConfig`),clear:n(()=>{S=new Map,c=_.showData,o()},`clear`),setDiagramTitle:d,getDiagramTitle:E,setAccTitle:f,getAccTitle:x,setAccDescription:u,getAccDescription:b,addSection:n(({label:e,value:t})=>{if(t<0)throw Error(`"${e}" has invalid value: ${t}. Negative values are not allowed in pie charts. All slice values must be >= 0.`);S.has(e)||(S.set(e,t),v.debug(`added new section: ${e}, with value: ${t}`))},`addSection`),getSections:n(()=>S,`getSections`),setShowData:n(e=>{c=e},`setShowData`),getShowData:n(()=>c,`getShowData`)},a=n((t,p)=>{e(t,p),p.setShowData(t.showData),t.sections.map(p.addSection)},`populateDb`),D={parse:n(async e=>{let p=await t(`pie`,e);v.debug(p),a(p,T)},`parse`)},O=n(e=>`
  .pieCircle{
    stroke: ${e.pieStrokeColor};
    stroke-width : ${e.pieStrokeWidth};
    opacity : ${e.pieOpacity};
  }
  .pieCircle.highlighted{
    scale: 1.05;
    opacity: 1;
  }
  .pieCircle.highlightedOnHover:hover{
    transition-duration: 250ms;
    scale: 1.05;
    opacity: 1;
  }
  .pieOuterCircle{
    stroke: ${e.pieOuterStrokeColor};
    stroke-width: ${e.pieOuterStrokeWidth};
    fill: none;
  }
  .pieTitleText {
    text-anchor: middle;
    font-size: ${e.pieTitleTextSize};
    fill: ${e.pieTitleTextColor};
    font-family: ${e.fontFamily};
  }
  .slice {
    font-family: ${e.fontFamily};
    fill: ${e.pieSectionTextColor};
    font-size:${e.pieSectionTextSize};
    // fill: white;
  }
  .legend text {
    fill: ${e.pieLegendTextColor};
    font-family: ${e.fontFamily};
    font-size: ${e.pieLegendTextSize};
  }
`,`getStyles`),k=n(e=>{let t=[...e.values()].reduce((e,t)=>e+t,0),p=[...e.entries()].map(([e,t])=>({label:e,value:t})).filter(e=>e.value/t*100>=1);return s().value(e=>e.value).sort(null)(p)},`createPieArcs`),A={parser:D,db:T,renderer:{draw:n((e,t,s,E)=>{v.debug(`rendering pie chart
`+e);let u=E.db,d=C(),f=i(u.getConfig(),d.pie),b=p(t),m=b.append(`g`);m.attr(`transform`,`translate(225,225)`);let{themeVariables:o}=d,[x]=h(o.pieOuterStrokeWidth);x??=2;let n=f.legendPosition,y=f.textPosition,_=f.donutHole>0&&f.donutHole<=.9?f.donutHole:0,S=g().innerRadius(_*185).outerRadius(185),c=g().innerRadius(185*y).outerRadius(185*y),w=m.append(`g`);w.append(`circle`).attr(`cx`,0).attr(`cy`,0).attr(`r`,185+x/2).attr(`class`,`pieOuterCircle`);let T=u.getSections(),a=k(T),D=[o.pie1,o.pie2,o.pie3,o.pie4,o.pie5,o.pie6,o.pie7,o.pie8,o.pie9,o.pie10,o.pie11,o.pie12],O=0;T.forEach(e=>{O+=e});let A=a.filter(e=>(e.data.value/O*100).toFixed(0)!==`0`),j=r(D).domain([...T.keys()]);w.selectAll(`mySlices`).data(A).enter().append(`path`).attr(`d`,S).attr(`fill`,e=>j(e.data.label)).attr(`class`,e=>{let t=`pieCircle`;return f.highlightSlice===`hover`?t+=` highlightedOnHover`:f.highlightSlice===e.data.label&&(t+=` highlighted`),t}),w.selectAll(`mySlices`).data(A).enter().append(`text`).text(e=>(e.data.value/O*100).toFixed(0)+`%`).attr(`transform`,e=>`translate(`+c.centroid(e)+`)`).style(`text-anchor`,`middle`).attr(`class`,`slice`);let M=m.append(`text`).text(u.getDiagramTitle()).attr(`x`,0).attr(`y`,-200).attr(`class`,`pieTitleText`),N=[...T.entries()].map(([e,t])=>({label:e,value:t})),P=m.selectAll(`.legend`).data(N).enter().append(`g`).attr(`class`,`legend`);P.append(`rect`).attr(`width`,18).attr(`height`,18).style(`fill`,e=>j(e.label)).style(`stroke`,e=>j(e.label)),P.append(`text`).attr(`x`,22).attr(`y`,14).text(e=>u.getShowData()?`${e.label} [${e.value}]`:e.label);let F=Math.max(...P.selectAll(`text`).nodes().map(e=>e?.getBoundingClientRect().width??0)),I=450,L=490,R=N.length*22;switch(n){case`center`:P.attr(`transform`,(e,t)=>{let p=22*N.length/2,r=-F/2-22,h=t*22-p;return`translate(`+r+`,`+h+`)`});break;case`top`:I+=R,P.attr(`transform`,(e,t)=>`translate(${-F/2-22}, ${t*22-185})`),w.attr(`transform`,()=>`translate(0, ${R+22})`);break;case`bottom`:I+=R,P.attr(`transform`,(e,t)=>{let p=-F/2-22,r=t*22- -207;return`translate(`+p+`,`+r+`)`});break;case`left`:L+=22+F,P.attr(`transform`,(e,t)=>{let p=22*N.length/2;return`translate(-207,`+(t*22-p)+`)`}),w.attr(`transform`,()=>`translate(${F+18+4}, 0)`);break;default:L+=22+F,P.attr(`transform`,(e,t)=>{let p=22*N.length/2;return`translate(216,`+(t*22-p)+`)`})}let z=M.node()?.getBoundingClientRect().width??0,B=225-z/2,V=225+z/2,H=Math.min(0,B),U=Math.max(L,V)-H;b.attr(`viewBox`,`${H} 0 ${U} ${I}`),l(b,I,U,f.useMaxWidth)},`draw`)},styles:O};export{A as diagram};
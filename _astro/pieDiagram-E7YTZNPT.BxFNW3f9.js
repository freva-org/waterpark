import{t as e}from"./ordinal.BAxfPAgN.js";import{t}from"./chunk-JWPE2WC7.A3RzWITa.js";import{t as o}from"./arc.DZZhQgwA.js";import{t as r}from"./pie.Bl__IGwV.js";import{f}from"./mermaid.core.CVqzXGxn.js";import{i,p}from"./chunk-75Z2AOVW.UDU697-R.js";import{H,K as d,U,a,c,f as u,v,w,x,y}from"./chunk-DU6HZSFF.DlPeo1tP.js";import{t as _}from"./chunk-X3CZISLH.DKbib_Fn.js";import{n}from"./chunk-Y2CYZVJY.DsF7k-Jl.js";import{n as g}from"./mermaid-parser.core.CGCZN42m.js";import"./src.Wi8jfEzq.js";var b=u.pie,h={sections:new Map,showData:!1,config:b},S=h.sections,C=h.showData,m=structuredClone(b),T={getConfig:n(()=>structuredClone(m),`getConfig`),clear:n(()=>{S=new Map,C=h.showData,a()},`clear`),setDiagramTitle:d,getDiagramTitle:w,setAccTitle:U,getAccTitle:y,setAccDescription:H,getAccDescription:v,addSection:n(({label:e,value:t})=>{if(t<0)throw Error(`"${e}" has invalid value: ${t}. Negative values are not allowed in pie charts. All slice values must be >= 0.`);S.has(e)||(S.set(e,t),_.debug(`added new section: ${e}, with value: ${t}`))},`addSection`),getSections:n(()=>S,`getSections`),setShowData:n(e=>{C=e},`setShowData`),getShowData:n(()=>C,`getShowData`)},E=n((e,o)=>{t(e,o),o.setShowData(e.showData),e.sections.map(o.addSection)},`populateDb`),D={parse:n(async e=>{let t=await g(`pie`,e);_.debug(t),E(t,T)},`parse`)},O=n(e=>`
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
`,`getStyles`),k=n(e=>{let t=[...e.values()].reduce((e,t)=>e+t,0),o=[...e.entries()].map(([e,t])=>({label:e,value:t})).filter(e=>e.value/t*100>=1);return r().value(e=>e.value).sort(null)(o)},`createPieArcs`),A={parser:D,db:T,renderer:{draw:n((t,r,H,d)=>{_.debug(`rendering pie chart
`+t);let U=d.db,a=x(),u=i(U.getConfig(),a.pie),v=f(r),w=v.append(`g`);w.attr(`transform`,`translate(225,225)`);let{themeVariables:y}=a,[n]=p(y.pieOuterStrokeWidth);n??=2;let g=u.legendPosition,b=u.textPosition,h=u.donutHole>0&&u.donutHole<=.9?u.donutHole:0,S=o().innerRadius(h*185).outerRadius(185),C=o().innerRadius(185*b).outerRadius(185*b),m=w.append(`g`);m.append(`circle`).attr(`cx`,0).attr(`cy`,0).attr(`r`,185+n/2).attr(`class`,`pieOuterCircle`);let T=U.getSections(),E=k(T),D=[y.pie1,y.pie2,y.pie3,y.pie4,y.pie5,y.pie6,y.pie7,y.pie8,y.pie9,y.pie10,y.pie11,y.pie12],O=0;T.forEach(e=>{O+=e});let A=E.filter(e=>(e.data.value/O*100).toFixed(0)!==`0`),j=e(D).domain([...T.keys()]);m.selectAll(`mySlices`).data(A).enter().append(`path`).attr(`d`,S).attr(`fill`,e=>j(e.data.label)).attr(`class`,e=>{let t=`pieCircle`;return u.highlightSlice===`hover`?t+=` highlightedOnHover`:u.highlightSlice===e.data.label&&(t+=` highlighted`),t}),m.selectAll(`mySlices`).data(A).enter().append(`text`).text(e=>(e.data.value/O*100).toFixed(0)+`%`).attr(`transform`,e=>`translate(`+C.centroid(e)+`)`).style(`text-anchor`,`middle`).attr(`class`,`slice`);let M=w.append(`text`).text(U.getDiagramTitle()).attr(`x`,0).attr(`y`,-200).attr(`class`,`pieTitleText`),N=[...T.entries()].map(([e,t])=>({label:e,value:t})),P=w.selectAll(`.legend`).data(N).enter().append(`g`).attr(`class`,`legend`);P.append(`rect`).attr(`width`,18).attr(`height`,18).style(`fill`,e=>j(e.label)).style(`stroke`,e=>j(e.label)),P.append(`text`).attr(`x`,22).attr(`y`,14).text(e=>U.getShowData()?`${e.label} [${e.value}]`:e.label);let F=Math.max(...P.selectAll(`text`).nodes().map(e=>e?.getBoundingClientRect().width??0)),I=450,L=490,R=N.length*22;switch(g){case`center`:P.attr(`transform`,(e,t)=>{let o=22*N.length/2,r=-F/2-22,f=t*22-o;return`translate(`+r+`,`+f+`)`});break;case`top`:I+=R,P.attr(`transform`,(e,t)=>`translate(${-F/2-22}, ${t*22-185})`),m.attr(`transform`,()=>`translate(0, ${R+22})`);break;case`bottom`:I+=R,P.attr(`transform`,(e,t)=>{let o=-F/2-22,r=t*22- -207;return`translate(`+o+`,`+r+`)`});break;case`left`:L+=22+F,P.attr(`transform`,(e,t)=>{let o=22*N.length/2;return`translate(-207,`+(t*22-o)+`)`}),m.attr(`transform`,()=>`translate(${F+18+4}, 0)`);break;default:L+=22+F,P.attr(`transform`,(e,t)=>{let o=22*N.length/2;return`translate(216,`+(t*22-o)+`)`})}let z=M.node()?.getBoundingClientRect().width??0,B=225-z/2,V=225+z/2,s=Math.min(0,B),l=Math.max(L,V)-s;v.attr(`viewBox`,`${s} 0 ${l} ${I}`),c(v,I,l,u.useMaxWidth)},`draw`)},styles:O};export{A as diagram};
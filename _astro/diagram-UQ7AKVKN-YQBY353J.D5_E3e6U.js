import{t as e}from"./chunk-VII2H2IX.D8En3PUl.js";import{M as t}from"./chunk-KOCW2XDZ.DP2-vjYU.js";import{p as n}from"./render-O7CIS3YK.DUpqw3YO.js";import{i as r}from"./chunk-S2UQUSRU.BDdOgslz.js";import"./chunk-WGJ4HU3W.CIvJXw4P.js";import{E as i,J as a,Q as p,S,Y as c,b,k,l,m,o,x}from"./chunk-W7FHEGFS.BQ4rak85.js";import{t as h}from"./chunk-YJFJOXZG.Cu7ZjN6p.js";import{n as g}from"./chunk-AMVFOWMQ.znu94Pz3.js";import{r as _}from"./mermaid-layout-elk.core.Bi3dkWBu.js";var v={showLegend:!0,ticks:5,max:null,min:0,graticule:`circle`},y=32,d={axes:[],curves:[],options:v},f=structuredClone(d),s=m.radar,C=g(()=>r({...s,...S().radar}),`getConfig`),w=g(()=>f.axes,`getAxes`),T=g(()=>f.curves,`getCurves`),E=g(()=>f.options,`getOptions`),D=g(e=>{f.axes=e.map(e=>({name:e.name,label:e.label??e.name}))},`setAxes`),O=g(e=>{f.curves=e.map(e=>({name:e.name,label:e.label??e.name,entries:u(e.entries)}))},`setCurves`),u=g(e=>{if(e[0].axis==null)return e.map(e=>e.value);let t=w();if(t.length===0)throw Error(`Axes must be populated before curves for reference entries`);return t.map(t=>{let n=e.find(e=>e.axis?.$refText===t.name);if(n===void 0)throw Error(`Missing entry for axis `+t.label);return n.value})},`computeCurveEntries`),A={getAxes:w,getCurves:T,getOptions:E,setAxes:D,setCurves:O,setOptions:g(e=>{let t=e.reduce((e,t)=>(e[t.name]=t,e),{});f.options={showLegend:t.showLegend?.value??v.showLegend,ticks:t.ticks?.value??v.ticks,max:t.max?.value??v.max,min:t.min?.value??v.min,graticule:t.graticule?.value??v.graticule},f.options.ticks>y&&(h.warn(`Radar diagram ticks (${f.options.ticks}) exceeds maximum allowed (${y}). Using ${y} instead.`),f.options.ticks=y)},`setOptions`),getConfig:C,clear:g(()=>{o(),f=structuredClone(d)},`clear`),setAccTitle:c,getAccTitle:x,setDiagramTitle:p,getDiagramTitle:i,getAccDescription:b,setAccDescription:a},j=g(t=>{e(t,A);let{axes:n,curves:r,options:i}=t;A.setAxes(n),A.setCurves(r),A.setOptions(i)},`populate`),M={parse:g(async e=>{let n=await t(`radar`,e);h.debug(n),j(n)},`parse`)},N=g((e,t,r,i)=>{let a=i.db,p=a.getAxes(),S=a.getCurves(),c=a.getOptions(),b=a.getConfig(),k=a.getDiagramTitle(),l=P(n(t),b),m=c.max??Math.max(...S.map(e=>Math.max(...e.entries))),o=c.min,x=Math.min(b.width,b.height)/2;F(l,p,x,c.ticks,c.graticule),I(l,p,x,b),L(l,p,S,o,m,c.graticule,b),B(l,S,c.showLegend,b),l.append(`text`).attr(`class`,`radarTitle`).text(k).attr(`x`,0).attr(`y`,-b.height/2-b.marginTop)},`draw`),P=g((e,t)=>{let n=t.width+t.marginLeft+t.marginRight,r=t.height+t.marginTop+t.marginBottom,i={x:t.marginLeft+t.width/2,y:t.marginTop+t.height/2};return l(e,r,n,t.useMaxWidth??!0),e.attr(`viewBox`,`0 0 ${n} ${r}`).attr(`overflow`,`visible`),e.append(`g`).attr(`transform`,`translate(${i.x}, ${i.y})`)},`drawFrame`),F=g((e,t,n,r,i)=>{if(i===`circle`)for(let t=0;t<r;t++){let i=n*(t+1)/r;e.append(`circle`).attr(`r`,i).attr(`class`,`radarGraticule`)}else if(i===`polygon`){let i=t.length;for(let a=0;a<r;a++){let p=n*(a+1)/r,S=t.map((e,t)=>{let n=2*t*Math.PI/i-Math.PI/2;return`${p*Math.cos(n)},${p*Math.sin(n)}`}).join(` `);e.append(`polygon`).attr(`points`,S).attr(`class`,`radarGraticule`)}}},`drawGraticule`),I=g((e,t,n,r)=>{let i=t.length;for(let a=0;a<i;a++){let p=t[a].label,S=2*a*Math.PI/i-Math.PI/2,c=Math.cos(S),b=Math.sin(S);e.append(`line`).attr(`x1`,0).attr(`y1`,0).attr(`x2`,n*r.axisScaleFactor*c).attr(`y2`,n*r.axisScaleFactor*b).attr(`class`,`radarAxisLine`);let k=c>.01?`start`:c<-.01?`end`:`middle`,l=b>.01?`hanging`:b<-.01?`auto`:`central`;e.append(`text`).text(p).attr(`x`,n*r.axisLabelFactor*c+4*c).attr(`y`,n*r.axisLabelFactor*b+4*b).attr(`text-anchor`,k).attr(`dominant-baseline`,l).attr(`class`,`radarAxisLabel`)}},`drawAxes`);function L(e,t,n,r,i,a,p){let S=t.length,c=Math.min(p.width,p.height)/2;n.forEach((t,n)=>{if(t.entries.length!==S)return;let b=t.entries.map((e,t)=>{let n=2*Math.PI*t/S-Math.PI/2,a=R(e,r,i,c);return{x:a*Math.cos(n),y:a*Math.sin(n)}});a===`circle`?e.append(`path`).attr(`d`,z(b,p.curveTension)).attr(`class`,`radarCurve-${n}`):a===`polygon`&&e.append(`polygon`).attr(`points`,b.map(e=>`${e.x},${e.y}`).join(` `)).attr(`class`,`radarCurve-${n}`)})}function R(e,t,n,r){return r*(Math.min(Math.max(e,t),n)-t)/(n-t)}function z(e,t){let n=e.length,r=`M${e[0].x},${e[0].y}`;for(let i=0;i<n;i++){let a=e[(i-1+n)%n],p=e[i],S=e[(i+1)%n],c=e[(i+2)%n],b={x:p.x+(S.x-a.x)*t,y:p.y+(S.y-a.y)*t},k={x:S.x-(c.x-p.x)*t,y:S.y-(c.y-p.y)*t};r+=` C${b.x},${b.y} ${k.x},${k.y} ${S.x},${S.y}`}return`${r} Z`}function B(e,t,n,r){if(!n)return;let i=(r.width/2+r.marginRight)*3/4,a=-(r.height/2+r.marginTop)*3/4;t.forEach((t,n)=>{let r=e.append(`g`).attr(`transform`,`translate(${i}, ${a+n*20})`);r.append(`rect`).attr(`width`,12).attr(`height`,12).attr(`class`,`radarLegendBox-${n}`),r.append(`text`).attr(`x`,16).attr(`y`,0).attr(`class`,`radarLegendText`).text(t.label)})}_(L,`drawCurves`),g(L,`drawCurves`),_(R,`relativeRadius`),g(R,`relativeRadius`),_(z,`closedRoundCurve`),g(z,`closedRoundCurve`),_(B,`drawLegend`),g(B,`drawLegend`);var V={draw:N},H=g((e,t)=>{let n=``;for(let r=0;r<e.THEME_COLOR_LIMIT;r++){let i=e[`cScale${r}`];n+=`
		.radarCurve-${r} {
			color: ${i};
			fill: ${i};
			fill-opacity: ${t.curveOpacity};
			stroke: ${i};
			stroke-width: ${t.curveStrokeWidth};
		}
		.radarLegendBox-${r} {
			fill: ${i};
			fill-opacity: ${t.curveOpacity};
			stroke: ${i};
		}
		`}return n},`genIndexStyles`),U=g(e=>{let t=k(),n=S(),i=r(t,n.themeVariables);return{themeVariables:i,radarOptions:r(i.radar,e)}},`buildRadarStyleOptions`),W={parser:M,db:A,renderer:V,styles:g(({radar:e}={})=>{let{themeVariables:t,radarOptions:n}=U(e);return`
	.radarTitle {
		font-size: ${t.fontSize};
		color: ${t.titleColor};
		dominant-baseline: hanging;
		text-anchor: middle;
	}
	.radarAxisLine {
		stroke: ${n.axisColor};
		stroke-width: ${n.axisStrokeWidth};
	}
	.radarAxisLabel {
		font-size: ${n.axisLabelFontSize}px;
		color: ${n.axisColor};
	}
	.radarGraticule {
		fill: ${n.graticuleColor};
		fill-opacity: ${n.graticuleOpacity};
		stroke: ${n.graticuleColor};
		stroke-width: ${n.graticuleStrokeWidth};
	}
	.radarLegendText {
		text-anchor: start;
		font-size: ${n.legendFontSize}px;
		dominant-baseline: hanging;
	}
	${H(t,n)}
	`},`styles`)};export{W as diagram};
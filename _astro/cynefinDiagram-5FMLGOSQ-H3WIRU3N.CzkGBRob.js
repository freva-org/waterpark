import{t as e}from"./chunk-VII2H2IX.D8En3PUl.js";import{M as t}from"./chunk-KOCW2XDZ.DP2-vjYU.js";import{p as n}from"./render-O7CIS3YK.DUpqw3YO.js";import{i as r}from"./chunk-S2UQUSRU.BDdOgslz.js";import"./chunk-WGJ4HU3W.CIvJXw4P.js";import{E as i,J as a,Q as p,S as s,Y as c,b,k,l,m,o,x}from"./chunk-W7FHEGFS.BQ4rak85.js";import{t as h}from"./chunk-YJFJOXZG.Cu7ZjN6p.js";import{n as g}from"./chunk-AMVFOWMQ.znu94Pz3.js";import{r as _}from"./mermaid-layout-elk.core.Bi3dkWBu.js";var v=g(()=>({domains:new Map,transitions:[]}),`createDefaultData`),y=v(),d={getDomains:g(()=>y.domains,`getDomains`),getTransitions:g(()=>y.transitions,`getTransitions`),setDomains:g(e=>{if(e)for(let t of e){let e=t.domain,n=(t.items??[]).map(e=>({label:e.label}));y.domains.set(e,{name:e,items:n})}},`setDomains`),setTransitions:g(e=>{e&&(y.transitions=e.filter(e=>e.from!==e.to||(h.warn(`Cynefin: self-loop transition on domain "${e.from}" is not meaningful and will be skipped.`),!1)).map(e=>({from:e.from,to:e.to,label:e.label||void 0})))},`setTransitions`),getConfig:g(()=>r({...m.cynefin,...s().cynefin}),`getConfig`),clear:g(()=>{o(),y=v()},`clear`),setAccTitle:c,getAccTitle:x,setDiagramTitle:p,getDiagramTitle:i,getAccDescription:b,setAccDescription:a},f=g(t=>{e(t,d),d.setDomains(t.domains),d.setTransitions(t.transitions)},`populate`),S={parse:g(async e=>{let n=await t(`cynefin`,e);h.debug(n),f(n)},`parse`)};function C(e){let t=e+0x6d2b79f5|0;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296}function w(e){let t=0;for(let n=0;n<e.length;n++){let r=e.charCodeAt(n);t=(t<<5)-t+r,t|=0}return t}function T(e,t){return typeof e==`number`&&Number.isFinite(e)&&e!==0?e:w(t)}function E(e,t,n,r){let i=e/2,a=r??e*.015,p=t/7,s=[];for(let e=0;e<=7;e++){let t=C(n+e*17)*a*2-a;s.push({x:i+t,y:e*p})}let c=`M${s[0].x},${s[0].y}`;for(let e=0;e<s.length-1;e++){let t=s[e],r=s[e+1],i=(t.y+r.y)/2,p=e%2==0?1:-1,b=a*1.5*p*C(n+e*31+7),k=t.x+b,l=i,m=r.x-b;c+=` C${k},${l} ${m},${i} ${r.x},${r.y}`}return c}function D(e,t,n,r){let i=t/2,a=r??t*.015,p=e/7,s=[];for(let e=0;e<=7;e++){let t=C(n+e*23)*a*2-a;s.push({x:e*p,y:i+t})}let c=`M${s[0].x},${s[0].y}`;for(let e=0;e<s.length-1;e++){let t=s[e],r=s[e+1],i=(t.x+r.x)/2,p=e%2==0?1:-1,b=a*1.5*p*C(n+e*37+11),k=i,l=t.y+b,m=i,o=r.y-b;c+=` C${k},${l} ${m},${o} ${r.x},${r.y}`}return c}function O(e,t){let n=e/2,r=t*.5,i=t,a=e*.03;return[`M${n},${r}`,`C${n+a},${r+(i-r)*.2}`,`${n-a*1.5},${r+(i-r)*.55}`,`${n+a*.5},${r+(i-r)*.75}`,`C${n-a},${r+(i-r)*.85}`,`${n+a*.3},${r+(i-r)*.95}`,`${n},${i}`].join(` `)}function u(e,t,n,r){return[`M${e-n},${t}`,`A${n},${r} 0 1,1 ${e+n},${t}`,`A${n},${r} 0 1,1 ${e-n},${t}`,`Z`].join(` `)}_(C,`seededRandom`),g(C,`seededRandom`),_(w,`hashString`),g(w,`hashString`),_(T,`resolveSeed`),g(T,`resolveSeed`),_(E,`generateFoldPath`),g(E,`generateFoldPath`),_(D,`generateHorizontalBoundary`),g(D,`generateHorizontalBoundary`),_(O,`generateCliffPath`),g(O,`generateCliffPath`),_(u,`generateConfusionPath`),g(u,`generateConfusionPath`);var A={complex:{model:`Probe → Sense → Respond`,practice:`Emergent Practices`},complicated:{model:`Sense → Analyse → Respond`,practice:`Good Practices`},clear:{model:`Sense → Categorise → Respond`,practice:`Best Practices`},chaotic:{model:`Act → Sense → Respond`,practice:`Novel Practices`},confusion:{model:``,practice:`Disorder`}},j=g((e,t)=>{let n=e/2,r=t/2;return{complex:{cx:n/2,cy:r/2,x:0,y:0,w:n,h:r},complicated:{cx:n+n/2,cy:r/2,x:n,y:0,w:n,h:r},chaotic:{cx:n/2,cy:r+r/2,x:0,y:r,w:n,h:r},clear:{cx:n+n/2,cy:r+r/2,x:n,y:r,w:n,h:r},confusion:{cx:n,cy:r,x:n*.7,y:r*.7,w:n*.6,h:r*.6}}},`getDomainLayouts`),M=g(()=>{let e=k(),t=s();return r(e,t.themeVariables).cynefin},`getCynefinDomainColors`),N=3,P={draw:g((e,t,r,i)=>{let a=i.db,p=a.getDomains(),s=a.getTransitions(),c=a.getDiagramTitle(),b=a.getAccTitle(),k=a.getAccDescription(),m=a.getConfig(),o=M();h.debug(`Rendering Cynefin diagram`);let x=m.width,g=m.height,_=m.padding,v=m.showDomainDescriptions,y=m.boundaryAmplitude,d=x+_*2,f=g+_*2,S={complex:o.complexBg,complicated:o.complicatedBg,clear:o.clearBg,chaotic:o.chaoticBg,confusion:o.confusionBg},C=n(t);l(C,f,d,m.useMaxWidth??!0),C.attr(`viewBox`,`0 0 ${d} ${f}`),b&&C.append(`title`).text(b),k&&C.append(`desc`).text(k);let w=C.append(`g`).attr(`transform`,`translate(${_}, ${_})`),P=j(x,g),F=T(m.seed,t),I=w.append(`g`).attr(`class`,`cynefin-backgrounds`),L=[`complex`,`complicated`,`chaotic`,`clear`];for(let e of L){let t=P[e];I.append(`rect`).attr(`class`,`cynefinDomain`).attr(`x`,t.x).attr(`y`,t.y).attr(`width`,t.w).attr(`height`,t.h).attr(`fill`,S[e]).attr(`fill-opacity`,.4).attr(`stroke`,`none`)}let R=w.append(`g`).attr(`class`,`cynefin-boundaries`);R.append(`path`).attr(`class`,`cynefinBoundary`).attr(`d`,E(x,g,F,y)).attr(`fill`,`none`),R.append(`path`).attr(`class`,`cynefinBoundary`).attr(`d`,D(x,g,F+100,y)).attr(`fill`,`none`),R.append(`path`).attr(`class`,`cynefinCliff`).attr(`d`,O(x,g)).attr(`fill`,`none`);let z=x*.15,B=g*.15;w.append(`path`).attr(`class`,`cynefinConfusion`).attr(`d`,u(x/2,g/2,z,B)).attr(`fill`,S.confusion).attr(`fill-opacity`,.5);let V=w.append(`g`).attr(`class`,`cynefin-labels`);for(let e of L){let t=P[e];V.append(`text`).attr(`class`,`cynefinDomainLabel`).attr(`x`,t.cx).attr(`y`,v?t.cy-30:t.cy).attr(`text-anchor`,`middle`).attr(`dominant-baseline`,`middle`).text(e.charAt(0).toUpperCase()+e.slice(1))}if(V.append(`text`).attr(`class`,`cynefinDomainLabel`).attr(`x`,x/2).attr(`y`,v?g/2-10:g/2).attr(`text-anchor`,`middle`).attr(`dominant-baseline`,`middle`).text(`Confusion`),v){let e=w.append(`g`).attr(`class`,`cynefin-subtitles`);for(let t of L){let n=P[t],r=A[t];e.append(`text`).attr(`class`,`cynefinSubtitle`).attr(`x`,n.cx).attr(`y`,n.cy-10).attr(`text-anchor`,`middle`).attr(`dominant-baseline`,`middle`).text(r.model),e.append(`text`).attr(`class`,`cynefinSubtitle`).attr(`x`,n.cx).attr(`y`,n.cy+5).attr(`text-anchor`,`middle`).attr(`dominant-baseline`,`middle`).text(r.practice)}e.append(`text`).attr(`class`,`cynefinSubtitle`).attr(`x`,x/2).attr(`y`,g/2+8).attr(`text-anchor`,`middle`).attr(`dominant-baseline`,`middle`).text(A.confusion.practice)}let H=w.append(`g`).attr(`class`,`cynefin-items`);for(let e of[`complex`,`complicated`,`chaotic`,`clear`,`confusion`]){let t=p.get(e);if(!t||t.items.length===0)continue;let n=P[e],r=e===`confusion`,i=t.items,a=0;r&&t.items.length>N&&(a=t.items.length-N,i=t.items.slice(0,N));let s;if(r){let e=v?22:14;s=n.cy+e}else s=n.cy+(v?25:15);if([...i].forEach((t,r)=>{let i=s+r*30,a=H.append(`g`),p=a.append(`text`).attr(`class`,`cynefinItemText`).attr(`x`,0).attr(`y`,13).attr(`text-anchor`,`middle`).attr(`dominant-baseline`,`central`).text(t.label),c=t.label.length*7,b=p.node();if(b&&typeof b.getBBox==`function`){let e=b.getBBox();e.width>0&&(c=e.width)}let k=c+20,l=n.cx-k/2;a.attr(`transform`,`translate(${l}, ${i})`),a.insert(`rect`,`text`).attr(`class`,`cynefinItem`).attr(`x`,0).attr(`y`,0).attr(`width`,k).attr(`height`,26).attr(`rx`,4).attr(`ry`,4).attr(`fill`,S[e]).attr(`fill-opacity`,.95),p.attr(`x`,k/2).attr(`y`,13)}),a>0){let t=s+i.length*30,r=`+${a} more`,p=H.append(`g`),c=p.append(`text`).attr(`class`,`cynefinItemText`).attr(`x`,0).attr(`y`,13).attr(`text-anchor`,`middle`).attr(`dominant-baseline`,`central`).text(r),b=r.length*7,k=c.node();if(k&&typeof k.getBBox==`function`){let e=k.getBBox();e.width>0&&(b=e.width)}let l=b+20,m=n.cx-l/2;p.attr(`transform`,`translate(${m}, ${t})`),p.insert(`rect`,`text`).attr(`class`,`cynefinItemOverflow`).attr(`x`,0).attr(`y`,0).attr(`width`,l).attr(`height`,26).attr(`rx`,4).attr(`ry`,4).attr(`fill`,S[e]).attr(`fill-opacity`,.6),c.attr(`x`,l/2).attr(`y`,13)}}if(s.length>0){let e=C.select(`defs`).empty()?C.append(`defs`):C.select(`defs`),n=`cynefin-arrow-${t}`;e.append(`marker`).attr(`id`,n).attr(`viewBox`,`0 0 10 10`).attr(`refX`,9).attr(`refY`,5).attr(`markerWidth`,6).attr(`markerHeight`,6).attr(`orient`,`auto-start-reverse`).append(`path`).attr(`d`,`M 0 0 L 10 5 L 0 10 z`).attr(`class`,`cynefinArrowHead`);let r=w.append(`g`).attr(`class`,`cynefin-arrows`);s.forEach(e=>{let t=P[e.from],i=P[e.to];if(!t||!i)return;if(e.from===e.to){h.warn(`Cynefin renderer: skipping self-loop on domain "${e.from}"`);return}let a=t.cx,p=t.cy,s=i.cx,c=i.cy,b=(a+s)/2,k=(p+c)/2,l=s-a,m=c-p,o=Math.sqrt(l*l+m*m),x=o*.15,g=-m/o,_=l/o,v=b+g*x,y=k+_*x;r.append(`path`).attr(`class`,`cynefinArrowLine`).attr(`d`,`M${a},${p} Q${v},${y} ${s},${c}`).attr(`fill`,`none`).attr(`marker-end`,`url(#${n})`),e.label&&r.append(`text`).attr(`class`,`cynefinArrowLabel`).attr(`x`,v).attr(`y`,y-6).attr(`text-anchor`,`middle`).attr(`dominant-baseline`,`auto`).text(e.label)})}c&&w.append(`text`).attr(`class`,`cynefinTitle`).attr(`x`,x/2).attr(`y`,-_/2).attr(`text-anchor`,`middle`).attr(`dominant-baseline`,`middle`).text(c)},`draw`)},F=g(()=>{let e=k(),t=s();return r(e,t.themeVariables).cynefin},`getCynefinTheme`),I={parser:S,db:d,renderer:P,styles:g(()=>{let e=F();return`
	.cynefinDomain {
		stroke: none;
	}
	.cynefinDomainLabel {
		font-size: ${e.domainFontSize}px;
		font-weight: bold;
		fill: ${e.labelColor};
	}
	.cynefinSubtitle {
		font-size: ${e.itemFontSize-1}px;
		fill: ${e.textColor};
		font-style: italic;
	}
	.cynefinItem {
		fill-opacity: 0.95;
		stroke: ${e.boundaryColor};
		stroke-width: 1;
	}
	.cynefinItemText {
		font-size: ${e.itemFontSize}px;
		fill: ${e.textColor};
	}
	.cynefinItemOverflow {
		fill-opacity: 0.6;
		stroke: ${e.boundaryColor};
		stroke-width: 1;
		stroke-dasharray: 3 2;
	}
	.cynefinBoundary {
		stroke: ${e.boundaryColor};
		stroke-width: ${e.boundaryWidth};
		stroke-dasharray: 6 3;
	}
	.cynefinCliff {
		stroke: ${e.cliffColor};
		stroke-width: ${e.cliffWidth};
	}
	.cynefinConfusion {
		stroke: ${e.boundaryColor};
		stroke-width: 1.5;
		stroke-dasharray: 4 2;
	}
	.cynefinArrowLine {
		stroke: ${e.arrowColor};
		stroke-width: ${e.arrowWidth};
		fill: none;
	}
	.cynefinArrowHead {
		fill: ${e.arrowColor};
		stroke: none;
	}
	.cynefinArrowLabel {
		font-size: ${e.itemFontSize-1}px;
		fill: ${e.textColor};
	}
	.cynefinTitle {
		font-size: ${e.domainFontSize+2}px;
		font-weight: bold;
		fill: ${e.labelColor};
	}
	`},`styles`)};export{I as diagram};
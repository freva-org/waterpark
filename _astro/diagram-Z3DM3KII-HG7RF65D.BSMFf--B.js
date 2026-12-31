import{t as e}from"./chunk-VII2H2IX.D8En3PUl.js";import{M as t}from"./chunk-KOCW2XDZ.DP2-vjYU.js";import{p}from"./render-O7CIS3YK.DUpqw3YO.js";import{i}from"./chunk-S2UQUSRU.BDdOgslz.js";import"./chunk-WGJ4HU3W.CIvJXw4P.js";import{E,J as a,Q as f,S,Y as c,b,l,m,o,x}from"./chunk-W7FHEGFS.BQ4rak85.js";import{t as d}from"./chunk-YJFJOXZG.Cu7ZjN6p.js";import{n}from"./chunk-AMVFOWMQ.znu94Pz3.js";import{r}from"./mermaid-layout-elk.core.Bi3dkWBu.js";var _=m.packet,v=class{static{r(this,`PacketDB`)}constructor(){this.packet=[],this.setAccTitle=c,this.getAccTitle=x,this.setDiagramTitle=f,this.getDiagramTitle=E,this.getAccDescription=b,this.setAccDescription=a}static{n(this,`PacketDB`)}getConfig(){let e=i({..._,...S().packet});return e.showBits&&(e.paddingY+=10),e}getPacket(){return this.packet}pushWord(e){e.length>0&&this.packet.push(e)}clear(){o(),this.packet=[]}},y=1e4,u=n((t,p)=>{e(t,p);let i=-1,E=[],a=1,{bitsPerRow:f}=p.getConfig();for(let{start:e,end:S,bits:c,label:b}of t.blocks){if(e!==void 0&&S!==void 0&&S<e)throw Error(`Packet block ${e} - ${S} is invalid. End must be greater than start.`);if((e??=i+1)!==i+1)throw Error(`Packet block ${e} - ${S??e} is not contiguous. It should start from ${i+1}.`);if(c===0)throw Error(`Packet block ${e} is invalid. Cannot have a zero bit field.`);for(S??=e+(c??1)-1,c??=S-e+1,i=S,d.debug(`Packet block ${e} - ${i} with label ${b}`);E.length<=f+1&&p.getPacket().length<y;){let[t,i]=h({start:e,end:S,bits:c,label:b},a,f);if(E.push(t),t.end+1===a*f&&(p.pushWord(E),E=[],a++),!i)break;({start:e,end:S,bits:c,label:b}=i)}}p.pushWord(E)},`populate`),h=n((e,t,p)=>{if(e.start===void 0)throw Error(`start should have been set during first phase`);if(e.end===void 0)throw Error(`end should have been set during first phase`);if(e.start>e.end)throw Error(`Block start ${e.start} is greater than block end ${e.end}.`);if(e.end+1<=t*p)return[e,void 0];let i=t*p-1,E=t*p;return[{start:e.start,end:i,label:e.label,bits:i-e.start},{start:E,end:e.end,label:e.label,bits:e.end-E}]},`getNextFittingBlock`),s={parser:{yy:void 0},parse:n(async e=>{let p=await t(`packet`,e),i=s.parser?.yy;if(!(i instanceof v))throw Error(`parser.parser?.yy was not a PacketDB. This is due to a bug within Mermaid, please report this issue at https://github.com/mermaid-js/mermaid/issues.`);d.debug(p),u(p,i)},`parse`)},C=n((e,t,i,E)=>{let a=E.db,f=a.getConfig(),{rowHeight:S,paddingY:c,bitWidth:b,bitsPerRow:m}=f,o=a.getPacket(),x=a.getDiagramTitle(),d=S+c,n=d*(o.length+1)-(x?0:S),r=b*m+2,_=p(t);_.attr(`viewBox`,`0 0 ${r} ${n}`),l(_,n,r,f.useMaxWidth);for(let[e,t]of o.entries())w(_,t,e,f);_.append(`text`).text(x).attr(`x`,r/2).attr(`y`,n-d/2).attr(`dominant-baseline`,`middle`).attr(`text-anchor`,`middle`).attr(`class`,`packetTitle`)},`draw`),w=n((e,t,p,{rowHeight:i,paddingX:E,paddingY:a,bitWidth:f,bitsPerRow:S,showBits:c})=>{let b=e.append(`g`),l=p*(i+a)+a;for(let e of t){let t=e.start%S*f+1,p=(e.end-e.start+1)*f-E;if(b.append(`rect`).attr(`x`,t).attr(`y`,l).attr(`width`,p).attr(`height`,i).attr(`class`,`packetBlock`),b.append(`text`).attr(`x`,t+p/2).attr(`y`,l+i/2).attr(`class`,`packetLabel`).attr(`dominant-baseline`,`middle`).attr(`text-anchor`,`middle`).text(e.label),!c)continue;let a=e.end===e.start,m=l-2;b.append(`text`).attr(`x`,t+(a?p/2:0)).attr(`y`,m).attr(`class`,`packetByte start`).attr(`dominant-baseline`,`auto`).attr(`text-anchor`,a?`middle`:`start`).text(e.start),a||b.append(`text`).attr(`x`,t+p).attr(`y`,m).attr(`class`,`packetByte end`).attr(`dominant-baseline`,`auto`).attr(`text-anchor`,`end`).text(e.end)}},`drawWord`),T={draw:C},g={byteFontSize:`10px`,startByteColor:`black`,endByteColor:`black`,labelColor:`black`,labelFontSize:`12px`,titleColor:`black`,titleFontSize:`14px`,blockStrokeColor:`black`,blockStrokeWidth:`1`,blockFillColor:`#efefef`},D={parser:s,get db(){return new v},renderer:T,styles:n(({packet:e}={})=>{let t=i(g,e);return`
	.packetByte {
		font-size: ${t.byteFontSize};
	}
	.packetByte.start {
		fill: ${t.startByteColor};
	}
	.packetByte.end {
		fill: ${t.endByteColor};
	}
	.packetLabel {
		fill: ${t.labelColor};
		font-size: ${t.labelFontSize};
	}
	.packetTitle {
		fill: ${t.titleColor};
		font-size: ${t.titleFontSize};
	}
	.packetBlock {
		stroke: ${t.blockStrokeColor};
		stroke-width: ${t.blockStrokeWidth};
		fill: ${t.blockFillColor};
	}
	`},`styles`)};export{D as diagram};
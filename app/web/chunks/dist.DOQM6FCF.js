import"./chunk.WXDLP45E.js";var It=`<svg viewBox="0 0 448 512" width="10" height="10" style="vertical-align:middle;">
  <path d="M207.029 381.476L12.686 187.132c-9.373-9.373-9.373-24.569 0-33.941l22.667-22.667
    c9.357-9.357 24.522-9.375 33.901-.04L224 284.505l154.745-154.021c9.379-9.335
    24.544-9.317 33.901.04l22.667 22.667c9.373 9.373 9.373 24.569 0 33.941
    L240.971 381.476c-9.373 9.372-24.569 9.372-33.942 0z" fill="currentColor"/>
</svg>`,Ot=`<svg viewBox="0 0 256 512" width="6" height="10" style="vertical-align:middle;">
  <path d="M224.3 273l-136 136c-9.4 9.4-24.6 9.4-33.9 0l-22.6-22.6c-9.4-9.4-9.4-24.6
    0-33.9l96.4-96.4-96.4-96.4c-9.4-9.4-9.4-24.6 0-33.9L54.3 103c9.4-9.4
    24.6-9.4 33.9 0l136 136c9.5 9.4 9.5 24.6.1 34z" fill="currentColor"/>
</svg>`,it={aggregate:"auto",join:null,compat:null,data_vars:null,coords:null,dim:"",group_by:"",reload:!1,access_pattern:"map",chunk_size:16,map_primary_chunksize:1,timeout:120};function W(t){return String(t??"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}var ye=class extends HTMLElement{constructor(...t){super(...t),this._config={...it},this._showAdvanced=!1,this._handleChange=e=>{let i=e.target,n=i.dataset.field;if(!n)return;let r;if(i.type==="checkbox")r=i.checked;else if(i.type==="number"){let a=parseFloat(i.value);r=Number.isFinite(a)?a:parseInt(i.value,10)}else r=i.value===""?null:i.value;this._config={...this._config,[n]:r},this._emitChange(),this._updateConditionals()},this._handleClick=e=>{if(e.target.closest("#nc-advanced-toggle")){this._showAdvanced=!this._showAdvanced;let i=this.querySelector(".nc-advanced"),n=this.querySelector(".nc-chevron");i&&(i.style.display=this._showAdvanced?"block":"none"),n&&(n.innerHTML=this._showAdvanced?It:Ot)}}}connectedCallback(){try{let t=JSON.parse(this.getAttribute("initial-config")??"{}");this._config={...it,...t}}catch{this._config={...it}}this._render(),this.addEventListener("change",this._handleChange),this.addEventListener("click",this._handleClick)}get config(){return{...this._config}}set config(t){if(this._config={...it,...t??{}},!this.isConnected)return;this._render();let e=this._config;this.querySelectorAll("[data-field]").forEach(i=>{let n=e[i.dataset.field??""];i instanceof HTMLInputElement&&i.type==="checkbox"?i.checked=!!n:i.value=n==null?"":String(n)})}disconnectedCallback(){this.removeEventListener("change",this._handleChange),this.removeEventListener("click",this._handleClick)}_emitChange(){this.dispatchEvent(new CustomEvent("config-change",{bubbles:!0,composed:!0,detail:this._config}))}_updateConditionals(){let t=this.querySelector(".nc-dim-field"),e=this.querySelector(".nc-map-chunksize");t&&(t.style.display=this._config.aggregate==="concat"?"block":"none"),e&&(e.style.display=this._config.access_pattern==="map"?"block":"none")}_render(){let t=this._config;this.innerHTML=`
      <div class="aggregation-config">

        <!-- Aggregation Method -->
        <div class="mb-3">
          <label class="form-label fw-semibold">Aggregation Method</label>
          <select class="form-select form-select-sm" data-field="aggregate">
            <option value="auto"   ${t.aggregate==="auto"?"selected":""}>Auto (Detect automatically)</option>
            <option value="merge"  ${t.aggregate==="merge"?"selected":""}>Merge (Combine variables)</option>
            <option value="concat" ${t.aggregate==="concat"?"selected":""}>Concat (Join along dimension)</option>
          </select>
          <div class="form-text text-muted">Auto mode will automatically detect the best aggregation method</div>
        </div>

        <!-- Timeout -->
        <div class="mb-3">
          <label class="form-label fw-semibold">Timeout (seconds)</label>
          <input type="number" class="form-control form-control-sm"
            data-field="timeout" min="10" max="3600" value="${W(t.timeout??120)}">
          <div class="form-text text-muted">
            Max wait time for the aggregation to complete (default: 120 s). Increase for large datasets.
          </div>
        </div>

        <!-- Advanced Toggle -->
        <button type="button" id="nc-advanced-toggle"
          class="btn btn-link btn-sm p-0 mb-3 text-decoration-none">
          <span class="nc-chevron">${this._showAdvanced?It:Ot}</span>
          <span class="ms-2">Advanced Options</span>
        </button>

        <!-- Advanced Options -->
        <div class="nc-advanced" style="display:${this._showAdvanced?"block":"none"};">

          <!-- Dimension (concat only) -->
          <div class="mb-3 nc-dim-field" style="display:${t.aggregate==="concat"?"block":"none"};">
            <label class="form-label">Dimension to Concatenate Along</label>
            <input type="text" class="form-control form-control-sm"
              data-field="dim" placeholder="e.g., time, ensemble" value="${W(t.dim)}">
            <div class="form-text text-muted">Leave empty to create a new dimension</div>
          </div>

          <!-- Join Mode -->
          <div class="mb-3">
            <label class="form-label">Join Mode</label>
            <select class="form-select form-select-sm" data-field="join">
              <option value=""      ${t.join?"":"selected"}>Default</option>
              <option value="outer" ${t.join==="outer"?"selected":""}>Outer (Union)</option>
              <option value="inner" ${t.join==="inner"?"selected":""}>Inner (Intersection)</option>
              <option value="left"  ${t.join==="left"?"selected":""}>Left</option>
              <option value="right" ${t.join==="right"?"selected":""}>Right</option>
              <option value="exact" ${t.join==="exact"?"selected":""}>Exact (Must match)</option>
            </select>
          </div>

          <!-- Compatibility Mode -->
          <div class="mb-3">
            <label class="form-label">Compatibility Mode</label>
            <select class="form-select form-select-sm" data-field="compat">
              <option value=""              ${t.compat?"":"selected"}>Default</option>
              <option value="no_conflicts"  ${t.compat==="no_conflicts"?"selected":""}>No Conflicts</option>
              <option value="equals"        ${t.compat==="equals"?"selected":""}>Equals</option>
              <option value="override"      ${t.compat==="override"?"selected":""}>Override</option>
            </select>
          </div>

          <!-- Data Variables -->
          <div class="mb-3">
            <label class="form-label">Data Variables Handling</label>
            <select class="form-select form-select-sm" data-field="data_vars">
              <option value=""          ${t.data_vars?"":"selected"}>Default</option>
              <option value="minimal"   ${t.data_vars==="minimal"?"selected":""}>Minimal</option>
              <option value="different" ${t.data_vars==="different"?"selected":""}>Different</option>
              <option value="all"       ${t.data_vars==="all"?"selected":""}>All</option>
            </select>
          </div>

          <!-- Coordinates -->
          <div class="mb-3">
            <label class="form-label">Coordinates Handling</label>
            <select class="form-select form-select-sm" data-field="coords">
              <option value=""          ${t.coords?"":"selected"}>Default</option>
              <option value="minimal"   ${t.coords==="minimal"?"selected":""}>Minimal</option>
              <option value="different" ${t.coords==="different"?"selected":""}>Different</option>
              <option value="all"       ${t.coords==="all"?"selected":""}>All</option>
            </select>
          </div>

          <!-- Group By -->
          <div class="mb-3">
            <label class="form-label">Group By (Optional)</label>
            <input type="text" class="form-control form-control-sm"
              data-field="group_by" placeholder="e.g., ensemble, variable" value="${W(t.group_by)}">
            <div class="form-text text-muted">Group files by a specific attribute</div>
          </div>

          <!-- Reload Cache -->
          <div class="mb-3">
            <div class="form-check">
              <input type="checkbox" class="form-check-input" id="aggregation-reload"
                data-field="reload" ${t.reload?"checked":""}>
              <label class="form-check-label" for="aggregation-reload">Force Reload (bypass cache)</label>
            </div>
            <div class="form-text text-muted">
              Force server to fetch fresh data instead of using cached version
            </div>
          </div>

          <!-- Access Pattern -->
          <div class="mb-3">
            <label class="form-label">Access Pattern Optimization</label>
            <select class="form-select form-select-sm" data-field="access_pattern">
              <option value="map"         ${t.access_pattern==="map"?"selected":""}>Map (spatial slices)</option>
              <option value="time_series" ${t.access_pattern==="time_series"?"selected":""}>Time Series (temporal slices)</option>
            </select>
            <div class="form-text text-muted">Optimize chunk layout for your typical data access pattern</div>
          </div>

          <!-- Chunk Size -->
          <div class="mb-3">
            <label class="form-label">Target Chunk Size (MB)</label>
            <input type="number" class="form-control form-control-sm"
              data-field="chunk_size" step="0.1" min="1" max="1000" value="${W(t.chunk_size??16)}">
            <div class="form-text text-muted">Target size for data chunks (default: 16 MB)</div>
          </div>

          <!-- Map Primary Chunksize (map pattern only) -->
          <div class="mb-3 nc-map-chunksize" style="display:${t.access_pattern==="map"?"block":"none"};">
            <label class="form-label">Primary Dimension Chunk Size</label>
            <input type="number" class="form-control form-control-sm"
              data-field="map_primary_chunksize" min="1" value="${W(t.map_primary_chunksize??1)}">
            <div class="form-text text-muted">Number of time steps per chunk (for map access pattern)</div>
          </div>

        </div>
      </div>`}},F={ERROR:"error",READY:"ready",LOADING:"loading"},Ut={aggregate:"auto",join:null,compat:null,data_vars:null,coords:null,dim:"",group_by:"",reload:!1,access_pattern:"map",chunk_size:16,map_primary_chunksize:1,timeout:120},we="https://gridlook.pages.dev/";function ht(t){return`${we}#${t}`}function _e(t){let e=navigator;return e.clipboard?.writeText?e.clipboard.writeText(t):new Promise((i,n)=>{try{let r=document.createElement("textarea");r.value=t,r.style.position="fixed",r.style.opacity="0",document.body.appendChild(r),r.focus(),r.select(),document.execCommand("copy"),document.body.removeChild(r),i()}catch(r){n(r instanceof Error?r:Error(String(r)))}})}function T(t,e=!1){return`<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" style="vertical-align:-0.14em;flex-shrink:0${e?";margin-right:.5em":""}">${t}</svg>`}var S={info:'<circle cx="12" cy="12" r="9"/><path d="M12 11.5v5"/><circle cx="12" cy="7.8" r="0.6" fill="currentColor" stroke="none"/>',layers:'<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/>',load:'<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 4v4h-4"/>',chevronDown:'<path d="m6 9 6 6 6-6"/>',ban:'<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',link:'<path d="M9.5 13.5a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 1 0-5.7-5.7l-1 1"/><path d="M14.5 10.5a4 4 0 0 0-5.7 0l-2.8 2.8a4 4 0 1 0 5.7 5.7l1-1"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',check:'<path d="M20 6 9 17l-5-5"/>',database:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.66 3.58 3 8 3s8-1.34 8-3v-13"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>',cube:'<path d="M12 3 3 7.5v9L12 21l9-4.5v-9L12 3Z"/><path d="m3 7.5 9 4.5 9-4.5"/><path d="M12 12v9"/>',external:'<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4"/>',refresh:'<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 4v4h-4"/>',compress:'<path d="M9 5v4H5"/><path d="m4 4 5 5"/><path d="M15 5v4h4"/><path d="m20 4-5 5"/><path d="M9 19v-4H5"/><path d="m4 20 5-5"/><path d="M15 19v-4h4"/><path d="m20 20-5-5"/>',alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5"/><circle cx="12" cy="16.3" r="0.6" fill="currentColor" stroke="none"/>'},Lt=`
data-inspector{
  --_di-bg:var(--di-bg,#fff);
  --_di-fg:var(--di-fg,#1f2937);
  --_di-muted:var(--di-muted,#6b7280);
  --_di-border:var(--di-border,#e5e7eb);
  --_di-surface:var(--di-surface,#f3f4f6);
  --_di-accent:var(--di-accent,#3b82f6);
}
@media (prefers-color-scheme:dark){
  data-inspector{
    --_di-bg:var(--di-bg,#1e293b);
    --_di-fg:var(--di-fg,#e5e7eb);
    --_di-muted:var(--di-muted,#94a3b8);
    --_di-border:var(--di-border,#475569);
    --_di-surface:var(--di-surface,#334155);
    --_di-accent:var(--di-accent,#3b82f6);
  }
}
.di-backdrop{position:fixed;inset:0;z-index:1050;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(15,23,42,.55);}
.di-modal{display:flex;flex-direction:column;width:min(1100px,96vw);max-height:95vh;overflow:hidden;background:var(--_di-bg);color:var(--_di-fg);border-radius:12px;box-shadow:0 20px 50px rgba(0,0,0,.25);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:14px;line-height:1.5;}
.di-header{flex-shrink:0;border-bottom:1px solid var(--_di-border);padding:16px 16px 12px;}
.di-header-row{position:relative;}
.di-header-main{min-width:0;}
.di-title{margin:0 0 12px;padding-right:40px;font-size:clamp(16px,4vw,20px);font-weight:600;display:flex;align-items:center;gap:8px;}
.di-title-ico{color:var(--_di-accent);display:inline-flex;align-items:center;font-size:16px;}
.di-close{position:absolute;top:-4px;right:-4px;width:32px;height:32px;font-size:28px;line-height:1;background:transparent;border:none;border-radius:6px;color:var(--_di-muted);cursor:pointer;}
.di-close:hover{background:var(--_di-surface);color:var(--_di-fg);}
.di-muted{color:var(--_di-muted);}
.di-center{text-align:center;padding:24px 12px;}
.di-file-list{margin-bottom:12px;padding:10px;background:var(--_di-surface);border-radius:6px;max-height:120px;overflow-y:auto;}
.di-file-list-label{font-size:12px;color:var(--_di-muted);margin-bottom:6px;font-weight:500;}
.di-file-list ul{font-size:11px;margin:0;padding-left:20px;}
.di-file-list li{color:var(--_di-fg);word-break:break-all;}
.di-pathbar{margin-bottom:8px;}
.di-pathbar-label{display:block;font-size:12px;color:var(--_di-muted);margin-bottom:4px;font-weight:500;}
.di-pathbar-row{display:flex;gap:6px;flex-wrap:wrap;}
.di-input{flex:1 1 200px;min-width:0;font-size:13px;padding:6px 10px;border:1px solid var(--_di-border);border-radius:6px;color:var(--_di-fg);background:var(--_di-bg);}
.di-input:focus{outline:2px solid var(--_di-accent);outline-offset:0;border-color:var(--_di-accent);}
.di-dropdown-wrap{position:relative;flex-shrink:0;display:inline-flex;}
.di-btn{display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:500;border-radius:6px;border:1px solid transparent;padding:6px 12px;cursor:pointer;white-space:nowrap;background:var(--_di-bg);color:var(--_di-fg);}
.di-btn:disabled{opacity:.5;cursor:not-allowed;}
.di-btn-primary{background:var(--_di-accent);border-color:var(--_di-accent);color:#fff;}
.di-btn-primary:hover:not(:disabled){filter:brightness(.93);}
.di-btn-secondary{background:var(--_di-surface);border-color:var(--_di-surface);color:var(--_di-fg);}
.di-btn-outline{background:var(--_di-bg);border-color:var(--_di-border);color:var(--_di-fg);}
.di-btn-split{padding:6px 9px;border-top-left-radius:0;border-bottom-left-radius:0;border-left-color:rgba(255,255,255,.4);}
.di-btn-group{display:inline-flex;}
.di-btn-group>.di-btn:first-child{border-top-right-radius:0;border-bottom-right-radius:0;}
.di-menu{position:absolute;top:100%;right:0;z-index:1060;min-width:210px;margin-top:2px;padding:6px 0;background:var(--_di-bg);border:1px solid var(--_di-border);border-radius:8px;box-shadow:0 10px 25px rgba(0,0,0,.12);list-style:none;}
.di-menu-item{display:flex;align-items:center;width:100%;padding:8px 14px;font-size:13px;background:none;border:none;color:var(--_di-fg);cursor:pointer;text-align:left;}
.di-menu-item:hover{background:var(--_di-surface);}
.di-zarr-row{display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:8px 10px;background:var(--_di-surface);border-radius:6px;font-size:11px;margin-bottom:8px;}
.di-zarr-inner{display:flex;align-items:center;gap:6px;flex:1 1 100%;min-width:0;}
.di-code{flex:1;min-width:0;background:var(--_di-bg);padding:4px 8px;border-radius:4px;font-size:10px;color:var(--_di-fg);border:1px solid var(--_di-border);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}
.di-tabs{display:flex;gap:2px;border-bottom:2px solid var(--_di-border);}
.di-tab{padding:12px 16px;font-size:14px;font-weight:500;background:transparent;border:none;border-bottom:3px solid transparent;color:var(--_di-muted);cursor:pointer;transition:all .15s ease;display:inline-flex;align-items:center;}
.di-tab:disabled{opacity:.5;cursor:not-allowed;}
.di-tab-active{font-weight:600;background:var(--_di-surface);border-bottom-color:var(--_di-accent);color:var(--_di-fg);}
.di-body{flex:1;overflow-y:auto;overflow-x:hidden;padding:16px 12px;max-height:calc(95vh - 200px);}
.di-error{border-radius:8px;background:#fee2e2;border:1px solid #fecaca;color:#991b1b;font-size:13px;padding:12px;margin-bottom:16px;}
.di-error-row{display:flex;align-items:flex-start;gap:10px;}
.di-error-ico{font-size:18px;margin-top:1px;flex-shrink:0;}
.di-error-body{flex:1;min-width:0;}
.di-error-title{display:block;margin-bottom:6px;}
.di-error-msg{word-wrap:break-word;overflow-wrap:anywhere;white-space:pre-wrap;}
.di-btn-danger{background:#dc2626;border-color:#dc2626;color:#fff;font-size:12px;padding:6px 12px;margin-top:8px;}
.di-error-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}
.di-error-actions .di-btn-primary{font-size:12px;padding:6px 12px;margin-top:8px;}
.di-metadata{display:flex;justify-content:flex-start;width:100%;overflow-x:auto;}
.di-metadata>*{width:100%;min-width:0;}
.di-metadata dd,.di-metadata .xr-attrs td,.di-metadata .xr-var-attrs td{overflow-wrap:anywhere;word-break:break-word;}
.di-gridlook-bar{display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:12px;background:var(--_di-surface);border-radius:8px;font-size:12px;margin-bottom:16px;border:1px solid var(--_di-border);}
.di-gridlook-inner{display:flex;align-items:center;gap:6px;flex:1 1 100%;min-width:0;}
.di-gridlook-ico{color:var(--_di-accent);flex-shrink:0;display:inline-flex;}
.di-gridlook-label{color:var(--_di-accent);font-weight:600;flex-shrink:0;}
.di-gridlook-code{flex:1;min-width:0;background:var(--_di-bg);padding:6px 10px;border-radius:4px;font-size:11px;color:var(--_di-fg);border:1px solid var(--_di-border);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}
.di-gridlook-btn{background:var(--_di-bg);border:1px solid var(--_di-accent);color:var(--_di-accent);font-size:12px;padding:6px 12px;flex-shrink:0;}
.di-gridlook-btn-primary{background:var(--_di-accent);border-color:var(--_di-accent);color:#fff;}
.di-gridlook-frame{width:100%;height:calc(95vh - 280px);min-height:500px;background:var(--_di-surface);border-radius:8px;overflow:hidden;border:1px solid var(--_di-border);}
.di-gridlook-frame iframe{width:100%;height:100%;border:none;display:block;}
.di-agg-form{padding:16px;overflow-y:auto;}
data-inspector[embedded]{display:block;height:100%;}
.di-embedded{display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden;background:var(--_di-bg);color:var(--_di-fg);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:14px;line-height:1.5;}
.di-embedded>#nc-tabs-wrap{display:flex;flex-direction:column;flex:1;min-height:0;}
.di-embedded>#nc-tabs-wrap[hidden]{display:none;}
.di-embedded .di-zarr-row{margin:8px 12px 0;}
.di-embedded .di-tabs{padding:0 8px;}
.di-embedded .di-tab{padding:8px 14px;font-size:13px;}
.di-embedded .di-body{flex:1;min-height:0;max-height:none;padding:12px;}
.di-embedded #nc-gridlook:not([hidden]){display:flex;flex-direction:column;height:100%;}
.di-embedded .di-gridlook-bar{padding:0;margin:0 0 8px;background:none;border:0;}
.di-embedded .di-gridlook-inner{justify-content:flex-end;}
.di-embedded .di-gridlook-ico,.di-embedded .di-gridlook-label,.di-embedded .di-gridlook-code{display:none;}
.di-embedded .di-gridlook-frame{flex:1;height:auto;min-height:320px;}
.di-agg-form h5{margin:0 0 12px;font-size:calc(1.05 * var(--wp-rem, 1rem));font-weight:600;}
.di-agg-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:12px;}
.di-empty-ico{font-size:40px;color:var(--_di-border);margin-bottom:12px;display:block;}
.di-empty-text{color:var(--_di-muted);font-size:13px;padding:0 12px;}
[hidden]{display:none!important;}
`,jt=!1;function ke(){if(jt||typeof document>"u")return;jt=!0;try{if(typeof CSSStyleSheet=="function"&&Array.isArray(document.adoptedStyleSheets)){let e=new CSSStyleSheet;e.replaceSync(Lt),document.adoptedStyleSheets=[...document.adoptedStyleSheets,e];return}}catch{}let t=document.createElement("style");t.setAttribute("data-data-inspector","1"),t.textContent=Lt,document.head.appendChild(t)}var $e=class extends HTMLElement{constructor(...t){super(...t),this._pathInput="",this._loadOptions=null,this._copied=!1,this._gridlookCopied=!1,this._activeTab="metadata",this._dropdownOpen=!1,this._aggregationConfig={...Ut},this._output=null,this._built=!1,this._builtMode=!1,this._domOutput=void 0,this._domIframeUrl=void 0,this._domFileKey=void 0,this._copyTimer=null,this._gridlookTimer=null,this._restoreFocusTo=null,this._onOutsideClick=e=>{let i=this.querySelector("#nc-dropdown-wrap");i&&!i.contains(e.target)&&this._dropdownOpen&&(this._dropdownOpen=!1,this._syncDropdown())}}static get observedAttributes(){return["open","file","status","error","zarr-url","zarr-status-code","is-aggregation","error-action","viewer-disabled","viewer-off","embedded","view"]}get embedded(){return this.hasAttribute("embedded")}set embedded(t){t?this.setAttribute("embedded",""):this.removeAttribute("embedded")}get view(){return this.getAttribute("view")==="viewer"?"viewer":"metadata"}set view(t){this.setAttribute("view",t)}get activeView(){return this._activeTab==="gridlook"&&this._viewerAvailable()?"viewer":"metadata"}_viewerAvailable(){return this.open&&this.status===F.READY&&this._output!=null&&this._output!==""&&!!this.zarrUrl&&this._viewerBlocked()===null}_viewerBlocked(){return this.hasAttribute("viewer-off")?this.getAttribute("viewer-off")||"The 3D viewer is not available here.":this.getAttribute("viewer-disabled")}_requestedTab(){return this.view==="viewer"?"gridlook":"metadata"}get open(){return this.hasAttribute("open")}set open(t){t?this.setAttribute("open",""):this.removeAttribute("open")}get file(){let t=this.getAttribute("file");if(!t)return null;try{return JSON.parse(t)}catch{return t}}set file(t){t===null?this.removeAttribute("file"):this.setAttribute("file",Array.isArray(t)?JSON.stringify(t):t)}get status(){return this.getAttribute("status")??F.READY}set status(t){this.setAttribute("status",t)}get output(){return this._output}set output(t){this._output=t,this.isConnected&&this._render()}get error(){return this.getAttribute("error")}set error(t){t===null?this.removeAttribute("error"):this.setAttribute("error",t)}get zarrUrl(){return this.getAttribute("zarr-url")}set zarrUrl(t){t===null?this.removeAttribute("zarr-url"):this.setAttribute("zarr-url",t)}get zarrStatusCode(){let t=this.getAttribute("zarr-status-code");return t===null?null:parseInt(t,10)}set zarrStatusCode(t){t===null?this.removeAttribute("zarr-status-code"):this.setAttribute("zarr-status-code",String(t))}get loadOptions(){return this._loadOptions?{...this._loadOptions}:null}set loadOptions(t){this._loadOptions=t&&Object.keys(t).length?{...t}:null}get aggregationConfig(){return{...this._aggregationConfig}}set aggregationConfig(t){let e=t?{...t}:{...Ut};if(JSON.stringify(e)===JSON.stringify(this._aggregationConfig))return;this._aggregationConfig=e;let i=this._q("#nc-agg-config");i&&(i.setAttribute("initial-config",JSON.stringify(e)),"config"in i&&(i.config=e))}get isAggregation(){return this.hasAttribute("is-aggregation")}set isAggregation(t){t?this.setAttribute("is-aggregation",""):this.removeAttribute("is-aggregation")}connectedCallback(){let t=this.file;t&&!Array.isArray(t)&&(this._pathInput=t),this.open&&(this._restoreFocusTo=document.activeElement),this._render(),document.addEventListener("mousedown",this._onOutsideClick)}disconnectedCallback(){document.removeEventListener("mousedown",this._onOutsideClick),this._clearTimers()}attributeChangedCallback(t,e,i){if(t==="open"&&i!==null){this._restoreFocusTo===null&&(this._restoreFocusTo=document.activeElement),this._activeTab=this._requestedTab(),this._copied=!1,this._gridlookCopied=!1;let n=this.file;n&&this._output===null&&this.status===F.READY&&!this.isAggregation&&this._emit("inspector-submit",{file:n,aggregationConfig:null})}if(t==="file"){if(i&&!i.startsWith("[")){this._pathInput=i;let n=this._q("#nc-path-input");n&&n.value!==i&&(n.value=i)}e!==null&&e!==i&&(this._loadOptions=null,this._output=null,this._domOutput=void 0,this._activeTab=this._requestedTab(),this._copied=!1,this._gridlookCopied=!1,this.hasAttribute("error")&&this.removeAttribute("error"),this.hasAttribute("zarr-url")&&this.removeAttribute("zarr-url"))}if(t==="view"&&(this._activeTab=this._requestedTab()),t==="embedded"&&this._built&&(this._built=!1),t==="status"&&i===F.ERROR&&(this._activeTab="metadata"),t==="zarr-status-code"&&this.isConnected&&this._built){let n=i??"3";this.querySelector("#nc-pre-steps")?.setAttribute("status-code",n),this.querySelector("#nc-body-steps")?.setAttribute("status-code",n)}else this.isConnected&&this._render()}_emit(t,e){this.dispatchEvent(new CustomEvent(t,{bubbles:!0,composed:!0,detail:e}))}_clearTimers(){this._copyTimer!==null&&(clearTimeout(this._copyTimer),this._copyTimer=null),this._gridlookTimer!==null&&(clearTimeout(this._gridlookTimer),this._gridlookTimer=null)}_handleInspect(){this.isAggregation?this._emit("inspector-submit",{file:this.file,aggregationConfig:{...this._aggregationConfig}}):this._pathInput.trim()&&this._emit("inspector-submit",{file:this._pathInput.trim(),aggregationConfig:null})}_handleRetry(){let t=this._pathInput.trim();if(this.isAggregation||!t){this._handleInspect();return}let e=t===this.getAttribute("file");this._emit("inspector-submit",{file:t,aggregationConfig:e&&this._loadOptions?{...this._loadOptions}:null})}_handleInspectReload(){this._dropdownOpen=!1,this._syncDropdown(),this._pathInput.trim()&&this._emit("inspector-submit",{file:this._pathInput.trim(),aggregationConfig:{reload:!0}})}_copy(t,e){_e(t).then(()=>{e==="zarr"?this._copied=!0:this._gridlookCopied=!0,this.open&&this._update();let i=setTimeout(()=>{e==="zarr"?this._copied=!1:this._gridlookCopied=!1,this.isConnected&&this.open&&this._update()},2e3);e==="zarr"?this._copyTimer=i:this._gridlookTimer=i}).catch(()=>{})}_render(){this.open?(this._built&&this._builtMode===this.isAggregation||(this._domOutput=void 0,this._domIframeUrl=void 0,this._build()),this._update()):this._teardown()}_teardown(){this._clearTimers(),this.innerHTML="",this._built=!1,this._domOutput=void 0,this._domIframeUrl=void 0,this._domFileKey=void 0;let t=this._restoreFocusTo;this._restoreFocusTo=null,t&&t.isConnected&&typeof t.focus=="function"&&t.focus()}_q(t){return this.querySelector(t)}_toggle(t,e){t&&(t.hidden=!e)}_setCopyBtn(t,e,i){let n=this._q(t);n&&(n.setAttribute("title",e?"Copied!":i),n.innerHTML=T(e?S.check:S.copy))}_build(){ke();let t=this.isAggregation;this._builtMode=t,this._domOutput=void 0,this._domIframeUrl=void 0,this._domFileKey=void 0;let e=`
      <div class="di-header">
        <div class="di-header-row">
          <div class="di-header-main">
            <h1 class="di-title">
              <span class="di-title-ico">${T(t?S.layers:S.info)}</span>
              <span id="nc-title">${t?"Aggregate Files":"File Inspector"}</span>
            </h1>
            ${t?`<div id="nc-file-list-wrap" class="di-file-list" hidden>
                     <div id="nc-file-list-label" class="di-file-list-label"></div>
                     <ul id="nc-file-list"></ul>
                   </div>`:this._pathBarHtml()}
            <div id="nc-zarr-row" class="di-zarr-row" hidden>
              <div class="di-zarr-inner">
                <span class="di-muted" style="display:inline-flex;flex-shrink:0">${T(S.link)}</span>
                <span class="di-muted" style="font-weight:500;flex-shrink:0">Zarr:</span>
                <code id="nc-zarr-url" class="di-code"></code>
                <button id="nc-copy-zarr" class="di-btn di-btn-outline" title="Copy Zarr URL">${T(S.copy)}</button>
              </div>
            </div>
          </div>
          <button id="nc-close-btn" class="di-close" aria-label="Close">&times;</button>
        </div>
      </div>`,i=t?`<div id="nc-agg-form" class="di-agg-form" hidden>
           <h5>Aggregation Configuration</h5>
           <aggregation-config id="nc-agg-config"></aggregation-config>
           <div class="di-agg-actions">
             <button id="nc-cancel-btn" class="di-btn di-btn-secondary">Cancel</button>
             <button id="nc-aggregate-btn" class="di-btn di-btn-primary">${T(S.compress,!0)}Aggregate Files</button>
           </div>
         </div>`:"",n=`
      <div id="nc-pre-loading" class="di-center" hidden>
        <zarr-loading-steps id="nc-pre-steps" status-code="3"${t?" is-aggregation":""}></zarr-loading-steps>
        <p id="nc-pre-loading-text" class="di-muted" style="margin-top:12px;font-size:13px;"></p>
      </div>`,r=`
      <div id="nc-tabs-wrap" hidden>
        <div class="di-tabs" role="tablist" aria-label="Inspector views">
          <button id="nc-tab-metadata" data-tab="metadata" class="nc-tab-btn di-tab" role="tab" aria-controls="nc-metadata" aria-selected="true">${T(S.database,!0)}Metadata</button>
          <button id="nc-tab-gridlook" data-tab="gridlook" class="nc-tab-btn di-tab" role="tab" aria-controls="nc-gridlook" aria-selected="false">${T(S.cube,!0)}3D Viewer</button>
        </div>
        <div id="nc-body" class="di-body">
          <div id="nc-error" class="di-error" hidden>
            <div class="di-error-row">
              <span class="di-error-ico">${T(S.alert)}</span>
              <div class="di-error-body">
                <strong class="di-error-title">Error loading metadata</strong>
                <div id="nc-error-msg" class="di-error-msg"></div>
                <div class="di-error-actions">
                  <button id="nc-retry-btn" class="di-btn di-btn-danger">${T(S.refresh,!0)}Retry</button>
                  <button id="nc-error-action" class="di-btn di-btn-primary" hidden></button>
                </div>
              </div>
            </div>
          </div>

          <div id="nc-loading" class="di-center" hidden>
            <zarr-loading-steps id="nc-body-steps" status-code="3"${t?" is-aggregation":""}></zarr-loading-steps>
            <p id="nc-loading-text" class="di-muted" style="margin-top:12px;font-size:13px;"></p>
          </div>

          <div id="nc-metadata" class="di-metadata" role="tabpanel" aria-labelledby="nc-tab-metadata" tabindex="0" hidden>
            <div id="nc-metadata-inner"></div>
          </div>

          <div id="nc-gridlook" role="tabpanel" aria-labelledby="nc-tab-gridlook" tabindex="0" hidden>
            <div class="di-gridlook-bar">
              <div class="di-gridlook-inner">
                <span class="di-gridlook-ico">${T(S.external)}</span>
                <span class="di-gridlook-label">GridLook URL:</span>
                <code id="nc-gridlook-url" class="di-gridlook-code"></code>
                <button id="nc-copy-gridlook" class="di-btn di-gridlook-btn" title="Copy link">${T(S.copy)}</button>
                <button id="nc-refresh-gridlook" class="di-btn di-gridlook-btn" title="Refresh GridLook viewer">${T(S.refresh)}</button>
                <button id="nc-open-gridlook" class="di-btn di-gridlook-btn-primary" title="Open in new tab">${T(S.external,!0)}Open in New Tab</button>
              </div>
            </div>
            <div id="nc-gridlook-frame" class="di-gridlook-frame"></div>
          </div>

          <div id="nc-empty-body" class="di-center" hidden>
            <span class="di-empty-ico">${T(S.database)}</span>
            <p id="nc-empty-body-text" class="di-empty-text"></p>
          </div>
        </div>
      </div>`,a=`
      <div id="nc-empty-main" class="di-center" hidden>
        <span class="di-empty-ico">${T(S.database)}</span>
        <p id="nc-empty-main-text" class="di-empty-text"></p>
      </div>`;this.innerHTML=this.embedded?`
      <div class="di-embedded">
        <div id="nc-zarr-row" class="di-zarr-row" hidden>
          <div class="di-zarr-inner">
            <span class="di-muted" style="display:inline-flex;flex-shrink:0">${T(S.link)}</span>
            <span class="di-muted" style="font-weight:500;flex-shrink:0">Zarr:</span>
            <code id="nc-zarr-url" class="di-code"></code>
            <button id="nc-copy-zarr" class="di-btn di-btn-outline" title="Copy Zarr URL">${T(S.copy)}</button>
          </div>
        </div>
        ${i}
        ${n}
        ${r}
        ${a}
      </div>`:`
      <div id="nc-backdrop" class="di-backdrop">
        <div class="di-modal" role="dialog" aria-modal="true" aria-labelledby="nc-title" tabindex="-1">
          ${e}
          ${i}
          ${n}
          ${r}
          ${a}
        </div>
      </div>`;let o=this._q("#nc-agg-config");o&&(o.setAttribute("initial-config",JSON.stringify(this._aggregationConfig)),"config"in o&&(o.config=this._aggregationConfig)),this._built=!0,this._attach(),this.embedded||this._initialFocus()}_ensureIframe(){let t=this._q("#nc-gridlook-iframe");if(t)return t;let e=this._q("#nc-gridlook-frame");if(!e)return null;let i=document.createElement("iframe");i.id="nc-gridlook-iframe",i.title="GridLook 3D Viewer",i.setAttribute("sandbox","allow-scripts allow-same-origin allow-popups allow-downloads"),i.setAttribute("referrerpolicy","no-referrer"),i.setAttribute("loading","lazy");try{e.appendChild(i)}catch{}return i}_setIframeSrc(t,e){try{t.src=e}catch{}}_pathBarHtml(){return`
      <div class="di-pathbar">
        <label class="di-pathbar-label" for="nc-path-input">File path:</label>
        <div class="di-pathbar-row">
          <input id="nc-path-input" type="text" class="di-input" placeholder="/path/to/data.nc" />
          <div id="nc-dropdown-wrap" class="di-dropdown-wrap di-btn-group">
            <button id="nc-load-btn" class="di-btn di-btn-primary">${T(S.load,!0)}Load</button>
            <button id="nc-load-toggle" class="di-btn di-btn-primary di-btn-split" title="More load options">${T(S.chevronDown)}</button>
            <ul id="nc-dropdown-menu" class="di-menu" hidden>
              <li>
                <button id="nc-reload-btn" class="di-menu-item">${T(S.ban,!0)}Force Reload (bypass cache)</button>
              </li>
            </ul>
          </div>
        </div>
      </div>`}_attach(){this._q("#nc-backdrop")?.addEventListener("click",e=>{e.target===e.currentTarget&&this._emit("inspector-close",null)}),this._q("#nc-backdrop")?.addEventListener("keydown",e=>this._onKeydown(e)),this._q("#nc-close-btn")?.addEventListener("click",()=>this._emit("inspector-close",null)),this._q("#nc-cancel-btn")?.addEventListener("click",()=>this._emit("inspector-close",null)),this._q("#nc-load-btn")?.addEventListener("click",()=>this._handleInspect()),this._q("#nc-aggregate-btn")?.addEventListener("click",()=>this._handleInspect()),this._q("#nc-retry-btn")?.addEventListener("click",()=>this._handleRetry()),this._q("#nc-error-action")?.addEventListener("click",()=>this._emit("inspector-error-action",null));let t=this._q("#nc-path-input");t&&(t.value=this._pathInput,t.addEventListener("input",e=>{this._pathInput=e.target.value}),t.addEventListener("keypress",e=>{e.key==="Enter"&&this._handleInspect()})),this._q("#nc-load-toggle")?.addEventListener("click",()=>{this._dropdownOpen=!this._dropdownOpen,this._syncDropdown()}),this._q("#nc-reload-btn")?.addEventListener("click",()=>this._handleInspectReload()),this._q("#nc-copy-zarr")?.addEventListener("click",()=>{let e=this.zarrUrl;e&&this._copy(e,"zarr")}),this._q("#nc-copy-gridlook")?.addEventListener("click",()=>{let e=this.zarrUrl;e&&this._copy(ht(e),"gridlook")}),this._q("#nc-refresh-gridlook")?.addEventListener("click",()=>{this.zarrUrl&&(this._q("#nc-gridlook-iframe")?.remove(),this._domIframeUrl=void 0,this._update())}),this._q("#nc-open-gridlook")?.addEventListener("click",()=>{let e=this.zarrUrl;e&&window.open(ht(e),"_blank","noopener,noreferrer")}),this.querySelectorAll(".nc-tab-btn").forEach(e=>{e.addEventListener("click",()=>{let i=e.dataset.tab;i&&!e.disabled&&(this._activeTab=i,this._update())})}),this._q("#nc-agg-config")?.addEventListener("config-change",e=>{this._aggregationConfig=e.detail})}_update(){let t=this.isAggregation,e=this.status,i=e===F.LOADING,n=e===F.READY,r=e===F.ERROR,a=this.zarrUrl,o=this.file,s=Array.isArray(o)?o:[],c=this._output!=null&&this._output!=="",l=String(this.zarrStatusCode??3),u=t?"Aggregating files and loading metadata...":"Loading metadata...",d=t?"Configure aggregation settings and click 'Aggregate Files' to begin":"Enter a file path and click Load to inspect metadata";if(t){let b=this._q("#nc-file-list-wrap"),M=s.length>0;if(this._toggle(b,M),M){let B=this._q("#nc-file-list-label");B&&(B.textContent=`Selected files (${s.length}):`);let I=this._q("#nc-file-list"),Z=s.join("\0");I&&this._domFileKey!==Z&&(I.replaceChildren(...s.map(q=>{let j=document.createElement("li");return j.textContent=q,j})),this._domFileKey=Z)}}if(!t){let b=this._q("#nc-load-btn"),M=this._q("#nc-load-toggle");b&&(b.disabled=i),M&&(M.disabled=i),this._syncDropdown()}let p=!!a&&a!==(typeof o=="string"?o:null);if(this._toggle(this._q("#nc-zarr-row"),p),p&&a){let b=this._q("#nc-zarr-url");b&&(b.textContent=a)}this._setCopyBtn("#nc-copy-zarr",this._copied,"Copy Zarr URL"),t&&this._toggle(this._q("#nc-agg-form"),n&&!c),this._toggle(this._q("#nc-pre-loading"),!a&&i),this._toggle(this._q("#nc-tabs-wrap"),!!a&&(c||i)||r),this._toggle(this._q("#nc-empty-main"),!a&&!i&&n&&!c);let f=this._q("#nc-pre-loading-text");f&&(f.textContent=u),this._q("#nc-pre-steps")?.setAttribute("status-code",l);let g=this._viewerBlocked();g!==null&&this._activeTab==="gridlook"&&(this._activeTab="metadata");let x=this._activeTab==="gridlook"&&!(c&&a)?"metadata":this._activeTab,z=this._q('[data-tab="metadata"]'),m=this._q('[data-tab="gridlook"]');if(z){let b=x==="metadata";z.classList.toggle("di-tab-active",b),z.setAttribute("aria-selected",String(b))}if(m){let b=x==="gridlook";m.disabled=e!==F.READY||!c||g!==null,g?m.setAttribute("title",g):m.removeAttribute("title"),m.classList.toggle("di-tab-active",b),m.setAttribute("aria-selected",String(b))}this._toggle(this._q("#nc-error"),r&&x==="metadata");let h=this._q("#nc-error-msg");h&&(h.textContent=this.error??"");let y=this._q("#nc-error-action");if(y){let b=this.getAttribute("error-action");y.hidden=!b,y.textContent=b??""}this._toggle(this._q("#nc-loading"),i);let _=this._q("#nc-loading-text");_&&(_.textContent=u),this._q("#nc-body-steps")?.setAttribute("status-code",l),this._toggle(this._q("#nc-metadata"),x==="metadata"&&c&&!i&&!r);let w=this._q("#nc-metadata-inner");w&&this._domOutput!==this._output&&(w.innerHTML=this._output??"",this._domOutput=this._output);let v=x==="gridlook"&&!!a;if(this._toggle(this._q("#nc-gridlook"),v),a){let b=ht(a),M=this._q("#nc-gridlook-url");if(M&&(M.textContent=b),v){let B=this._ensureIframe();B&&this._domIframeUrl!==b&&(this._setIframeSrc(B,b),this._domIframeUrl=b)}}this._setCopyBtn("#nc-copy-gridlook",this._gridlookCopied,"Copy link"),this._toggle(this._q("#nc-empty-body"),!c&&!i&&!r);let C=this._q("#nc-empty-body-text");C&&(C.textContent=d);let k=this._q("#nc-empty-main-text");k&&(k.textContent=d)}_syncDropdown(){let t=this._q("#nc-dropdown-menu");t&&(t.hidden=!this._dropdownOpen)}_focusables(){let t=this._q(".di-modal");return t?Array.from(t.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(e=>!e.closest("[hidden]")):[]}_initialFocus(){(this._q("#nc-path-input")??this._focusables()[0]??this._q(".di-modal"))?.focus?.()}_onKeydown(t){if(t.key==="Escape"){t.stopPropagation(),this._emit("inspector-close",null);return}if(t.key!=="Tab")return;let e=this._focusables();if(e.length===0){t.preventDefault();return}let i=e[0],n=e[e.length-1],r=document.activeElement;t.shiftKey&&(r===i||!this.contains(r))?(t.preventDefault(),n.focus()):!t.shiftKey&&r===n&&(t.preventDefault(),i.focus())}},ze=`
  @keyframes zarrPulseRing {
    0%   { transform: scale(0.9); opacity: 0.7; }
    60%  { transform: scale(1.6); opacity: 0;   }
    100% { transform: scale(0.9); opacity: 0;   }
  }
  @keyframes zarrSpinArc {
    from { transform: rotate(0deg);   }
    to   { transform: rotate(360deg); }
  }
  @keyframes zarrMsgIn {
    0%   { opacity: 0; transform: translateY(5px);  }
    18%  { opacity: 1; transform: translateY(0);     }
    82%  { opacity: 1; transform: translateY(0);     }
    100% { opacity: 0; transform: translateY(-5px);  }
  }
  @keyframes zarrTrackFill {
    from { width: 0%; }
    to   { width: 100%; }
  }
  .zarr-spin { animation: zarrSpinArc 1.3s linear infinite; transform-origin: center; }
  .zarr-msg  { animation: zarrMsgIn 2.8s ease-in-out forwards; }
`,Bt=[{id:"submitted",label:"Submitted"},{id:"queued",label:"Queued"},{id:"converting",label:"Converting"},{id:"ready",label:"Ready"}],L={done:"#0d9488",active:"#14b8a6",pending:"#d1d5db",track:"#e5e7eb",textOn:"#0f766e",textOff:"#9ca3af",msg:"#6b7280",timer:"#d1d5db"},rt=["Reading file structure\u2026","Analysing coordinate metadata\u2026","Optimising chunk layout\u2026","Building Zarr metadata store\u2026","Assembling data variables\u2026","Applying access-pattern optimisation\u2026","Finalising dataset\u2026"],nt=["Aligning coordinate indexes\u2026","Resolving variable conflicts\u2026","Concatenating along dimension\u2026","Merging datasets\u2026","Validating compatibility\u2026","Assembling aggregated store\u2026","Almost there\u2026"];function at(t){return t===0?3:t===4?2:+(t===3)}function Ae(){if(!document.getElementById("zarr-loading-keyframes")){let t=document.createElement("style");t.id="zarr-loading-keyframes",t.textContent=ze,document.head.appendChild(t)}}function qt(t,e,i){let n=t<e,r=t===e,a=n?`<svg width="10" height="8" viewBox="0 0 10 8" fill="none">
        <path d="M1 4L3.8 7L9 1" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
       </svg>`:r?`<svg width="16" height="16" viewBox="0 0 16 16" class="zarr-spin" style="position:absolute;">
        <circle cx="8" cy="8" r="5.5" fill="none" stroke="${L.active}" stroke-width="2"
          stroke-dasharray="18 17" stroke-linecap="round"/>
       </svg>`:`<div style="width:5px;height:5px;border-radius:50%;background:${L.pending};"></div>`,o=r?`<div style="position:absolute;width:30px;height:30px;border-radius:50%;
         border:2px solid ${L.active};animation:zarrPulseRing 2s ease-out infinite;pointer-events:none;"></div>`:"";return`
    ${t>0?`
    <div style="flex:1;height:2px;background:${n?`linear-gradient(90deg,${L.done},${L.active})`:L.track};
      transition:background 0.5s ease;position:relative;overflow:hidden;">
      ${r?`<div style="position:absolute;top:0;left:0;height:100%;
        background:linear-gradient(90deg,${L.done},${L.active});
        animation:zarrTrackFill 0.6s ease forwards;"></div>`:""}
    </div>`:""}
    <div style="position:relative;display:flex;flex-direction:column;align-items:center;">
      ${o}
      <div style="width:22px;height:22px;border-radius:50%;
        background:${n?L.done:r?"#fff":"#f9fafb"};
        border:2px solid ${n?L.done:r?L.active:L.pending};
        display:flex;align-items:center;justify-content:center;
        position:relative;z-index:1;
        box-shadow:${r?"0 0 0 4px rgba(20,184,166,0.12)":"none"};
        transition:all 0.4s ease;">
        ${a}
      </div>
      <span style="position:absolute;top:28px;font-size:10.5px;
        font-weight:${r?600:400};
        color:${n?L.done:r?L.textOn:L.textOff};
        white-space:nowrap;letter-spacing:0.03em;text-transform:uppercase;
        transition:color 0.4s ease;">
        ${i}
      </span>
    </div>`}var Ce=class extends HTMLElement{constructor(...t){super(...t),this._msgIdx=0,this._msgKey=0,this._elapsed=0,this._startTime=Date.now(),this._msgTimer=null,this._elapsedTimer=null}static get observedAttributes(){return["status-code","is-aggregation"]}get statusCode(){return parseInt(this.getAttribute("status-code")??"3",10)}get isAggregation(){return this.hasAttribute("is-aggregation")}connectedCallback(){Ae(),this._render(),this._startTimers()}disconnectedCallback(){this._stopTimers()}attributeChangedCallback(){this.isConnected&&this._updateStages()}_startTimers(){this._startTime=Date.now(),this._elapsedTimer=setInterval(()=>{this._elapsed=Math.floor((Date.now()-this._startTime)/1e3);let t=this.querySelector(".zarr-elapsed");t&&(t.textContent=this._formatElapsed(this._elapsed))},1e3),this._startMsgCycle()}_startMsgCycle(){if(this._msgTimer&&clearInterval(this._msgTimer),at(this.statusCode)!==2)return;let t=this.isAggregation?nt:rt;this._msgTimer=setInterval(()=>{this._msgIdx=(this._msgIdx+1)%t.length,this._msgKey+=1,this._updateMessage()},2800)}_stopTimers(){this._msgTimer&&=(clearInterval(this._msgTimer),null),this._elapsedTimer&&=(clearInterval(this._elapsedTimer),null)}_formatElapsed(t){return t<60?`${t}s`:`${Math.floor(t/60)}m ${t%60}s`}_render(){let t=at(this.statusCode),e=this.isAggregation?nt:rt;this.innerHTML=`
      <div style="padding:28px 12px 20px;display:flex;flex-direction:column;align-items:center;gap:0;">
        <div class="zarr-stages" style="display:flex;align-items:center;width:100%;max-width:360px;margin-bottom:28px;">
          ${Bt.map((i,n)=>qt(n,t,i.label)).join("")}
        </div>

        <div style="height:20px;"></div>

        <div class="zarr-msg-container" style="min-height:22px;text-align:center;">
          ${this._renderMessage(t,e)}
        </div>

        <div style="margin-top:10px;">
          <span class="zarr-elapsed" style="font-size:11px;color:${L.timer};
            font-variant-numeric:tabular-nums;letter-spacing:0.05em;">
            ${this._formatElapsed(this._elapsed)}
          </span>
        </div>
      </div>`}_renderMessage(t,e){return t===2?`<span key="${this._msgKey}" class="zarr-msg" style="font-size:13px;color:${L.msg};">
                ${e[this._msgIdx]}
              </span>`:t===1?`<span style="font-size:13px;color:${L.msg};">Waiting for a worker to pick up the task\u2026</span>`:""}_updateStages(){let t=at(this.statusCode),e=this.querySelector(".zarr-stages");e&&(e.innerHTML=Bt.map((n,r)=>qt(r,t,n.label)).join(""));let i=this.querySelector(".zarr-msg-container");if(i){let n=this.isAggregation?nt:rt;i.innerHTML=this._renderMessage(t,n)}this._startMsgCycle()}_updateMessage(){let t=at(this.statusCode),e=this.querySelector(".zarr-msg-container");if(e){let i=this.isAggregation?nt:rt;e.innerHTML=this._renderMessage(t,i)}}};for(let[t,e]of[["data-inspector",$e],["aggregation-config",ye],["zarr-loading-steps",Ce]])customElements.get(t)||customElements.define(t,e);var Me="freva_auth_token=";function oe(){return typeof document<"u"&&document.baseURI?document.baseURI:typeof location<"u"&&location.href?location.href:null}function Se(t){try{let e=oe();return e?new URL(t,e).href:new URL(t).href}catch{return t}}function vt(t){try{let e=oe(),i=e?new URL(t,e):new URL(t);return i.origin==="null"?null:i.origin}catch{return null}}function Ee(t){return typeof location>"u"?!1:vt(t)===location.origin}function Te(t){if(typeof document>"u"||t!==void 0&&!Ee(t))return{};let e=document.cookie.split(";").find(i=>i.trim().startsWith(Me));if(!e)return{};try{let i=e.substring(e.indexOf("=")+1).trim();return i.startsWith('"')&&i.endsWith('"')&&(i=i.slice(1,-1)),i?{Authorization:`Bearer ${i}`}:{}}catch{return{}}}async function et(t,e){try{let i=await(t??Te)(Se(e));return i&&typeof i=="object"?{...i}:{}}catch{return{}}}function Ni(t){let e=t.origins?.map(i=>vt(i)).filter(i=>!!i);return async i=>{let n=vt(i);if(!n||!(e??(typeof location<"u"?[location.origin]:[])).includes(n))return{};let r=await t.getToken();return r?{Authorization:`Bearer ${r}`}:{}}}function zt(t){if(typeof t!="string")return t;let e=t.trim();for(;/^https?%(25)*3a/i.test(e);)try{let i=decodeURIComponent(e);if(i===e)break;e=i}catch{break}return e}function Ie(t){return`/api/freva-nextgen/data-portal/zarr-utils/status?url=${t}&timeout=1`}var Ri=class{constructor(t,e={}){this.timer=null,this.cancelled=!1,this.zarrUrl=t,this.intervalMs=e.intervalMs??2e3,this.getAuthHeaders=e.getAuthHeaders,this.getStatusUrl=e.getStatusUrl??Ie,this.onStatus=e.onStatus??(()=>{}),this.onError=e.onError??(()=>{})}start(){this.cancelled=!1,this.poll(),this.timer=setInterval(()=>{this.poll()},this.intervalMs)}stop(){this.cancelled=!0,this.timer!==null&&(clearInterval(this.timer),this.timer=null)}async poll(){try{let t=this.getStatusUrl(encodeURIComponent(this.zarrUrl)),e=await fetch(t,{credentials:"same-origin",headers:await et(this.getAuthHeaders,t)});if(!e.ok){this.cancelled||this.onStatus(5,null);return}let i=await e.json(),n=i.status??5,r=i.reason??null;this.cancelled||(this.onStatus(n,r),n<=2&&this.stop())}catch(t){this.cancelled||this.onError(t instanceof Error?t.message:String(t))}}},Dt={isZarr:!1,version:null,consolidated:!1};async function Hi(t,e={}){if(!t)return{...Dt};let i=zt(t).replace(/\/$/,""),n=async r=>({credentials:"same-origin",headers:await et(e.getAuthHeaders,r),signal:AbortSignal.timeout(e.timeoutMs??5e3)});try{if((await fetch(`${i}/.zmetadata`,await n(`${i}/.zmetadata`))).ok)return{isZarr:!0,version:2,consolidated:!0}}catch{}try{let r=await fetch(`${i}/zarr.json`,await n(`${i}/zarr.json`));if(r.ok){let a=await r.json(),o=a.zarr_format;if(o===2||o===3)return{isZarr:!0,version:o,consolidated:o===3&&"consolidated_metadata"in a}}}catch{}return{...Dt}}function $(){return Error("zstd: the compressed data is corrupt")}var xt=131072;function tt(t){return 31-Math.clz32(t)}var Oe=class{constructor(t,e,i){this.src=t,this.start=e,this.end=i,this.bit=0}read(t){let e=0;for(let i=0;i<t;i+=1,this.bit+=1){let n=this.start+(this.bit>>3);if(n>=this.end)throw $();e+=(this.src[n]>>(this.bit&7)&1)*2**i}return e}rewind(t){this.bit-=t}bytesUsed(){return Math.ceil(this.bit/8)}},At=class{constructor(t,e,i){if(this.src=t,this.start=e,i<=e)throw $();let n=t[i-1];if(n===0)throw $();this.remaining=(i-e-1)*8+tt(n)}read(t){let e=0;for(let i=0;i<t;i+=1){let n=this.remaining-1-i,r=n>=0?this.src[this.start+(n>>3)]>>(n&7)&1:0;e=e*2+r}return this.remaining-=t,e}};function lt(t,e){let i=1<<e,n=new Uint8Array(i),r=new Uint8Array(i),a=new Uint16Array(i),o=Array(t.length).fill(0),s=i;t.forEach((u,d)=>{u===-1&&(n[--s]=d,o[d]=1)});let c=(i>>1)+(i>>3)+3,l=0;if(t.forEach((u,d)=>{if(!(u<=0)){o[d]=u;for(let p=0;p<u;p+=1){n[l]=d;do l=l+c&i-1;while(l>=s)}}}),l!==0)throw $();for(let u=0;u<i;u+=1){let d=o[n[u]]++;r[u]=e-tt(d),a[u]=(d<<r[u])-i}return{log:e,symbols:n,bits:r,base:a}}function Ue(t){return{log:0,symbols:Uint8Array.of(t),bits:Uint8Array.of(0),base:Uint16Array.of(0)}}function se(t,e,i,n,r){let a=new Oe(t,e,i),o=a.read(4)+5;if(o>n)throw $();let s=1<<o,c=[];for(;s>0&&c.length<r;){let l=tt(s+1)+1,u=a.read(l),d=(1<<l-1)-1,p=(1<<l)-1-(s+1);(u&d)<p?(a.rewind(1),u&=d):u>d&&(u-=p);let f=u-1;if(s-=Math.abs(f),c.push(f),f===0)for(let g=a.read(2);;g=a.read(2)){for(let x=0;x<g&&c.length<r;x+=1)c.push(0);if(g!==3)break}}if(s!==0)throw $();return[lt(c,o),a.bytesUsed()]}var Q=class{constructor(t,e){this.table=t,this.state=e.read(t.log)}symbol(){return this.table.symbols[this.state]}update(t){this.state=this.table.base[this.state]+t.read(this.table.bits[this.state])}};function Nt(t){let e=0;for(let d of t)d>0&&(e+=1<<d-1);if(e===0)throw $();let i=tt(e)+1,n=(1<<i)-e;if(n&n-1)throw $();let r=[...t,tt(n)+1],a=1<<i,o=new Uint8Array(a),s=new Uint8Array(a),c=r.map(d=>d>0?i+1-d:0),l=Array(i+2).fill(0);for(let d of c)l[d]+=1;let u=Array(i+2).fill(0);u[i]=0;for(let d=i;d>=1;--d)u[d-1]=u[d]+l[d]*(1<<i-d),s.fill(d,u[d],u[d-1]);return c.forEach((d,p)=>{if(d===0)return;let f=1<<i-d;o.fill(p,u[d],u[d]+f),u[d]+=f}),{maxBits:i,symbols:o,bits:s}}function Le(t,e,i){if(e>=i)throw $();let n=t[e],r=[];if(n>=128){let d=n-127;if(e+1+Math.ceil(d/2)>i)throw $();for(let p=0;p<d;p+=1){let f=t[e+1+(p>>1)];r.push(p&1?f&15:f>>4)}return[Nt(r),1+Math.ceil(d/2)]}let a=e+1+n;if(a>i)throw $();let[o,s]=se(t,e+1,a,6,256),c=new At(t,e+1+s,a),l=new Q(o,c),u=new Q(o,c);for(;;){if(r.push(l.symbol()),l.update(c),c.remaining<0){r.push(u.symbol());break}if(r.push(u.symbol()),u.update(c),c.remaining<0){r.push(l.symbol());break}if(r.length>255)throw $()}return[Nt(r),1+n]}function Rt(t,e,i,n,r,a,o){let s=new At(e,i,n),c=(1<<t.maxBits)-1,l=s.read(t.maxBits);for(let u=0;u<o;u+=1){r[a+u]=t.symbols[l];let d=t.bits[l];l=(l<<d)+s.read(d)&c}if(s.remaining!==-t.maxBits)throw $()}var Ht=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,18,20,22,24,28,32,40,48,64,128,256,512,1024,2048,4096,8192,16384,32768,65536],je=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,2,2,3,3,4,6,7,8,9,10,11,12,13,14,15,16],Ft=[3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,37,39,41,43,47,51,59,67,83,99,131,259,515,1027,2051,4099,8195,16387,32771,65539],Be=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,2,2,3,3,4,4,5,7,8,9,10,11,12,13,14,15,16],qe=lt([4,3,2,2,2,2,2,2,2,2,2,2,2,1,1,1,2,2,2,2,2,2,2,2,2,3,2,1,1,1,1,1,-1,-1,-1,-1],6),De=lt([1,4,3,2,2,2,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,-1,-1],6),Ne=lt([1,1,1,1,1,1,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1],5),Re=class{constructor(t,e){this.limit=e,this.length=0,this.data=new Uint8Array(Math.min(Math.max(t,1024),e))}reserve(t){if(this.length+t>this.limit)throw Error("zstd: the data decodes to more than allowed");if(this.length+t<=this.data.length)return;let e=new Uint8Array(Math.min(Math.max(this.length+t,this.data.length*2),this.limit));e.set(this.data.subarray(0,this.length)),this.data=e}push(t){this.reserve(t.length),this.data.set(t,this.length),this.length+=t.length}fill(t,e){this.reserve(e),this.data.fill(t,this.length,this.length+e),this.length+=e}match(t,e,i){if(t<=0||t>this.length-i)throw $();this.reserve(e);for(let n=0;n<e;n+=1,this.length+=1)this.data[this.length]=this.data[this.length-t]}};function He(t,e,i,n){let r=m=>{if(e+m>=i)throw $();return t[e+m]},a=r(0),o=a&3,s=a>>2&3;if(o<2){let m,h;if(s===1?(m=(a>>4)+(r(1)<<4),h=2):s===3?(m=(a>>4)+(r(1)<<4)+(r(2)<<12),h=3):(m=a>>3,h=1),m>xt)throw $();if(o===0){if(e+h+m>i)throw $();return[t.slice(e+h,e+h+m),h+m]}return[new Uint8Array(m).fill(r(h)),h+1]}let c,l,u,d=r(1),p=r(2);if(s<2)c=a>>4|(d&63)<<4,l=d>>6|p<<2,u=3;else if(s===2){let m=r(3);c=a>>4|d<<4|(p&3)<<12,l=p>>2|m<<6,u=4}else{let m=r(3),h=r(4);c=a>>4|d<<4|(p&63)<<12,l=p>>6|m<<2|h<<10,u=5}let f=e+u,g=f+l;if(g>i)throw $();if(o===2){let[m,h]=Le(t,f,g);n.huffman=m,f+=h}let x=n.huffman;if(!x||c>xt)throw $();let z=new Uint8Array(c);if(s===0)Rt(x,t,f,g,z,0,c);else{if(f+6>g)throw $();let m=new DataView(t.buffer,t.byteOffset,t.byteLength),h=[m.getUint16(f,!0),m.getUint16(f+2,!0),m.getUint16(f+4,!0)];f+=6;let y=Math.ceil(c/4),_=[y,y,y,c-3*y],w=f;for(let v=0;v<4;v+=1){let C=v<3?w+h[v]:g;if(C>g||_[v]<0)throw $();Rt(x,t,w,C,z,v*y,_[v]),w=C}}return[z,u+l]}function pt(t,e,i,n,r,a,o,s){if(t===0)return[r,0];if(t===1){if(i>=n)throw $();return[Ue(e[i]),1]}if(t===2)return se(e,i,n,o,s);if(!a)throw $();return[a,0]}function Fe(t,e,i,n,r,a){let[o,s]=He(t,e,i,r),c=e+s,l=()=>{if(c>=i)throw $();return t[c++]},u=l();if(u>=128&&(u=u===255?l()+(l()<<8)+32512:(u-128<<8)+l()),u===0){if(c!==i)throw $();n.push(o);return}let d=l();if(d&3)throw $();let[p,f]=pt(d>>6,t,c,i,qe,r.ll,9,36);c+=f;let[g,x]=pt(d>>4&3,t,c,i,Ne,r.of,8,32);c+=x;let[z,m]=pt(d>>2&3,t,c,i,De,r.ml,9,53);c+=m,r.ll=p,r.of=g,r.ml=z;let h=new At(t,c,i),y=new Q(p,h),_=new Q(g,h),w=new Q(z,h),v=r.rep,C=0;for(let k=0;k<u;k+=1){let b=_.symbol(),M=y.symbol(),B=w.symbol();if(M>=Ht.length||B>=Ft.length||b>31)throw $();let I=2**b+h.read(b),Z=Ft[B]+h.read(Be[B]),q=Ht[M]+h.read(je[M]);k<u-1&&(y.update(h),w.update(h),_.update(h));let j;if(I>3)j=I-3,v[2]=v[1],v[1]=v[0],v[0]=j;else{let N=I-1;q===0&&(N+=1),N===0?j=v[0]:(j=N<3?v[N]:v[0]-1,N>1&&(v[2]=v[1]),v[1]=v[0],v[0]=j)}if(C+q>o.length)throw $();n.push(o.subarray(C,C+q)),C+=q,n.match(j,Z,a)}if(h.remaining!==0)throw $();n.push(o.subarray(C))}var Pt=null;function Ct(){return Pt??={p1:BigInt("11400714785074694791"),p2:BigInt("14029467366897019727"),p3:BigInt("1609587929392839161"),p4:BigInt("9650029242287828579"),p5:BigInt("2870177450012600261")},Pt}function O(t){return BigInt.asUintN(64,t)}function V(t,e){return O(t<<BigInt(e)|t>>BigInt(64-e))}function G(t,e){let i=Ct();return O(V(O(t+O(e*i.p2)),31)*i.p1)}function ot(t,e){let i=Ct();return O(O((t^G(BigInt(0),e))*i.p1)+i.p4)}function Pe(t){let e=Ct(),i=new DataView(t.buffer,t.byteOffset,t.byteLength),n=t.length,r=0,a;if(n>=32){let o=O(e.p1+e.p2),s=e.p2,c=BigInt(0),l=O(-e.p1);for(;r+32<=n;r+=32)o=G(o,i.getBigUint64(r,!0)),s=G(s,i.getBigUint64(r+8,!0)),c=G(c,i.getBigUint64(r+16,!0)),l=G(l,i.getBigUint64(r+24,!0));a=O(V(o,1)+V(s,7)+V(c,12)+V(l,18)),a=ot(a,o),a=ot(a,s),a=ot(a,c),a=ot(a,l)}else a=e.p5;for(a=O(a+BigInt(n));r+8<=n;r+=8)a^=G(BigInt(0),i.getBigUint64(r,!0)),a=O(O(V(a,27)*e.p1)+e.p4);for(r+4<=n&&(a^=O(BigInt(i.getUint32(r,!0))*e.p1),a=O(O(V(a,23)*e.p2)+e.p3),r+=4);r<n;r+=1)a^=O(BigInt(t[r])*e.p5),a=O(V(a,11)*e.p1);return a^=a>>BigInt(33),a=O(a*e.p2),a^=a>>BigInt(29),a=O(a*e.p3),a^=a>>BigInt(32),a}function le(t,e){let i=new DataView(t.buffer,t.byteOffset,t.byteLength),n=new Re(t.length*4,e),r=0,a=o=>{if(r+o>t.length)throw $()};for(;r<t.length;){a(4);let o=i.getUint32(r,!0);if(r+=4,(o&4294967280)==407710288){a(4);let h=i.getUint32(r,!0);r+=4,a(h),r+=h;continue}if(o!==4247762216)throw $();a(1);let s=t[r++],c=s>>6,l=s>>5&1,u=s>>2&1,d=s&3;if(s&8)throw $();l||(a(1),r+=1);let p=[0,1,2,4][d];a(p);let f=0;for(let h=0;h<p;h+=1)f+=t[r+h]*256**h;if(f!==0)throw $();r+=p;let g=[+!!l,2,4,8][c];a(g);let x=null;if(g>0){x=0;for(let h=0;h<g;h+=1)x+=t[r+h]*256**h;if(g===2&&(x+=256),x>e)throw $()}r+=g;let z=n.length,m={huffman:null,ll:null,of:null,ml:null,rep:[1,4,8]};for(let h=0;!h;){a(3);let y=t[r]|t[r+1]<<8|t[r+2]<<16;r+=3,h=y&1;let _=y>>1&3,w=y>>3;if(_===0)a(w),n.push(t.subarray(r,r+w)),r+=w;else if(_===1)a(1),n.fill(t[r],w),r+=1;else if(_===2){if(w>xt)throw $();a(w),Fe(t,r,r+w,n,m,z),r+=w}else throw $()}if(x!==null&&n.length-z!==x)throw $();if(u){if(a(4),i.getUint32(r,!0)!==Number(Pe(n.data.subarray(z,n.length))&BigInt(4294967295)))throw Error("zstd: the content checksum does not match");r+=4}}return n.data.slice(0,n.length)}var dt=class extends Error{constructor(t){super(t),this.name="UnsupportedCodecError"}};function U(t){return Error(`${t}: the compressed data is corrupt`)}function Mt(){return Error("the chunk decodes to more than its shape holds")}var Ve=(()=>{let t=new Uint32Array(256);for(let e=0;e<256;e+=1){let i=e;for(let n=0;n<8;n+=1)i=i&1?2197175160^i>>>1:i>>>1;t[e]=i>>>0}return t})();function Ze(t){let e=4294967295;for(let i=0;i<t.length;i+=1)e=Ve[(e^t[i])&255]^e>>>8;return(e^4294967295)>>>0}function de(t,e){let i=new Uint8Array(e),n=0,r=0,a=()=>{if(n>=t.length)throw U("lz4");return t[n++]},o=s=>{let c=s;if(s!==15)return c;for(let l=255;l===255;)l=a(),c+=l;return c};for(;n<t.length;){let s=a(),c=o(s>>4);if(n+c>t.length||r+c>e)throw U("lz4");if(i.set(t.subarray(n,n+c),r),n+=c,r+=c,n>=t.length)break;let l=a()|a()<<8,u=o(s&15)+4;if(l===0||l>r||r+u>e)throw U("lz4");for(let d=0;d<u;d+=1,r+=1)i[r]=i[r-l]}if(r!==e)throw U("lz4");return i}var Ye=8191;function Ge(t,e){let i=new Uint8Array(e),n=0,r=0,a=()=>{if(n>=t.length)throw U("blosclz");return t[n++]},o=a()&31;for(;;){if(o>=32){let s=(o>>5)-1,c=(o&31)<<8;if(s===6)for(let d=255;d===255;)d=a(),s+=d;let l=a();s+=3;let u=r-c-l;if(l===255&&c===7936&&(c=a()<<8,c+=a(),u=r-c-Ye),--u,u<0||r+s>e)throw U("blosclz");for(let d=0;d<s;d+=1,r+=1)i[r]=i[u+d]}else{let s=o+1;if(n+s>t.length||r+s>e)throw U("blosclz");i.set(t.subarray(n,n+s),r),n+=s,r+=s}if(n>=t.length)break;o=a()}if(r!==e)throw U("blosclz");return i}async function yt(t,e,i){if(typeof DecompressionStream!="function")throw new dt("this browser cannot decompress zlib or gzip");let n=new DecompressionStream(e),r=n.writable.getWriter();r.write(new Uint8Array(t)).catch(()=>{}),r.close().catch(()=>{});let a=n.readable.getReader(),o=[],s=0;for(;;){let{done:u,value:d}=await a.read();if(u)break;if(s+=d.length,s>i)throw a.cancel().catch(()=>{}),Mt();o.push(d)}let c=new Uint8Array(s),l=0;for(let u of o)c.set(u,l),l+=u.length;return c}function Ke(t,e){let i=new Uint8Array(t.length),n=Math.floor(t.length/e);for(let a=0;a<n;a+=1)for(let o=0;o<e;o+=1)i[a*e+o]=t[o*n+a];let r=n*e;return i.set(t.subarray(r),r),i}async function Je(t,e,i){if(t===0)return Ge(e,i);if(t===1)return de(e,i);if(t===3||t===4){let n=t===3?await yt(e,"deflate",i):le(e,i);if(n.length!==i)throw U(`blosc ${t===3?"zlib":"zstd"}`);return n}throw new dt(`blosc's ${["blosclz","lz4","snappy","zlib","zstd"][t]??`codec ${t}`} is not supported`)}var We=262144;async function ce(t){if(await new Promise(e=>setTimeout(e,0)),t?.aborted)throw new DOMException("The read was aborted.","AbortError")}var Xe=16,Qe=128;async function ti(t,e,i,n,r,a){let o=new DataView(t.buffer,t.byteOffset,t.byteLength),s=Math.floor(n/r),c=new Uint8Array(n),l=e;for(let u=0;u<r;u+=1){if(l+4>i)throw U("blosc");let d=o.getInt32(l,!0);if(l+=4,d<0||l+d>i)throw U("blosc");let p=t.subarray(l,l+d);c.set(d===s?p:await Je(a,p,s),u*s),l+=d}return c}async function ei(t,e,i){if(t.length<16)throw U("blosc");let n=new DataView(t.buffer,t.byteOffset,t.byteLength),r=t[2],a=t[3],o=n.getUint32(4,!0),s=n.getUint32(8,!0),c=n.getUint32(12,!0);if(c>t.length||c<16)throw U("blosc");if(o>e)throw Mt();if(r&2){if(16+o>c)throw U("blosc");return t.slice(16,16+o)}if(o===0)return new Uint8Array;if(s===0||a===0)throw U("blosc");let l=r>>5&7,u=o%s,d=Math.floor(o/s)+ +(u>0),p=16+d*4;if(p>c)throw U("blosc");let f=Array.from({length:d},(y,_)=>n.getUint32(16+_*4,!0)),g=[...new Set(f)].sort((y,_)=>y-_),x=new Map;g.forEach((y,_)=>x.set(y,g[_+1]??c));let z=0,m=!!(r&16),h=new Uint8Array(o);for(let y=0;y<d;y+=1){let _=y===d-1&&u>0,w=_?u:s,v=f[y];if(v<p||v>=c)throw U("blosc");let C=x.get(v),k=!!(r&1)&&a>1;if(r&4&&w>=a)throw new dt("blosc's bit shuffle is not supported");let b=await ti(t,v,C,w,!m&&a<=Xe&&Math.floor(w/a)>=Qe&&!_?a:1,l);h.set(k?Ke(b,a):b,y*s),z+=w,z>=We&&(z=0,await ce(i))}return h}async function ii(t,e,i,n){switch(await ce(n),e.id){case"blosc":return ei(t,i,n);case"zlib":return yt(t,"deflate",i);case"gzip":return yt(t,"gzip",i);case"zstd":return le(t,i);case"lz4":{if(t.length<4)throw U("lz4");let r=new DataView(t.buffer,t.byteOffset,t.byteLength).getUint32(0,!0);if(r>i)throw Mt();return de(t.subarray(4),r)}case"crc32c":{if(t.length<4)throw U("crc32c");let r=t.subarray(0,t.length-4),a=new DataView(t.buffer,t.byteOffset,t.byteLength).getUint32(t.length-4,!0);if(Ze(r)!==a)throw Error("crc32c: the checksum does not match");return r}default:throw new dt(`the ${e.id} codec is not supported`)}}var St={D:864e11,h:36e11,m:6e10,s:1e9,ms:1e6,us:1e3,ns:1},ri=[[/^days?$/i,"D"],[/^(hours?|hrs?|h)$/i,"h"],[/^(minutes?|mins?)$/i,"m"],[/^(seconds?|secs?|s)$/i,"s"],[/^(milliseconds?|msecs?|ms)$/i,"ms"],[/^(microseconds?|usecs?|us)$/i,"us"],[/^(nanoseconds?|nsecs?|ns)$/i,"ns"]],ni=new Set(["standard","gregorian","proleptic_gregorian"]),ai=1048576,Vt=null;function R(){return Vt??={zero:BigInt(0),billion:BigInt(1e9),nat:-(BigInt(2)**BigInt(63)),max:BigInt(2)**BigInt(63)-BigInt(1),gregorianStart:BigInt(Date.UTC(1582,9,15))*BigInt(1e6)},Vt}function ue(){return typeof BigInt=="function"&&typeof DataView.prototype.getBigInt64=="function"}var Zt=2162688,oi=3e3,si=75,ct=class extends Error{};function li(t){let e={int8:{kind:"i",size:1},int16:{kind:"i",size:2},int32:{kind:"i",size:4},int64:{kind:"i",size:8},uint8:{kind:"u",size:1},uint16:{kind:"u",size:2},uint32:{kind:"u",size:4},uint64:{kind:"u",size:8},float32:{kind:"f",size:4},float64:{kind:"f",size:8}};if(e[t])return e[t];let i=/^[<>|=]?([iufM])(\d)(?:\[(\w+)\])?$/.exec(t);if(!i)return null;let n=i[1],r=Number(i[2]);return n==="M"?r===8&&i[3]&&St[i[3]]?{kind:n,size:r,unit:i[3]}:null:n==="f"&&r!==4&&r!==8?null:[1,2,4,8].includes(r)?{kind:n,size:r}:null}function Yt(t){if(t<=R().nat||t>R().max)throw new ct("outside datetime64[ns]");return t}function wt(t,e){return t*BigInt(e)}function Gt(t,e){if(Number.isInteger(t)&&Math.abs(t)<=2**53-1)return wt(BigInt(t),e);let i=t*e;if(!Number.isFinite(i)||Math.abs(i)>=2**80)throw new ct("outside datetime64[ns]");return BigInt(Math.trunc(i))}function di(t){let e=/^\s*(\w+)\s+since\s+(.+?)\s*$/i.exec(t);if(!e)return null;let i=ri.find(([h])=>h.test(e[1]))?.[1];if(!i)return null;let n=/^(-?\d{1,4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2})(\.\d{1,9})?)?)?\s*(?:Z|UTC|GMT|([+-])(\d{1,2}):?(\d{2})?)?$/i.exec(e[2]);if(!n)return null;let[,r,a,o,s="0",c="0",l="0",u="",d,p="0",f="0"]=n,g=new Date(Date.UTC(2e3,0,1));g.setUTCFullYear(Number(r),Number(a)-1,Number(o)),g.setUTCHours(Number(s),Number(c),Number(l),0);let x=d?(d==="-"?-1:1)*(Number(p)*3600+Number(f)*60):0,z=BigInt(u?u.slice(1).padEnd(9,"0"):0),m=BigInt(g.getTime())*BigInt(1e6)-BigInt(x)*R().billion+z;return{unitNs:St[i],origin:m}}function P(t,e){return String(t).padStart(e,"0")}function he(t){let{billion:e,zero:i}=R(),n=t/e,r=t-n*e;r<i&&(n-=BigInt(1),r+=e);let a=new Date(Number(n)*1e3),o=a.getUTCFullYear();return{date:`${o<0?`-${P(-o,4)}`:P(o,4)}-${P(a.getUTCMonth()+1,2)}-${P(a.getUTCDate(),2)}`,time:`${P(a.getUTCHours(),2)}:${P(a.getUTCMinutes(),2)}:${P(a.getUTCSeconds(),2)}`,nanos:r,fraction:P(r.toString(),9)}}function X(t){if(t===null)return"NaT";let{date:e,time:i,nanos:n,fraction:r}=he(t),a=n===BigInt(0)?"":n%BigInt(1e3)===BigInt(0)?`.${r.slice(0,6)}`:`.${r}`;return i==="00:00:00"&&!a?e:`${e}T${i}${a}`}function Kt(t){if(t===null)return"'NaT'";let{date:e,time:i,fraction:n}=he(t);return`'${e}T${i}.${n}'`}function ci(t,e,i){let n=" ".repeat(7),r=[],a=n;t.forEach((c,l)=>{let u=l===t.length-1;a.length>n.length&&a.length+c.length>74&&(r.push(a.trimEnd()),a=n),a+=c,u||(a+=", ")}),r.push(a);let o=`array([${r.join(`
`).slice(n.length)}]`,s=`${i?`shape=(${e},), `:""}dtype='datetime64[ns]')`;return o.length-(o.lastIndexOf(`
`)+1)+1+1+s.length>si?`${o},
${" ".repeat(6)}${s}`:`${o}, ${s}`}function ui(t,e,i){let n=i?t.slice(0,3):t,r=i?t.slice(-3):[],a=[...n.map(Kt),...i?["...",...r.map(Kt)]:[]],o=t[0]??null,s=t[t.length-1]??null;return{dtype:"datetime64[ns]",preview:t.length===1?X(o):e===2?`${X(o)} ${X(s)}`:`${X(o)} ... ${X(s)}`,repr:ci(a,e,i)}}function hi(t,e,i,n){let r=e*i.size;if(i.kind==="f")return{kind:"float",value:i.size===4?t.getFloat32(r,n):t.getFloat64(r,n)};if(i.size===8)return{kind:"int",value:i.kind==="u"?t.getBigUint64(r,n):t.getBigInt64(r,n)};let a={i1:()=>t.getInt8(r),u1:()=>t.getUint8(r),i2:()=>t.getInt16(r,n),u2:()=>t.getUint16(r,n),i4:()=>t.getInt32(r,n),u4:()=>t.getUint32(r,n)}[`${i.kind}${i.size}`];if(!a)throw new ct("unsupported integer type");return{kind:"int",value:BigInt(a())}}function _t(t){return typeof t=="number"?t:t==="NaN"?NaN:t==="Infinity"?1/0:t==="-Infinity"?-1/0:null}function pi(t,e){return[].concat(t._FillValue,t.missing_value,e).map(_t).filter(i=>i!==null)}function gi(t,e,i){return e.some(n=>{if(t.kind==="int")return Number.isInteger(n)&&BigInt(n)===t.value;let r=i.size===4?Math.fround(n):n;return r===t.value||Number.isNaN(r)&&Number.isNaN(t.value)})}async function fi(t,e,i){let n=await et(e.getAuthHeaders,t),r=await fetch(t,{credentials:"same-origin",headers:n,...e.signal?{signal:e.signal}:{}});if(!r.ok)throw Error(`the chunk answered ${r.status}`);let a=r.body;if(a&&typeof a.getReader=="function"){let s=a.getReader(),c=[],l=0;for(;;){let{done:p,value:f}=await s.read();if(p)break;if(l+=f.length,l>i)throw s.cancel().catch(()=>{}),Error("the chunk is larger than its shape allows");c.push(f)}let u=new Uint8Array(l),d=0;for(let p of c)u.set(p,d),d+=p.length;return u}let o=await r.arrayBuffer();if(o.byteLength>i)throw Error("the chunk is larger than its shape allows");return new Uint8Array(o)}function mi(t,e){let i=[],n=t;for(let r of e)i.push(n),n=r.id==="crc32c"?n+4:Math.min(Zt,n+Math.ceil(n/8)+4096);return{limits:i,cap:Math.min(Zt,n)}}async function bi(t,e,i,n={}){let r=String(e.attrs.units??""),a=String(e.attrs.calendar??"standard").toLowerCase();if(!ni.has(a))return null;let o=li(i.dtype);if(!o||e.shape.length!==1||!ue())return null;let s,c=R().zero;if(o.kind==="M")s=St[o.unit];else{let k=di(r);if(!k||({unitNs:s,origin:c}=k,a!=="proleptic_gregorian"&&c<R().gregorianStart))return null}let l=_t(e.attrs.scale_factor),u=_t(e.attrs.add_offset),d=o.kind!=="M"&&(l!==null||u!==null),p=e.shape[0],f=e.chunks[0]||p,g=f*o.size;if(p===0||g>ai)return null;let{limits:x,cap:z}=mi(g,i.codecs),m=p<=6,h=m?Array.from({length:p},(k,b)=>b):[0,1,2,p-3,p-2,p-1],y=zt(t).replace(/\/$/,""),_=new Map,w=k=>{let b=_.get(k);return b||(b=(async()=>{let M=await fi(`${y}/${i.path}/${i.chunkPrefix}${k}`,n,z);for(let I=i.codecs.length-1;I>=0;--I)M=await ii(M,i.codecs[I],x[I],n.signal);let B=Math.min(f,p-k*f)*o.size;if(M.length<B||M.length>g)throw Error("the chunk does not match its shape");return new DataView(M.buffer,M.byteOffset,M.byteLength)})(),_.set(k,b)),b},v=o.kind==="M"?[]:pi(e.attrs,i.fill);if(o.kind!=="f"&&v.some(k=>Number.isInteger(k)&&!Number.isSafeInteger(k)&&Math.abs(k)<2**64))return null;let C;try{C=await Promise.all(h.map(async k=>{let b=hi(await w(Math.floor(k/f)),k%f,o,i.littleEndian);if(o.kind==="M")return b.value===R().nat?null:Yt(wt(b.value,s));if(o.kind==="i"&&o.size===8&&b.value===R().nat||gi(b,v,o)||b.kind==="float"&&Number.isNaN(b.value))return null;let M;return M=d?Gt(Number(b.value)*(l??1)+(u??0),s):b.kind==="int"?wt(b.value,s):Gt(b.value,s),Yt(M+c)}))}catch(k){if(k instanceof ct)return null;throw k}return a!=="proleptic_gregorian"&&C.some(k=>k!==null&&k<R().gregorianStart)?null:ui(C,p,!m)}async function vi(t,e,i={}){if(!ue())return;let n=i.signal,r=new AbortController,a=new Promise(l=>{r.signal.aborted?l():r.signal.addEventListener("abort",()=>l(),{once:!0})}),o=()=>r.abort();n?.addEventListener("abort",o,{once:!0}),n?.aborted&&o();let s=setTimeout(o,i.budgetMs??oi),c=[];try{if(!r.signal.aborted){let l=e.groups?Object.values(e.groups):[e];for(let u of l)for(let d of Object.values(u.coords)){let p=d._chunks;d._isTimeCoord&&p&&c.push(Promise.resolve().then(()=>bi(t,d,p,{...i,signal:r.signal})).then(f=>{f&&!r.signal.aborted&&(d._values=f)},()=>{}))}}await Promise.race([Promise.all(c),a])}finally{clearTimeout(s),n?.removeEventListener("abort",o),r.abort()}if(n?.aborted)throw n.reason instanceof Error?n.reason:new DOMException("The metadata read was aborted.","AbortError")}var kt=class extends Error{constructor(t,e){super(t),this.name="ZarrMetadataError",this.status=e}};function xi(t){return{f2:"float16",f4:"float32",f8:"float64",i1:"int8",i2:"int16",i4:"int32",i8:"int64",u1:"uint8",u2:"uint16",u4:"uint32",u8:"uint64",b1:"bool"}[t.slice(1)]??t}function yi(t){let e={...t};return delete e._ARRAY_DIMENSIONS,e}function pe(t,e,i){let n={},r={};for(let[l,u]of Object.entries(t)){let{shape:d,chunks:p,dtype:f,dims:g,attrs:x,source:z}=i(u,l);g.forEach((h,y)=>{h in n||(n[h]=d[y]??0)});let m=x.units;r[l]={shape:d,chunks:p,dtype:f,dims:g,attrs:x,_isTimeCoord:g.length===1&&g[0]===l&&(String(m??"").includes("since")||l==="time"),...z?{_chunks:z}:{}}}let a=new Set,o=l=>String(l??"").split(/[\s,]+/).filter(Boolean);for(let[l,u]of Object.entries(r))u.dims.length===1&&u.dims[0]===l&&a.add(l);o(e.coordinates).forEach(l=>a.add(l));for(let l of Object.values(r))o(l.attrs.coordinates).forEach(u=>a.add(u));let s={},c={};for(let[l,u]of Object.entries(r))(a.has(l)?s:c)[l]=u;return{dims:n,coords:s,data_vars:c,attrs:e}}function K(t){return Object.keys(t.coords).length+Object.keys(t.data_vars).length>0}function gt(t,e){let i=t[`${e}.zattrs`]??{},n={};for(let[r,a]of Object.entries(t)){if(!r.startsWith(e))continue;let o=r.slice(e.length);if(o.endsWith("/.zarray")){let s=o.slice(0,-8);if(s.includes("/"))continue;n[s]??={},n[s].zarray=a}else if(o.endsWith("/.zattrs")){let s=o.slice(0,-8);if(!s||s.includes("/"))continue;n[s]??={},n[s].zattrs=a}}for(let r of Object.keys(n))n[r].zarray||delete n[r];return pe(n,i,(r,a)=>{let o=r.zattrs??{},s=r.zarray?.dtype??"|u1",c=[...r.zarray?.filters??[],...r.zarray?.compressor?[r.zarray.compressor]:[]];return{shape:r.zarray?.shape??[],chunks:r.zarray?.chunks??r.zarray?.shape??[],dtype:xi(s),dims:o._ARRAY_DIMENSIONS??[],attrs:yi(o),source:{path:`${e}${a}`,chunkPrefix:"",dtype:s,littleEndian:!s.startsWith(">"),codecs:c,fill:r.zarray?.fill_value??null}}})}function wi(t){let e=t.metadata??{},i=new Set;for(let a of Object.keys(e))a!==".zgroup"&&a!==".zattrs"&&a.endsWith("/.zgroup")&&i.add(a.slice(0,-8));if(i.size===0){let a=gt(e,"");if(!K(a))throw Error("No arrays found in .zmetadata");return{groups:null,...a}}let n={},r=gt(e,"");K(r)&&(n["/"]=r);for(let a of[...i].sort()){let o=gt(e,`${a}/`);K(o)&&(n[a]=o)}if(!Object.keys(n).length)throw Error("No arrays found in .zmetadata");return{groups:n}}function _i(t,e){let i=t.chunk_key_encoding,n=i?.configuration?.separator??"/",r=i?.name==="v2"?"":`c${n}`,a=!0,o=[],s=!0;for(let c of t.codecs??[]){let l=c.name??"";if(!(s&&l==="transpose"))if(s&&l==="bytes")a=c.configuration?.endian!=="big",s=!1;else{if(s)return;o.push({...c.configuration??{},id:l})}}return{path:e,chunkPrefix:r,dtype:t.data_type??"",littleEndian:a,codecs:o}}function ft(t,e){let i=(t[e||""]??{}).attributes??{},n={};for(let[r,a]of Object.entries(t))if(a.node_type==="array")if(e){if(!r.startsWith(`${e}/`))continue;let o=r.slice(e.length+1);if(o.includes("/"))continue;n[o]={zarray:a}}else{if(!r||r.includes("/"))continue;n[r]={zarray:a}}return pe(n,i,(r,a)=>{let o=r.zarray,s=_i(o,e?`${e}/${a}`:a);return{...s?{source:s}:{},shape:o.shape??[],chunks:o.chunk_grid?.configuration?.chunk_shape??o.shape??[],dtype:o.data_type??"float32",dims:o.dimension_names??[],attrs:o.attributes??{}}})}function ki(t){let e=t.consolidated_metadata?.metadata??{};if(!Object.keys(e).length)throw Error("zarr.json has no consolidated_metadata");let i=new Set;for(let[a,o]of Object.entries(e))a&&o.node_type==="group"&&i.add(a);if(i.size===0){let a=ft(e,"");if(!K(a))throw Error("No arrays found in zarr.json");return{groups:null,...a}}let n={},r=ft(e,"");K(r)&&(n["/"]=r);for(let a of[...i].sort()){let o=ft(e,a);K(o)&&(n[a]=o)}if(!Object.keys(n).length)throw Error("No arrays found in zarr.json");return{groups:n}}async function $i(t,e={}){let i=zt(t).replace(/\/$/,""),{signal:n}=e,r=()=>{if(n?.aborted)throw n.reason instanceof Error?n.reason:new DOMException("The metadata read was aborted.","AbortError")},a=null,o=u=>u===401?2:+(u===403),s=async u=>{r();let d=`${i}/${u}`,p=await et(e.getAuthHeaders,d);r();try{let f=await fetch(d,{credentials:"same-origin",headers:p,...n?{signal:n}:{}});if(!f.ok){let g=typeof f.status=="number"?f.status:null;return g!==null&&(a===null||o(g)>o(a))&&(a=g),null}return await f.json()}catch{return r(),null}},c=2,l=await s(".zmetadata");if(l||=(c=3,await s("zarr.json")),!l)throw new kt(`Could not read zarr metadata (.zmetadata or zarr.json)${a===null?"":` - the store answered ${a}`}`,a);return c===2?wi(l):ki(l)}function D(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}var zi=0;function $t(){return`xr${++zi}`}function Jt(t){return`<svg class="icon xr-${t}"><use xlink:href="#${t}"></use></svg>`}function Ai(t,e){return Object.keys(t).length?`<ul class='xr-dim-list'>${Object.entries(t).map(([i,n])=>`<li><span${e.has(i)?" class='xr-has-index'":""}>${D(i)}</span>: ${n}</li>`).join("")}</ul>`:""}function ge(t){let e=Object.entries(t);return e.length?`<dl class='xr-attrs'>${e.map(([i,n])=>`<dt><span>${D(i)} :</span></dt><dd>${D(String(n))}</dd>`).join("")}</dl>`:"<em>No attributes</em>"}function Ci(t){let e=t.shape.reduce((i,n)=>i*n,1);return e===0?"[]":`${t.dtype} (${t.shape.join(" \xD7 ")} = ${e.toLocaleString()})`}function Wt(t){return t<1024?t+" B":t<1024**2?(t/1024).toFixed(2)+" KiB":t<1024**3?(t/1024**2).toFixed(2)+" MiB":(t/1024**3).toFixed(2)+" GiB"}function Mi(t){if(!t.length)return"";let e=Math.min(t.length,3),i=t.slice(-e),n=x=>Math.max(20,Math.min(110,20+Math.log10(Math.max(1,x))*30)),r=x=>x.toLocaleString(),a="font-size:11px;fill:var(--xr-font-color2);font-family:monospace";if(e<3){let x=n(i[e-1]),z=e===2?n(i[0]):12,m=e===2?42:2,h=m+x+4,y=z+16;return`<svg width="${Math.ceil(h)}" height="${Math.ceil(y)}"
        viewBox="0 0 ${Math.ceil(h)} ${Math.ceil(y)}"
        style="overflow:visible;display:block;flex-shrink:0">
      <rect x="${m}" y="0" width="${x}" height="${z}"
            style="fill:var(--xr-chunk-face);stroke:var(--xr-chunk-edge);stroke-width:0.8"/>
      ${e===2?`<text x="${m-5}" y="${z/2+4}"
            text-anchor="end" style="${a}">${r(i[0])}</text>`:""}
      <text x="${m+x/2}" y="${z+16-3}"
            text-anchor="middle" style="${a}">${r(i[e-1])}</text>
    </svg>`}let o=n(i[2]),s=n(i[1]),c=n(i[0]),l=.5,u=c*l,d=c*l*.45,p=o+u+52,f=16+s+d+16,g=16+s+d;return`<svg width="${Math.ceil(p)}" height="${Math.ceil(f)}"
      viewBox="0 0 ${Math.ceil(p)} ${Math.ceil(f)}"
      style="overflow:visible;display:block;flex-shrink:0">
    <polygon points="2,${g} ${2+o},${g} ${2+o},${g-s} 2,${g-s}"
             style="fill:var(--xr-chunk-face);stroke:var(--xr-chunk-edge);stroke-width:0.8"/>
    <polygon points="2,${g-s} ${2+o},${g-s} ${2+o+u},${g-s-d} ${2+u},${g-s-d}"
             style="fill:var(--xr-chunk-top);stroke:var(--xr-chunk-edge);stroke-width:0.8"/>
    <polygon points="${2+o},${g} ${2+o+u},${g-d} ${2+o+u},${g-s-d} ${2+o},${g-s}"
             style="fill:var(--xr-chunk-side);stroke:var(--xr-chunk-edge);stroke-width:0.8"/>
    <text x="${2+o/2}" y="${g+16-3}"
          text-anchor="middle" style="${a}">${r(i[2])}</text>
    <text x="${2+o/2+u/2}" y="13"
          text-anchor="middle" style="${a}">${r(i[1])}</text>
    <text x="${2+o+u+5}" y="${g-s/2-d/2+4}"
          text-anchor="start" style="${a}">${r(i[0])}</text>
  </svg>`}function Si(t){let{shape:e,chunks:i,dtype:n}=t,r={int8:1,uint8:1,bool:1,int16:2,uint16:2,int32:4,uint32:4,float32:4,int64:8,uint64:8,float64:8}[n]??4,a=e.reduce((l,u)=>l*u,1)*r,o=null,s=null;i&&i.length===e.length&&(o=i.reduce((l,u)=>l*u,1)*r,s=e.reduce((l,u,d)=>l*Math.ceil(u/i[d]),1));let c=(l,u,d="")=>`<tr><td style="color:var(--xr-font-color3);padding:2px 16px 2px 0;white-space:nowrap;vertical-align:top">${l}</td><td style="padding:2px 16px 2px 0;white-space:nowrap;vertical-align:top">${u}</td><td style="padding:2px 0;white-space:nowrap;color:var(--xr-font-color2);vertical-align:top">${d}</td></tr>`;return`<table style="border-collapse:collapse;padding:6px 0 12px"><tr>
    <td style="vertical-align:top;padding:0">
      <table style="font-size:12px;font-family:monospace;border-collapse:collapse;line-height:1.75">
        <thead><tr>
          <th style="font-weight:400;padding:0 16px 5px 0;text-align:left"></th>
          <th style="font-weight:600;padding:0 16px 5px 0;text-align:left">Array</th>
          <th style="font-weight:600;padding:0 0 5px 0;text-align:left">Chunk</th>
        </tr></thead><tbody>
          ${c("Bytes",Wt(a),o===null?"\u2014":Wt(o))}
          ${c("Shape","("+e.join(", ")+")",i?"("+i.join(", ")+")":"\u2014")}
          ${s===null?"":c("Chunks",s.toLocaleString()+" chunks")}
          ${c("dtype",D(t._values?.dtype??n))}
          ${c("dims","("+t.dims.join(", ")+")")}
        </tbody>
      </table>
    </td>
    <td style="vertical-align:middle;padding:0 0 0 32px">${Mi(e)}</td>
  </tr></table>`}function Ei(t,e,i){let n=$t(),r=$t(),a=Object.keys(e.attrs).length>0;return`
    <div class='xr-var-name'><span${i?" class='xr-has-index'":""}>${D(t)}</span></div>
    <div class='xr-var-dims'>(${e.dims.map(D).join(", ")})</div>
    <div class='xr-var-dtype'>${D(e._values?.dtype??e.dtype)}</div>
    <div class='xr-var-preview xr-preview'>${D(e._values?.preview??Ci(e))}</div>
    <input id='${n}' class='xr-var-attrs-in' type='checkbox'${a?"":" disabled"}>
    <label for='${n}' title='Show/Hide attributes'>${Jt("icon-file-text2")}</label>
    <input id='${r}' class='xr-var-data-in' type='checkbox'>
    <label for='${r}' title='Show/Hide data repr'>${Jt("icon-database")}</label>
    <div class='xr-var-attrs'>${ge(e.attrs)}</div>
    <div class='xr-var-data'>${e._values?`<pre>${D(e._values.repr)}</pre>`:""}${Si(e)}</div>
  `}function Xt(t,e){return`<ul class='xr-var-list'>${Object.entries(t).map(([i,n])=>`<li class='xr-var-item'>${Ei(i,n,e.has(i))}</li>`).join("")}</ul>`}function st(t,e,i,n,r,a){let o=$t(),s=(n??0)>0,c=n===null?"":` <span>(${n})</span>`,l=r&&s?"":" disabled";return`
    <input id='${o}' class='xr-section-summary-in' type='checkbox'${l}${a||!s?"":" checked"} />
    <label for='${o}' class='xr-section-summary'${l===""?" title='Expand/collapse section'":""}>${t}${c}</label>
    <div class='xr-section-inline-details'>${e}</div>
    ${i?`<div class='xr-section-details'>${i}</div>`:""}
  `}var Qt=`<svg class="xr-icons" aria-hidden="true"><defs>
<symbol id="icon-database" viewBox="0 0 32 32">
  <path d="M16 0c-8.837 0-16 2.239-16 5v4c0 2.761 7.163 5 16 5s16-2.239 16-5v-4c0-2.761-7.163-5-16-5z"/>
  <path d="M16 17c-8.837 0-16-2.239-16-5v6c0 2.761 7.163 5 16 5s16-2.239 16-5v-6c0 2.761-7.163 5-16 5z"/>
  <path d="M16 26c-8.837 0-16-2.239-16-5v6c0 2.761 7.163 5 16 5s16-2.239 16-5v-6c0 2.761-7.163 5-16 5z"/>
</symbol>
<symbol id="icon-file-text2" viewBox="0 0 32 32">
  <path d="M28.681 7.159c-0.694-0.947-1.662-2.053-2.724-3.116s-2.169-2.030-3.116-2.724c-1.612-1.182-2.393-1.319-2.841-1.319h-15.5c-1.378 0-2.5 1.121-2.5 2.5v27c0 1.378 1.122 2.5 2.5 2.5h23c1.378 0 2.5-1.122 2.5-2.5v-19.5c0-0.448-0.137-1.23-1.319-2.841zM24.543 5.457c0.959 0.959 1.712 1.825 2.268 2.543h-4.811v-4.811c0.718 0.556 1.584 1.309 2.543 2.268zM28 29.5c0 0.271-0.229 0.5-0.5 0.5h-23c-0.271 0-0.5-0.229-0.5-0.5v-27c0-0.271 0.229-0.5 0.5-0.5 0 0 15.499-0 15.5 0v7c0 0.552 0.448 1 1 1h7v19.5z"/>
</symbol>
</defs></svg>`;function te(t){let e=new Set(Object.keys(t.coords)),i=[];return i.push(st("Dimensions:",Ai(t.dims,e),"",Object.keys(t.dims).length,!1,!0)),Object.keys(t.coords).length&&i.push(st("Coordinates:","",Xt(t.coords,e),Object.keys(t.coords).length,!0,!1)),i.push(st("Data variables:","",Xt(t.data_vars,new Set),Object.keys(t.data_vars).length,!0,!1)),Object.keys(t.attrs).length&&i.push(st("Attributes:","",ge(t.attrs),Object.keys(t.attrs).length,!0,!0)),`<div class='xr-root'>
    <div class='xr-wrap'>
      <div class='xr-header'><div class='xr-obj-type'>xarray.Dataset</div></div>
      <ul class='xr-sections'>${i.map(n=>`<li class='xr-section-item'>${n}</li>`).join("")}</ul>
    </div>
  </div>`}function Ti(t){return t.groups?`${Qt}<div style="font-family:monospace">${Object.entries(t.groups).map(([e,i])=>`
    <details open style="margin-bottom:10px;border:1px solid var(--xr-border-color);border-radius:4px;overflow:hidden">
      <summary class="xr-group-summary">
        <span class="xr-group-marker" aria-hidden="true"></span>
        <span>Group: ${D(e)}</span>
      </summary>
      <div style="padding:0 12px 8px">${te(i)}</div>
    </details>
  `).join("")}</div>`:`${Qt}${te(t)}`}var Ii=`
:root {
  --xr-font-color0: var(--jp-content-font-color0, rgba(0,0,0,1));
  --xr-font-color2: var(--jp-content-font-color2, rgba(0,0,0,.54));
  --xr-font-color3: var(--jp-content-font-color3, rgba(0,0,0,.38));
  --xr-border-color: var(--jp-border-color2, #e0e0e0);
  --xr-disabled-color: var(--jp-layout-color3, #bdbdbd);
  --xr-background-color: var(--jp-layout-color0, white);
  --xr-background-color-row-even: var(--jp-layout-color1, white);
  --xr-background-color-row-odd: var(--jp-layout-color2, #eeeeee);
}

/* The group card's own disclosure, drawn with the same marker and rotated the same way. */
.xr-group-summary{padding:8px 12px;font-weight:600;cursor:pointer;background:var(--xr-background-color-row-odd);list-style:none;display:flex;align-items:center;gap:8px}
.xr-group-summary::-webkit-details-marker{display:none}
.xr-group-marker{flex:0 0 auto;width:0;height:0;border-style:solid;border-width:4px 0 4px 7px;border-color:transparent transparent transparent var(--xr-font-color2);transition:transform .15s ease}
details[open] .xr-group-marker{transform:rotate(90deg)}
@media (prefers-reduced-motion:reduce){
  .xr-section-summary-in+label:before,.xr-group-marker{transition:none}
}
.xr-wrap{display:block!important;min-width:300px;max-width:700px;line-height:1.6;padding-bottom:4px}
.xr-header{padding-top:6px;padding-bottom:6px;border-bottom:solid 1px var(--xr-border-color);margin-bottom:4px}
.xr-header>div,.xr-header>ul{display:inline;margin-top:0;margin-bottom:0}
.xr-obj-type,.xr-obj-name{margin-left:2px;margin-right:10px}
.xr-obj-type{color:var(--xr-font-color2)}
.xr-sections{padding-left:0!important;display:grid;grid-template-columns:150px auto auto 1fr 0 20px 0 20px;margin-block-start:0;margin-block-end:0}
.xr-section-item{display:contents}
.xr-section-item>input,.xr-var-item>input{display:block;opacity:0;height:0;margin:0}
.xr-section-item>input+label,.xr-var-item>input+label{color:var(--xr-disabled-color)}
.xr-section-item>input:enabled+label,.xr-var-item>input:enabled+label{cursor:pointer;color:var(--xr-font-color2)}
.xr-section-item>input:enabled+label:hover,.xr-var-item>input:enabled+label:hover{color:var(--xr-font-color0)}
.xr-section-summary{grid-column:1;color:var(--xr-font-color2);font-weight:500;white-space:nowrap}
.xr-section-summary>span{display:inline-block;padding-left:.3em}
.xr-section-summary-in:disabled+label{color:var(--xr-font-color2)}
/* The marker is drawn, not a triangle codepoint: a glyph is whatever the reader's font makes of
   it - filled, hollow, resized, or a replacement box. It rotates when open, so there is one shape. */
.xr-section-summary-in+label:before{display:inline-block;content:"";width:0;height:0;margin:0 4px;border-style:solid;border-width:4px 0 4px 7px;border-color:transparent transparent transparent currentColor;vertical-align:-1px;transition:transform .15s ease}
.xr-section-summary-in:disabled+label:before{color:var(--xr-disabled-color)}
.xr-section-summary-in:checked+label:before{transform:rotate(90deg)}
.xr-section-summary-in:checked+label>span{display:none}
.xr-section-summary,.xr-section-inline-details{padding-top:4px}
.xr-section-inline-details{grid-column:2/-1}
.xr-section-details{grid-column:1/-1;margin-top:4px;margin-bottom:5px}
.xr-section-summary-in~.xr-section-details{display:none}
.xr-section-summary-in:checked~.xr-section-details{display:contents}
.xr-array-wrap{grid-column:1/-1;display:grid;grid-template-columns:20px auto}
.xr-array-wrap>label{grid-column:1;vertical-align:top}
.xr-preview{color:var(--xr-font-color3)}
.xr-array-preview,.xr-array-data{padding:0 5px!important;grid-column:2}
.xr-array-data,.xr-array-in:checked~.xr-array-preview{display:none}
.xr-array-in:checked~.xr-array-data,.xr-array-preview{display:inline-block}
.xr-dim-list{display:inline-block!important;list-style:none;padding:0!important;margin:0}
.xr-dim-list li{display:inline-block;padding:0;margin:0}
.xr-dim-list:before{content:"("}
.xr-dim-list:after{content:")"}
.xr-dim-list li:not(:last-child):after{content:",";padding-right:5px}
.xr-has-index{font-weight:bold}
.xr-var-list,.xr-var-item{display:contents}
.xr-var-item>div,.xr-var-item label,.xr-var-item>.xr-var-name span{background-color:var(--xr-background-color-row-even);border-color:var(--xr-background-color-row-odd);margin-bottom:0;padding-top:2px}
.xr-var-list>li:nth-child(odd)>div,.xr-var-list>li:nth-child(odd)>label,.xr-var-list>li:nth-child(odd)>.xr-var-name span{background-color:var(--xr-background-color-row-odd);border-color:var(--xr-background-color-row-even)}
.xr-var-name{grid-column:1}
.xr-var-dims{grid-column:2}
.xr-var-dtype{grid-column:3;text-align:right;color:var(--xr-font-color2)}
.xr-var-preview{grid-column:4}
.xr-index-preview{grid-column:2/5;color:var(--xr-font-color2)}
.xr-var-name,.xr-var-dims,.xr-var-dtype,.xr-preview,.xr-attrs dt{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:10px}
.xr-var-name:hover,.xr-var-dims:hover,.xr-var-dtype:hover,.xr-attrs dt:hover{overflow:visible;width:auto;z-index:1}
.xr-var-attrs,.xr-var-data,.xr-index-data{display:none;border-top:2px dotted var(--xr-background-color);padding-bottom:20px!important;padding-top:10px!important}
.xr-var-attrs-in:checked~.xr-var-attrs,.xr-var-data-in:checked~.xr-var-data{display:block}
.xr-var-data>table{float:right}
.xr-var-data>pre,.xr-var-data>table>tbody>tr{background-color:transparent!important}
.xr-var-name span,.xr-var-data,.xr-attrs{padding-left:25px!important}
.xr-attrs,.xr-var-attrs,.xr-var-data,.xr-index-data{grid-column:1/-1}
dl.xr-attrs{padding:0;margin:0;display:grid;grid-template-columns:125px auto}
.xr-attrs dt,.xr-attrs dd{padding:0;margin:0;float:left;padding-right:10px;width:auto}
.xr-attrs dt{font-weight:normal;grid-column:1}
.xr-attrs dd{grid-column:2;white-space:pre-wrap;word-break:break-all}
.xr-icons{position:absolute;width:0;height:0;overflow:hidden}
.xr-icon-database,.xr-icon-file-text2{display:inline-block;vertical-align:middle;width:1em;height:1.5em!important;stroke-width:0;stroke:currentColor;fill:currentColor}
.xr-var-attrs-in:checked+label>.xr-icon-file-text2,.xr-var-data-in:checked+label>.xr-icon-database{color:var(--xr-font-color0);filter:drop-shadow(1px 1px 5px var(--xr-font-color2));stroke-width:.8px}
.xr-var-item>input+label{cursor:pointer;color:var(--xr-font-color2);padding:0 1px}
`,ee=!1;function Oi(t={}){if(ee||typeof document>"u")return;ee=!0;let e=typeof window<"u"?window.MAIN_COLOR:void 0,i=(t.mainColor??e??"#9b7a52").replace(/^#/,""),n=parseInt(i.slice(0,2),16),r=parseInt(i.slice(2,4),16),a=parseInt(i.slice(4,6),16),o=d=>`rgb(${Math.min(255,n*d|0)},${Math.min(255,r*d|0)},${Math.min(255,a*d|0)})`,s=(d,p)=>`rgba(${Math.min(255,n*d|0)},${Math.min(255,r*d|0)},${Math.min(255,a*d|0)},${p})`,c=`rgb(${255-n},${255-r},${255-a})`,l=`
    :root{--xr-chunk-face:${o(.85)};--xr-chunk-top:${o(1.25)};--xr-chunk-side:${o(.55)};--xr-chunk-edge:${c}}
    html[data-theme="dark"],body[data-theme="dark"],body.vscode-dark{
      --xr-chunk-face:${s(.85,.65)};--xr-chunk-top:${s(1.25,.65)};--xr-chunk-side:${s(.55,.65)};--xr-chunk-edge:${c}
    }
  `+Ii;try{if(typeof CSSStyleSheet=="function"&&Array.isArray(document.adoptedStyleSheets)){let d=new CSSStyleSheet;d.replaceSync(l),document.adoptedStyleSheets=[...document.adoptedStyleSheets,d];return}}catch{}let u=document.createElement("style");u.setAttribute("data-xarray-repr","1"),u.textContent=l,document.head.appendChild(u)}async function ie(t,e={}){e.injectCss!==!1&&Oi({mainColor:e.mainColor});let i=await $i(t,{getAuthHeaders:e.getAuthHeaders,signal:e.signal});return await vi(t,i,{getAuthHeaders:e.getAuthHeaders,signal:e.signal}),Ti(i)}function Ui(t,e){let i=t.length;for(;i>0&&t[i-1]===e;)i--;return t.slice(0,i)}function Li(t){let e=t.trim();return/^https?:\/\//i.test(e)||/\.zarr\/?$/i.test(e)}function mt(t){return Object.keys(t).some(e=>e.toLowerCase()==="authorization")}function re(t){return/\/data-portal\/share\//.test(t)}var ji=0,ne=5,ae={1:"The data-loader could not convert this data",2:"The data-loader could not find this file",5:"The conversion is gone - it expired, or the data-loader never picked it up",6:"You are not allowed to read this file"};function Bi(t,e=300){let i={},n=e;for(let[r,a]of Object.entries(t??{}))a!=null&&a!==""&&a!==!1&&(r==="timeout"?typeof a=="number"&&a>0&&(n=a):i[r]=a);return{options:i,timeoutS:n}}var bt=class extends Error{constructor(t,e){super(e),this.name="PortalError",this.status=t}};function qi(t){return t===401?"Sign in again to continue.":t===403?"Access denied.":t===404?"Not found.":t===429?"Rate-limited - wait a moment and try again.":t>=500?"Service error - try again.":`Request failed (${t}).`}function Di(t,e){return new Promise(i=>{let n=setTimeout(i,t);e.addEventListener("abort",()=>{clearTimeout(n),i()},{once:!0})})}function Fi(t,e={}){let i=e.dataPortalBase?Ui(e.dataPortalBase,"/"):null,n=i!==null&&e.dataLoader!==!1,r=e.isStore??Li,a=e.shareTtlSeconds??3600,o=e.pollMs??1500,s=e.startupGraceMs??3e4,c=typeof e.signIn=="function"?e.signIn:null,l=m=>et(e.getAuthHeaders,m),u=0,d=null,p=!1;async function f(m,h,y){let _=`${i}${m}`,w={...await l(_)};h.body!==void 0&&(w["Content-Type"]="application/json");let v=await fetch(_,{method:h.method??"GET",credentials:"same-origin",headers:w,...h.body===void 0?{}:{body:JSON.stringify(h.body)},signal:y});if(!v.ok){let C="";try{let b=await v.clone().json();typeof b.detail=="string"&&(C=b.detail)}catch{}let k=qi(v.status);throw new bt(v.status,C&&!k.includes(C)?`${k} ${C}`:k)}return await v.json()}async function g(m,h){if(p)return;let y=++u;d?.abort();let _=new AbortController;d=_;let w=()=>p||y!==u,v=(Array.isArray(m)?m:[m]).map(A=>String(A).trim()).filter(Boolean);if(!v.length)return;let{options:C,timeoutS:k}=Bi(h,e.timeoutSeconds??300),b=Array.isArray(m);b&&"aggregationConfig"in t&&(t.aggregationConfig=h??null);let M=b?JSON.stringify(v):v[0];t.getAttribute("file")!==M&&t.setAttribute("file",M),t.hasAttribute("is-aggregation")!==b&&(b?t.setAttribute("is-aggregation",""):t.removeAttribute("is-aggregation")),!b&&"loadOptions"in t&&(t.loadOptions=h??null),t.error=null;for(let A of["error-action","zarr-status-code","viewer-disabled"])t.removeAttribute(A);t.setAttribute("status","loading");let B=v.length>1?"Aggregating these files":"This file isn\u2019t a zarr store - inspecting it",I=(A,E=!1)=>{w()||(t.error=A,E&&c&&t.setAttribute("error-action","Sign in"),t.setAttribute("status","error"))},Z=async A=>{let E="the server did not return one";if(i)try{let H=await f("/share-zarr",{method:"POST",body:{path:A,ttl_seconds:a}},_.signal);if(typeof H?.url=="string"&&H.url)return H.url}catch(H){H instanceof bt&&(E=`the server answered ${H.status}`)}else E="no data-portal is configured to make one";return w()||t.setAttribute("viewer-disabled",`The 3D viewer needs a share link for this protected store, and none could be made (${E}). Load it again to retry.`),A},q="",j=null,N=!1,fe=async A=>{let E=await l(A);return mt(E)&&(N=!0),E};if(v.length===1&&!Object.keys(C).length&&r(v[0])){t.setAttribute("zarr-url",v[0]);try{let A=await ie(v[0],{getAuthHeaders:fe,signal:_.signal});if(w())return;if(N&&!re(v[0])){let E=await Z(v[0]);if(w())return;t.setAttribute("zarr-url",E)}t.output=A,t.setAttribute("status","ready");return}catch(A){if(w())return;q=A instanceof Error?A.message:String(A),j=A instanceof kt?A.status:null,t.removeAttribute("zarr-url")}}if(j===401||j===403){let A=n&&mt(await l(`${i}/zarr/convert`));if(w())return;if(!A){N?j===401?I("This store did not accept your sign-in (401) - sign in again to continue.",!0):I("You are not allowed to read this store (403)."):I(`This store needs sign-in (it answered ${j}).`,!0);return}}if(!n){let A=q?` (${q})`:"",E=i?"the data-portal's conversion is not enabled here":"no data-portal is configured";I(v.length>1?`Aggregating these files needs the data-portal's conversion, and ${E}.`:`This could not be read as a zarr store${A}, and ${E} to convert it.`);return}let me=mt(await l(`${i}/zarr/convert`));if(!w())if(!me)I(`${B} needs sign-in`,!0);else{t.setAttribute("zarr-status-code","3");try{let{urls:A}=await f("/zarr/convert",{method:"POST",body:{...C,path:v.length===1?v[0]:v,...v.length>1&&!C.aggregate?{aggregate:"auto"}:{}}},_.signal);if(w())return;let E=Array.isArray(A)?A[0]:void 0;if(typeof E!="string"||!E)throw Error("The data-loader returned no store URL.");let H=re(E)?E:await Z(E);if(w())return;t.setAttribute("zarr-url",H);let Et=Date.now(),be=Et+k*1e3,Tt=!1;for(;;){let J=await f(`/zarr-utils/status?url=${encodeURIComponent(E)}&timeout=1`,{},_.signal);if(w())return;let Y=typeof J.status=="number"?J.status:ne;if(Y===ji){t.setAttribute("zarr-status-code","0");break}let ut=Y===ne&&!Tt&&Date.now()-Et<s;if(!ut&&Y in ae){t.setAttribute("zarr-status-code",String(Y));let xe=typeof J.reason=="string"&&J.reason?`: ${J.reason}`:".";throw Error(`${ae[Y]}${xe}`)}if(ut||(Tt=!0),t.setAttribute("zarr-status-code",String(ut?3:Y)),Date.now()>be)throw Error(`The conversion did not finish within ${k} s - try again, or raise the timeout.`);if(await Di(o,_.signal),w())return}let ve=await ie(E,{getAuthHeaders:l,signal:_.signal});if(w())return;t.output=ve,t.setAttribute("status","ready")}catch(A){if(w()||_.signal.aborted)return;if((A instanceof bt||A instanceof kt)&&A.status===401){I(`${B} needs sign-in - your session has ended`,!0);return}I(A instanceof Error?A.message:String(A))}}}let x=m=>{let h=m.detail,y=h?.file,_=h?.aggregationConfig&&typeof h.aggregationConfig=="object"?h.aggregationConfig:null;(typeof y=="string"||Array.isArray(y))&&g(y,_)},z=()=>{c?.()};return t.addEventListener("inspector-submit",x),t.addEventListener("inspector-error-action",z),{load:g,detach(){p||(p=!0,d?.abort(),t.removeEventListener("inspector-submit",x),t.removeEventListener("inspector-error-action",z))}}}export{ye as AggregationConfigElement,$e as DataInspectorElement,F as NcDumpDialogState,Ce as ZarrLoadingStepsElement,kt as ZarrMetadataError,Ri as ZarrPoller,Fi as attachInspector,Ti as buildXarrayRepr,Bi as convertOptions,Hi as detectZarrStore,Oi as injectXarrayCss,ie as loadZarrMetadataHtml,Li as looksLikeStore,$i as openDatasetMeta,Ni as scopedBearerAuth};

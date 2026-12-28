'use strict';
const D=window.BANDUNG_DATA,$=id=>document.getElementById(id),fmt=(x,n=3)=>x===null?'Not available':Number(x).toFixed(n),siteById=new Map(D.sites.map(s=>[s.site_id,s]));
const colors=['#fde6aa','#f2ad5b','#db7548','#a73537'];
const scenarioNames={'main6|primary4K':'Main six-month 4 K','main6|sensitivity2K':'Six-month 2 K','main6|sensitivity3K':'Six-month 3 K','sensitivity3|primary4K':'Three-month 4 K'};
const scenarioOrder=['main6|primary4K','main6|sensitivity3K','main6|sensitivity2K','sensitivity3|primary4K'];
const windowName=()=> $('scenario').value.startsWith('sensitivity3')?'June–August':'May–October';
const map=L.map('map',{scrollWheelZoom:false,maxBoundsViscosity:.5});
const city=L.geoJSON(D.municipality,{style:{color:'#506e72',weight:1.4,fillColor:'#f4e5c9',fillOpacity:.45}}).addTo(map);
const bounds=city.getBounds();map.fitBounds(bounds.pad(.08)); 
const osm=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,opacity:.42,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'});
L.control.scale({imperial:false}).addTo(map);map.attributionControl.addAttribution('geoBoundaries 2020 · SISParnas');
let markers=L.layerGroup().addTo(map),polygons=L.layerGroup().addTo(map),selected='SIS-76039',current=[];
const siteSelect=$('site-select');D.sites.forEach(s=>{const o=document.createElement('option');o.value=s.site_id;o.textContent=s.map_id+' · '+s.site_name;siteSelect.append(o)});
siteSelect.value=selected;
function status(r){if(!r.production_eligible)return 'Excluded';if(r.rank_status!=='ranked')return 'Eligible · unranked';return r.equal3_top?'Top priority':'Ranked';}
function scoreColor(r){return r.equal3_score===null?'#fff':colors[Math.min(3,Math.floor(r.equal3_score*4))];}
function drawMarkers(){
 markers.clearLayers();polygons.clearLayers();
 const radius=+$('radius').value;
 D.buffers.features.filter(f=>+f.properties.radius_m===radius).forEach(f=>{
   const id=f.properties.site_id,r=current.find(x=>x.poi_id===id),active=id===selected;
   const g=L.geoJSON(f,{style:{color:active?'#1b6170':(r.production_eligible?'#6f9694':'#8e9b9b'),weight:active?3:1.3,fillColor:scoreColor(r),fillOpacity:active?.25:.13,dashArray:r.production_eligible?'':'3 4'}}).addTo(polygons);
   g.on('click',()=>selectSite(id,true));
 });
 current.forEach(r=>{
   const s=siteById.get(r.poi_id);let cls='marker-ring',inner='',bg=scoreColor(r);
   if(!r.production_eligible){cls+=' is-excluded';inner='×';}
   else if(r.rank_status!=='ranked')cls+=' is-unranked';
   else if(r.equal3_top)cls+=' is-top';
   if(r.poi_id===selected)cls+=' is-selected';
   const icon=L.divIcon({className:'site-marker',html:'<span class="'+cls+'" style="background:'+(!r.production_eligible?'transparent':bg)+'">'+inner+'</span><span class="map-id">'+s.map_id+'</span>',iconSize:[35,24],iconAnchor:[11,12]});
   const m=L.marker([+s.latitude,+s.longitude],{icon,keyboard:true,title:s.site_name,alt:s.site_name}).addTo(markers);
   m.on('click',()=>selectSite(r.poi_id,true));
   m.getElement()?.setAttribute('data-site-id',r.poi_id);
   m.getElement()?.setAttribute('aria-label',s.site_name+' · '+status(r));
 });
}
function selectSite(id,pan=false){selected=id;siteSelect.value=id;renderDetails();drawMarkers();renderTable();if(pan)map.panInside([+siteById.get(id).latitude,+siteById.get(id).longitude],{padding:[30,30]});}
function renderDetails(){
 const year=+$('year').value,radius=+$('radius').value,r=current.find(x=>x.poi_id===selected),s=siteById.get(selected);
 $('scope').textContent=year+' / '+radius+' m';
 $('site-name').textContent=s.site_name;
 // Exact source coordinate strings, never rounded.
 $('coords').textContent='Lat '+s.latitude+' · Lon '+s.longitude;
 $('site-id').textContent='Map '+s.map_id+' · '+s.site_id+' · Reported start '+s.operation_start_year;
 $('site-source').href=s.source_record_ref;
 const sat=new URL('https://www.google.com/maps/@');sat.search=new URLSearchParams({api:'1',map_action:'map',center:s.latitude+','+s.longitude,zoom:'17',basemap:'satellite',layer:'none'}).toString();$('satellite-link').href=sat.href;$('satellite-link').setAttribute('aria-label','Open Google Satellite centred on '+s.site_name+' in a new window');
 const stat=$('site-status');stat.className='status '+(!r.production_eligible?'excluded':r.rank_status!=='ranked'?'unranked':r.equal3_top?'candidate':'');stat.textContent=status(r)+(r.rank_status==='insufficient_cohort'?' (cohort <5)':'');
 $('site-values').replaceChildren();
 const fields=[['Common coverage',fmt(r.coverage_fraction*100,1)+'%'],['Surface temperature',r.lst_c===null?'Not available':fmt(r.lst_c,2)+' °C'],['NDVI',fmt(r.ndvi)],['Built-label share',r.built_label_share===null?'Not available':fmt(r.built_label_share*100,1)+'%'],['Equal-weight score',fmt(r.equal3_score)],['Priority rank',fmt(r.equal3_priority_rank)],['Municipal crossing',D.buffers.features.find(f=>f.properties.site_id===s.site_id&&+f.properties.radius_m===radius).properties.crosses_municipal?'Yes':'No']];
 if(!r.production_eligible)fields.push(['Exclusion reason',r.exclude_reason.replaceAll('_',' ').toLowerCase()]);
 for(const [label,value] of fields){let d=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;d.append(dt,dd);$('site-values').append(d);}
}
function renderTable(){
 const q=$('search').value.toLowerCase(),body=$('site-register');body.replaceChildren();
 D.sites.filter(s=>(s.site_name+' '+s.site_id+' '+s.map_id).toLowerCase().includes(q)).forEach(s=>{
 let r=current.find(x=>x.poi_id===s.site_id),tr=document.createElement('tr');tr.dataset.site=s.site_id;tr.tabIndex=0;tr.classList.toggle('selected',s.site_id===selected);tr.setAttribute('aria-label','Select '+s.site_name);
 [s.map_id,s.site_name,s.latitude,s.longitude,fmt(r.coverage_fraction*100,1)+'%',fmt(r.equal3_score),status(r)].forEach(x=>{let td=document.createElement('td');td.textContent=x;tr.append(td)});
 tr.addEventListener('click',()=>selectSite(s.site_id,true));tr.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectSite(s.site_id,true)}});body.append(tr);
 });
}
function render(){
 const year=+$('year').value,radius=+$('radius').value;
 current=D.observations.filter(x=>x.scenario_id===$('scenario').value&&x.year===year&&x.radius_m===radius);
 const eligible=current.filter(r=>r.production_eligible).length,ranked=current.filter(r=>r.rank_status==='ranked').length,top=current.filter(r=>r.equal3_top).length;
 $('map-title').textContent='Bandung · '+year;$('map-subtitle').textContent=radius+' m · '+windowName()+' · '+(ranked?ranked+' ranked':'No rankable cohort');
 $('summary-metrics').replaceChildren();
 for(const [v,t] of [[eligible,'Eligible'],[ranked,'Ranked'],[ranked?top:'—','Top']]){let d=document.createElement('div'),s=document.createElement('strong');s.textContent=v;d.append(s,document.createTextNode(t));$('summary-metrics').append(d);}
 drawMarkers();renderDetails();renderTable();
}
$('scenario').addEventListener('change',render);$('year').addEventListener('change',render);$('radius').addEventListener('change',render);siteSelect.addEventListener('change',()=>selectSite(siteSelect.value,true));$('search').addEventListener('input',renderTable);
function applyBaseMap(){$('basemap').value==='osm'?osm.addTo(map):map.removeLayer(osm);city.setStyle({fillOpacity:$('basemap').value==='osm'?.08:.45})}
$('basemap').addEventListener('change',applyBaseMap);
$('reset').addEventListener('click',()=>{$('scenario').value='main6|primary4K';$('year').value=2023;$('radius').value=300;$('search').value='';$('basemap').value='osm';applyBaseMap();selected='SIS-76039';siteSelect.value=selected;map.fitBounds(bounds.pad(.08));render();});
function gallery(id,items){const out=$(id);for(const a of items){let art=document.createElement('article');art.className='card';let anchor=document.createElement('a');anchor.className='img';anchor.href=a[0];anchor.target='_blank';anchor.rel='noopener';let image=document.createElement('img');image.src=a[0];image.alt=a[1];image.loading='lazy';anchor.append(image);let c=document.createElement('div');c.className='gallery-copy';let h=document.createElement('h3');h.textContent=a[1];let p=document.createElement('p');p.textContent=a[2];let dl=document.createElement('a');dl.href=a[3]||a[0];dl.textContent=a[3]?(a[3].endsWith('.drawio')?'Download editable Draw.io ↓':'Download map PDF ↓'):'Open original figure ↗';dl.target='_blank';dl.rel='noopener';c.append(h,p,dl);art.append(anchor,c);out.append(art);}}
const mapNames=['JPWK Bandung 01 - Study Area','JPWK Bandung 02 - Full Radius Buffers','JPWK Bandung 03 - Annual Conditional Priorities 300m'];
gallery('maps',mapNames.map((n,i)=>['assets/maps/'+n+'.png',['Study area','Full radius buffers','Conditional annual priorities'][i],['Ten reference locations; OSM Standard through QuickMapServices and USGS Landsat 9 natural-colour context inset (2 Aug 2025).','30 full native polygons at 200, 300 and 500 m; OSM Standard context (42% opacity).','Actual validated main scenario at 300 m; 2022 unrankable; OSM Standard context (24% opacity).'][i],'assets/maps/'+n+'.pdf']));
gallery('charts',[['assets/charts/figure_01_eligibility.png','Eligibility by year and radius','Actual quality-control counts.'],['assets/charts/figure_02_panel_eligibility.png','Site-radius eligibility panel','Complete and missing site-year observations.'],['assets/charts/figure_03_observed_indicators.png','Observed indicator distributions','Values only from eligible observations.']]);
gallery('sensitivity-charts',[['assets/charts/figure_04_scenario_eligibility.png','Validated specification eligibility','Four scenario cohorts; eligibility is not rankability.'],['assets/charts/figure_05_common_support_robustness.png','Common-support robustness','Observed rank correlation and priority agreement only where common support meets the minimum.']]);
gallery('methods-gallery',[['assets/methods/01 Bandung Reproducible Workflow.png','Bandung reproducible workflow','Native Draw.io design and source integration.','assets/methods/01 Bandung Reproducible Workflow.drawio'],['assets/methods/02 Bandung Eligibility and Ranking Gates.png','Eligibility and ranking gates','Native Draw.io primary quality gate, relative screening and persistence decision.','assets/methods/02 Bandung Eligibility and Ranking Gates.drawio']]);
gallery('vos-gallery',[['assets/literature/JPWK Network.png','Network visualisation','Curated literature term co-occurrence.'],['assets/literature/JPWK Density.png','Density visualisation','Relative term density in the corpus.'],['assets/literature/JPWK Overlay.png','Overlay visualisation','Bibliometric term context across publication years.']]);
function refs(){let q=$('ref-search').value.toLowerCase();$('ref-register').replaceChildren();D.refs.filter(r=>Object.values(r).join(' ').toLowerCase().includes(q)).forEach(r=>{let tr=document.createElement('tr');[r.year,r.full_author_array,r.title,r.journal].forEach(x=>{let td=document.createElement('td');td.textContent=x;tr.append(td)});let td=document.createElement('td'),a=document.createElement('a');a.target='_blank';a.rel='noopener';a.href='https://doi.org/'+r.doi;a.textContent=r.doi;td.append(a);tr.append(td);$('ref-register').append(tr)})}
function tableRow(parent,values,tag='td'){let tr=document.createElement('tr');values.forEach(v=>{let c=document.createElement(tag);c.textContent=v;tr.append(c)});parent.append(tr);}
function sensitivityTables(){
 for(const id of scenarioOrder){
 let total=D.scenario_totals.find(r=>r.scenario_id===id),yr=D.scenario_primary.filter(r=>r.scenario_id===id).sort((a,b)=>+a.year-+b.year);
 tableRow($('scenario-summary'),[scenarioNames[id],total.eligible+' / '+total.expected,total.excluded,yr.map(r=>r.eligible_sites).join(' / '),yr.filter(r=>r.rankability==='ranked').map(r=>r.year).join(', ')||'None']);}
 tableRow($('common-head'),['Alternative specification','Year','Common eligible sites','Spearman','Top-set Jaccard','Comparison status'],'th');
 for(const r of D.common){tableRow($('common-rows'),[scenarioNames[r.scenario_b],r.year,r.common_n,r.spearman?Number(r.spearman).toFixed(3):'Unavailable',r.jaccard?Number(r.jaccard).toFixed(3):'Unavailable',r.status==='ranked_common_support'?'Ranked on common support':'Insufficient common support']);}
 tableRow($('persistence-head'),['Specification','Reference site','Rankable years','Top-priority years','Four-year status'],'th');
 for(const id of scenarioOrder){let group=D.persistence.filter(r=>r.scenario_id===id);
 for(const r of group){let site=siteById.get(r.poi_id);tableRow($('persistence-rows'),[scenarioNames[id],site.map_id+' · '+site.site_name,r.ranked_year_count,r.priority_year_count?Number(r.priority_year_count)+' / '+r.ranked_year_count:'Unavailable','Unavailable (incomplete panel)']);}}
}
$('ref-search').addEventListener('input',refs);render();refs();sensitivityTables();applyBaseMap();

// Exact Google Maps consumer Share > Embed a map URL, generated and visually verified 28 Dec 2026 for site 09.
const satelliteEmbed='https://www.google.com/maps/embed?pb=!1m10!1m8!1m3!1d4826.810088724005!2d107.6453692!3d-6.9549914!3m2!1i1024!2i768!4f13.1!5e1!3m2!1sen!2sid!4v1798434952130!5m2!1sen!2sid';
$('load-satellite').addEventListener('click',()=>{const box=$('satellite-frame'),b=$('load-satellite');if(!box.hidden){box.hidden=true;box.replaceChildren();b.textContent='Load satellite preview';b.setAttribute('aria-expanded','false');return;} const frame=document.createElement('iframe');frame.src=satelliteEmbed;frame.title='Official Google Maps satellite context around Margacinta Park (site 09)';frame.width='600';frame.height='450';frame.style.border='0';frame.allowFullscreen=true;frame.loading='lazy';frame.referrerPolicy='strict-origin-when-cross-origin';box.replaceChildren(frame);box.hidden=false;b.textContent='Hide satellite preview';b.setAttribute('aria-expanded','true');});

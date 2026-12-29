import { SITE, escapeHtml, getResultGroups, getResultSummary, htmlPage, resultSchema } from "../_lib/seo.js";
export async function onRequest({params, env}) {
  try {
    const groups=await getResultGroups(env), group=groups.find(x=>x.slug===params.slug);
    if(!group) return new Response("Ukurasa wa matokeo haukupatikana.",{status:404,headers:{"content-type":"text/plain; charset=utf-8"}});
    const summary=await getResultSummary(group, env);
    const description=group.kind==="necta"
      ?"Muhtasari wa matokeo ya "+(group.examType==="FTNA"?"Kidato cha Pili (FTNA)":"Kidato cha Nne (CSEE)")+" ya Mwisho wa Shamba Secondary School kwa mwaka "+group.year+"."
      :"Muhtasari wa matokeo ya "+group.examType+" ya "+group.form+" katika Mwisho wa Shamba Secondary School kwa mwaka "+group.year+".";
    const canonical=SITE+"/matokeo/"+group.slug, heading=escapeHtml(group.title);
    const divisions=summary.divisions.length?'<ul>'+summary.divisions.map(x=>'<li>'+escapeHtml(x[0])+': '+x[1]+'</li>').join("")+'</ul>':'<p>Muhtasari haujawekwa bado. Tembelea mfumo rasmi wa matokeo.</p>';
    const body='<article><p><a href="/matokeo">← Rudi kwenye mfumo wa matokeo</a></p><h1>'+heading+'</h1><p>'+escapeHtml(description)+'</p><div class="stats"><div class="stat"><strong>Jumla ya matokeo</strong><br>'+summary.total+'</div><div class="stat"><strong>Kituo</strong><br>Mwisho wa Shamba (S3375)</div></div><h2>Muhtasari wa madaraja</h2>'+divisions+'<p>Ukurasa huu unaonyesha takwimu za jumla pekee. Majina, namba za watahiniwa na alama za mwanafunzi mmoja mmoja hazichapishwi hapa.</p><p><a href="/matokeo">Fungua mfumo rasmi wa kutafuta matokeo</a></p></article>';
    return htmlPage({title:group.title+" | Mwisho wa Shamba Secondary School",description,canonical,body,schema:resultSchema(group.title,canonical,description)});
  } catch { return new Response("Muhtasari wa matokeo haupatikani kwa sasa.",{status:503,headers:{"content-type":"text/plain; charset=utf-8","cache-control":"no-store"}}); }
}

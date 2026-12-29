import { SITE, escapeHtml, getTeacher, htmlPage } from "../_lib/seo.js";
export async function onRequest({params, env}) {
  try {
    const t=await getTeacher(params.id, env);
    const canonical=SITE+"/walimu/"+encodeURIComponent(params.id);
    if(!t) return htmlPage({title:"Mwalimu Hakupatikana | Mwisho wa Shamba Secondary School",description:"Wasifu wa mwalimu haukupatikana.",canonical,body:'<h1>Mwalimu hakupatikana</h1><p>Wasifu huu haupo au umeondolewa.</p><p><a href="/walimu">Angalia orodha ya walimu</a></p>',status:404,robots:"noindex,nofollow"});
    const name=t.full_name||"Mwalimu", role=[t.role,t.subject].filter(Boolean).join(" | ");
    const title=name+(role?" – "+role:"")+" | Walimu wa Mwisho wa Shamba";
    const bio=t.bio||"Maelezo ya mwalimu huyu yataongezwa hivi karibuni.";
    const description=(t.bio||("Wasifu wa "+name+", mwalimu wa Mwisho wa Shamba Secondary School, Mombo, Korogwe, Tanga.")).replace(/\s+/g," ").trim().slice(0,155);
    const image=t.image_url?'<img src="'+escapeHtml(t.image_url)+'" alt="'+escapeHtml(name)+'">':"";
    const body='<article><p><a href="/walimu">← Rudi kwa walimu wote</a></p><h1>'+escapeHtml(name)+'</h1><p><strong>'+escapeHtml(role||"Mwalimu")+'</strong></p>'+image+'<h2>Wasifu wa '+escapeHtml(name)+'</h2><p>'+escapeHtml(bio)+'</p><p>Mwisho wa Shamba Secondary School, Mombo, Wilaya ya Korogwe, Mkoa wa Tanga, Tanzania.</p><p><a href="/walimu">Orodha ya walimu wa shule</a></p></article>';
    return htmlPage({title,description,canonical,body,schema:{"@context":"https://schema.org","@type":"Person",name,jobTitle:t.role||"Mwalimu",description,url:canonical,worksFor:{"@type":"EducationalOrganization",name:"Mwisho wa Shamba Secondary School",url:SITE},...(t.image_url?{image:t.image_url}:{})}});
  } catch { return new Response("Wasifu haupatikani kwa sasa.",{status:503,headers:{"content-type":"text/plain; charset=utf-8","cache-control":"no-store"}}); }
}

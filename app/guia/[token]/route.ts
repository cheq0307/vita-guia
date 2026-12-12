import { products } from '../../portal-content';
import { productHref } from '../../product-catalog';
import { cookies } from 'next/headers';
import { openAccessLink, peekAccessLink } from '../../../db/access-links';
import { GUIDE_COOKIE, GUIDE_VISIT_SECONDS, createGuideVisit, hasGuideVisit } from '../../guide-visit';
import { catalogSearch, isPortalSection, portalHref } from '../../portal-navigation';
import {videoHref,videoFilter} from '../../videos/policy';
import { guideMessages } from '../../GuideUnavailable';
import { findActiveAdvisorById } from '../../../db/advisors';
import { escapeHtml, renewalContact, renewalText } from '../../renewal-contact';
export const dynamic='force-dynamic';

export async function GET(request:Request,{params}:{params:Promise<{token:string}>}) {
  const {token}=await params;
  const basePath='/guia/'+encodeURIComponent(token);
  const requested=new URL(request.url).searchParams;
  const desired=requested.get('seccion')??'inicio';
  const state=catalogSearch({q:requested.get('q'),pagina:requested.get('pagina')});
  const section=isPortalSection(desired)?desired:'inicio';
  const secret=process.env.ADMIN_SESSION_SECRET;
  if(!secret)throw new Error('El acceso temporal no está configurado.');
  const cookieStore=await cookies();
  const current=await peekAccessLink(token);
  const existingVisit=current&&!current.revoked&&Date.parse(current.expiresAt)>Date.now()&&hasGuideVisit(cookieStore.get(GUIDE_COOKIE)?.value,token,secret);
  const access=existingVisit?{status:'active' as const,link:current}:await openAccessLink(token);
  if(access.status!=='active') {
    const [title,detail]=guideMessages[access.status];
    const advisorId=access.link?.advisorId;
    const contact=renewalContact(access.status,advisorId==null?null:await findActiveAdvisorById(advisorId));
    const body=contact?`<p>${escapeHtml(renewalText(contact))}</p><p><a href="${escapeHtml(contact.href)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:8px;padding:12px 22px;border-radius:6px;background:#1c6b52;color:#fff;font-weight:bold;text-decoration:none">Pedir un enlace nuevo por WhatsApp</a></p>`:`<p>${detail}</p>`;
    return new Response(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title} | Vita Guía</title><body style="margin:0;background:#f7f8f4;color:#18211d;font:18px/1.6 Arial,sans-serif"><main style="max-width:560px;margin:18vh auto;padding:24px;text-align:center"><p style="color:#1c6b52;font-weight:bold">Vita Guía</p><h1>${title}</h1>${body}</main></body></html>`,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
  }
  if(!existingVisit)cookieStore.set(GUIDE_COOKIE,createGuideVisit(token,access.link.expiresAt,secret),{httpOnly:true,sameSite:'lax',secure:process.env.COOKIE_SECURE==='true',path:basePath,maxAge:Math.max(1,Math.min(GUIDE_VISIT_SECONDS,Math.floor((Date.parse(access.link.expiresAt)-Date.now())/1000)))});
  const product=products.find(p=>p.id===requested.get('producto'));
  const target=section==='productos'&&product?productHref(basePath,product.id,state.query,state.page):section==='chat'?portalHref(basePath,'chat')+(product?'?producto='+encodeURIComponent(product.id):''):section==='videos'?videoHref(basePath,state.query,state.page,videoFilter(requested.get('tipo'))):portalHref(basePath,section,state.query,state.page);
  return new Response(null,{status:303,headers:{Location:target,'Cache-Control':'no-store'}});
}

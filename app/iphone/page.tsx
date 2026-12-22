import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import PageLoading from "@/app/components/PageLoading";
import { getSiteContent } from "@/lib/site-content";
import { getProjects } from "@/lib/project-data";
import IPhoneStory from "./IPhoneStory";
import "./v2.css";

export const dynamic = "force-dynamic";

// Experimental version: kept out of search results and out of the sitemap.
export const metadata: Metadata = {
  title: "iPhone mode",
  description: "An experimental, scroll-driven version of Komron Nazarov's portfolio that lives inside an iPhone.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/" },
};

// Runs before React hydrates so the first scroll already moves the camera; IPhoneStory takes over on mount.
// Keep the numbers in step with measure() and update() in IPhoneStory.tsx.
const bootScript = `(function(){var Q="(scripting: enabled) and (min-width: 700px) and (min-height: 520px) and (prefers-reduced-motion: no-preference)";
var st=document.querySelector(".v2-story"),sg=document.querySelector(".v2-stage"),d=document.querySelector(".v2-device");
if(!st||!sg||!d||!matchMedia(Q).matches)return;
function f(){var vh=innerHeight,vw=innerWidth,pw=d.offsetWidth,ph=d.offsetHeight;if(!pw)return;
var tb=document.querySelector(".v2-topbar-tools"),r=tb&&tb.getBoundingClientRect(),top=vh*.03;
function hs(t){return Math.max(1.35,Math.min(vw*.9/pw,(vh-t-Math.max(130,vh*.16))/(ph*.415)))}
var s0=hs(top);if(r&&r.width&&vw/2+pw*s0/2>r.left-12){top=Math.max(top,r.bottom+10);s0=hs(top);}
var y=scrollY-(st.getBoundingClientRect().top+scrollY),z=Math.min(1,Math.max(0,y/(vh*1.5)));
var e=z<.5?4*z*z*z:1-Math.pow(-2*z+2,3)/2;
sg.style.setProperty("--s",Math.pow(s0,1-e).toFixed(4));
sg.style.setProperty("--ty",((top-d.offsetTop)*(1-e)).toFixed(1)+"px");
sg.style.setProperty("--tx",((vw/2-(d.offsetLeft+pw/2))*(1-e)).toFixed(1)+"px");
sg.style.setProperty("--zoom",e.toFixed(4));
sg.style.setProperty("--sides",Math.min(1,Math.max(0,(z-.5)/.4)).toFixed(3));}
window.__v2Boot=function(){requestAnimationFrame(f)};addEventListener("scroll",window.__v2Boot,{passive:true});f();})();`;

async function StoryContent({ tv }: { tv: boolean }) {
  const [projects, content, headerList] = await Promise.all([getProjects(), getSiteContent(), headers()]);
  const nonce = headerList.get("x-nonce") ?? undefined;
  return (
    <>
      <IPhoneStory projects={projects.filter(({ featured }) => featured)} content={content} tv={tv} />
      <script nonce={nonce} dangerouslySetInnerHTML={{ __html: bootScript }} />
    </>
  );
}

export default async function V2Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return (
    <Suspense fallback={<PageLoading />}>
      <StoryContent tv={params.tv === "1"} />
    </Suspense>
  );
}

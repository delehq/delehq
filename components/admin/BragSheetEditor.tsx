"use client";

import { useActionState, useState, type ReactNode } from "react";
import Link from "next/link";
import { BRAG_DOMAINS, createBragTopic, type BragMetric, type BragProject, type BragSection, type BragTopic } from "@/lib/brag-sheet";
import { AdminSubmitButton } from "./AdminSubmitButton";

type State = { error?: string };
type Action = (state: State, data: FormData) => Promise<State>;
const input = "w-full min-w-0 rounded-lg border border-white/14 bg-[#12141a] px-3 py-2.5 text-[14px] text-white placeholder:text-white/35 outline-none focus:border-[#d6dce6]";
const button = "w-fit rounded-lg border border-white/15 px-3 py-2 text-[13px] font-medium text-white/80 hover:bg-white/[0.07] focus-visible:outline-2";
const remove = "text-[13px] text-[#fda4af] hover:underline";
const block = "rounded-xl border border-white/10 bg-[#15171c] p-4 tablet:p-5";
const date = () => new Date().toISOString().slice(0,10);
const emptyMetric = (): BragMetric => ({value:"", label:"", context:""});
const cleanLines = (values: string[]) => values.map(value => value.trim()).filter(Boolean);
const setAt = <T,>(items: T[], index: number, value: T): T[] => items.map((item, i) => i === index ? value : item);
const swap = <T,>(items: T[], i: number, j: number): T[] => {
  if (j < 0 || j >= items.length) return items;
  const next = [...items]; [next[i], next[j]] = [next[j], next[i]]; return next;
};

function Field({label, value, onChange, multiline=false, readOnly=false, type="text", required=false}: {
  label: string; value: string | number; onChange: (value: string) => void; multiline?: boolean; readOnly?: boolean; type?: string; required?: boolean;
}) {
  return <label className="flex min-w-0 flex-col gap-1.5 text-[13px] text-white/75">
    <span>{label}</span>
    {multiline ? <textarea rows={4} value={value} onChange={e=>onChange(e.target.value)} className={input} readOnly={readOnly} required={required} />
      : <input type={type} value={value} onChange={e=>onChange(e.target.value)} className={input} readOnly={readOnly} required={required} />}
  </label>;
}
function ListField({label, values, set}: {label: string; values: string[]; set: (v:string[])=>void}) {
  return <Field label={label+" (one per line)"} multiline value={values.join("\n")} onChange={v=>set(v.split("\n"))} />;
}
function SectionBox({title, children}: {title: string; children: ReactNode}) {
  return <section className={block}><h2 className="mb-4 text-[16px] font-semibold">{title}</h2><div className="flex flex-col gap-4">{children}</div></section>;
}
function MoveButtons({i, length, onMove, onRemove, label}: {i:number; length:number; onMove:(j:number)=>void; onRemove:()=>void; label:string}) {
  return <div className="flex flex-wrap items-center gap-2">
    <button type="button" disabled={i===0} className={button+" disabled:opacity-30"} aria-label={"Move "+label+" up"} onClick={()=>onMove(i-1)}>↑</button>
    <button type="button" disabled={i===length-1} className={button+" disabled:opacity-30"} aria-label={"Move "+label+" down"} onClick={()=>onMove(i+1)}>↓</button>
    <button type="button" className={remove} onClick={()=>{if(window.confirm("Remove "+label+"? This is applied only when you save."))onRemove();}}>Remove {label}</button>
  </div>;
}
function MetricsEditor({metrics,onChange,max=20}: {metrics: BragMetric[]; onChange:(m:BragMetric[])=>void;max?:number}) {
  return <div className="flex flex-col gap-3">
    {metrics.map((m,i)=><div key={i} className="rounded-lg border border-white/10 p-3">
      <div className="grid gap-3 tablet:grid-cols-2">
        <Field label="Value" value={m.value} onChange={v=>onChange(setAt(metrics,i,{...m,value:v}))}/>
        <Field label="Label" value={m.label} onChange={v=>onChange(setAt(metrics,i,{...m,label:v}))}/>
        <div className="tablet:col-span-2"><Field label="Context" value={m.context} onChange={v=>onChange(setAt(metrics,i,{...m,context:v}))}/></div></div>
      <div className="mt-3"><MoveButtons i={i} length={metrics.length} label="metric" onMove={j=>onChange(swap(metrics,i,j))} onRemove={()=>onChange(metrics.filter((_,x)=>x!==i))}/></div>
    </div>)}
    {metrics.length<max&&<button type="button" className={button} onClick={()=>onChange([...metrics,emptyMetric()])}>+ Add metric</button>}
  </div>;
}

function SectionEditor({section,onChange}: {section:BragSection;onChange:(s:BragSection)=>void}) {
  const patch = (v: Partial<BragSection>)=>onChange({...section,...v});
  return <div className="flex flex-col gap-3">
    <div className="grid gap-3 tablet:grid-cols-2">
      <Field label="Section ID" value={section.id} onChange={v=>patch({id:v})}/>
      <Field label="Section index" value={section.index} onChange={v=>patch({index:v})}/>
    </div>
    <Field label="Heading" value={section.title} onChange={v=>patch({title:v})}/>
    {section.paragraphs.map((paragraph,i)=><div key={i} className="flex flex-col gap-1">
      <Field label={"Paragraph "+(i+1)} value={paragraph} multiline onChange={v=>patch({paragraphs:setAt(section.paragraphs,i,v)})}/>
      <button type="button" className={remove+" self-start"} onClick={()=>{if(window.confirm("Remove paragraph?"))patch({paragraphs:section.paragraphs.filter((_,x)=>x!==i)});}}>Remove paragraph</button>
    </div>)}
    <button type="button" className={button} onClick={()=>patch({paragraphs:[...section.paragraphs,""]})}>+ Add paragraph</button>
    <ListField label="Flow steps" values={section.flowSteps??[]} set={v=>patch({flowSteps:v})}/>
    <Field label="Inline list title (optional)" value={section.inlineList?.title??""} onChange={v=>patch({inlineList:{title:v,items:section.inlineList?.items??[]}})}/>
    <ListField label="Inline list items" values={section.inlineList?.items??[]} set={v=>patch({inlineList:{title:section.inlineList?.title??"",items:v}})}/>
    <Field label="Engineering panel label (optional)" value={section.panel?.label??""} onChange={v=>patch({panel:{label:v,items:section.panel?.items??[]}})}/>
    <ListField label="Panel items" values={section.panel?.items??[]} set={v=>patch({panel:{label:section.panel?.label??"",items:v}})}/>
  </div>;
}
function TopicEditor({topic,onChange,locked}: {topic:BragTopic;onChange:(t:BragTopic)=>void;locked:boolean}) {
  const patch = (v: Partial<BragTopic>)=>onChange({...topic,...v});
  return <div className="flex flex-col gap-4">
    <div className="grid gap-3 tablet:grid-cols-2">
      <Field label="Topic slug (public URL)" value={topic.slug} onChange={v=>patch({slug:v})} readOnly={locked}/>
      <Field label="Display index" value={topic.index} onChange={v=>patch({index:v})}/>
      <Field label="Read time (minutes)" type="number" value={topic.readTimeMinutes} onChange={v=>patch({readTimeMinutes:Number(v)})}/>
    </div>
    <Field label="Title" value={topic.title} onChange={v=>patch({title:v})}/>
    <Field label="Short summary" multiline value={topic.shortSummary} onChange={v=>patch({shortSummary:v})}/>
    <Field label="SEO description" multiline value={topic.seoDescription} onChange={v=>patch({seoDescription:v})}/>
    <ListField label="Tags" values={topic.tags} set={v=>patch({tags:v})}/>
    <ListField label="Technology stack" values={topic.stack} set={v=>patch({stack:v})}/>
    <h3 className="text-[14px] font-semibold">Metrics</h3>
    <MetricsEditor metrics={topic.metrics} onChange={v=>patch({metrics:v})}/>
    <h3 className="text-[14px] font-semibold">Architecture sections</h3>
    {topic.sections.map((section,i)=><details key={i} className="rounded-lg border border-white/12 p-3">
      <summary className="cursor-pointer font-medium text-white/90">{section.index} · {section.title||"New section"}</summary>
      <div className="mt-4 flex flex-col gap-4">
        <MoveButtons i={i} length={topic.sections.length} label="section" onMove={j=>patch({sections:swap(topic.sections,i,j)})} onRemove={()=>patch({sections:topic.sections.filter((_,x)=>x!==i)})}/>
        <SectionEditor section={section} onChange={v=>patch({sections:setAt(topic.sections,i,v)})}/>
      </div>
    </details>)}
    <button type="button" className={button} onClick={()=>patch({sections:[...topic.sections,{id:"",index:String(topic.sections.length+1).padStart(2,"0"),title:"",paragraphs:[""]}]})}>+ Add section</button>
  </div>;
}

function normalizeProject(project:BragProject):BragProject {
  const {liveUrl,repoUrl,caseStudySlug,...rest}=project;
  return {...rest, ...(liveUrl?.trim()?{liveUrl:liveUrl.trim()}:{}), ...(repoUrl?.trim()?{repoUrl:repoUrl.trim()}:{}), ...(caseStudySlug?.trim()?{caseStudySlug:caseStudySlug.trim()}:{}),
    highlights:cleanLines(project.highlights), topics:project.topics.map(topic=>({...topic,tags:cleanLines(topic.tags),stack:cleanLines(topic.stack),
      sections:topic.sections.map(({flowSteps,panel,inlineList,...section})=>({...section,paragraphs:cleanLines(section.paragraphs),
        ...(flowSteps?.some(v=>v.trim())?{flowSteps:cleanLines(flowSteps)}:{}),
        ...(panel&&(panel.label.trim()||panel.items.some(v=>v.trim()))?{panel:{label:panel.label,items:cleanLines(panel.items)}}:{}),
        ...(inlineList&&(inlineList.title.trim()||inlineList.items.some(v=>v.trim()))?{inlineList:{title:inlineList.title,items:cleanLines(inlineList.items)}}:{})
      }))
    }))};
}
export function BragSheetEditor({initial,sortOrder,published,action,isNew=false}: {initial:BragProject;sortOrder:number;published:boolean;action:Action;isNew?:boolean}) {
  const [project,setProject]=useState(initial);
  const [state,formAction]=useActionState(action,{});
  const patch=(v:Partial<BragProject>)=>setProject(p=>({...p,...v}));
  const initialSlugs=new Set(initial.topics.map(t=>t.slug));
  return <form action={formAction} className="mx-auto flex max-w-[1050px] flex-col gap-5">
    <div><Link href="/admin/brag-sheet" className="text-[13px] text-white/60 hover:underline">← Brag Sheet</Link><h1 className="mt-2 text-[24px] font-semibold">{isNew?"New brag project":project.name}</h1><p className="mt-1 text-[13px] text-white/55">Edit the public copy and architecture specs. Save as draft or publish directly.</p></div>
    <input type="hidden" name="content" value={JSON.stringify(normalizeProject(project))}/>
    <SectionBox title="Project details">
      <div className="grid gap-4 tablet:grid-cols-2">
        <Field label="Project name" required value={project.name} onChange={v=>patch({name:v})}/>
        <Field label="Project slug (public URL)" required readOnly={!isNew} value={project.slug} onChange={v=>patch({slug:v})}/>
        <Field label="Subtitle" value={project.subtitle} onChange={v=>patch({subtitle:v})}/>
        <label className="flex flex-col gap-1.5 text-[13px] text-white/75">Domain<select className={input} value={project.domain} onChange={e=>patch({domain:e.target.value as BragProject["domain"]})}>{BRAG_DOMAINS.map(v=><option key={v}>{v}</option>)}</select></label>
        <Field label="Role" value={project.role} onChange={v=>patch({role:v})}/>
        <Field label="Timeline" value={project.timeline} onChange={v=>patch({timeline:v})}/>
        <Field label="Year" type="number" value={project.year} onChange={v=>patch({year:Number(v)})}/>
        <Field label="Display index" value={project.index} onChange={v=>patch({index:v})}/>
        <Field label="Live site URL" value={project.liveUrl??""} onChange={v=>patch({liveUrl:v})}/>
        <Field label="Repository URL" value={project.repoUrl??""} onChange={v=>patch({repoUrl:v})}/>
        <Field label="Associated case-study slug" value={project.caseStudySlug??""} onChange={v=>patch({caseStudySlug:v})}/>
        <label className="flex flex-col gap-1.5 text-[13px] text-white/75">Sort order<input className={input} name="sort_order" type="number" min={0} defaultValue={sortOrder} required/></label>
      </div>
      <Field label="Description" multiline value={project.description} onChange={v=>patch({description:v})}/>
      <Field label="SEO description" multiline value={project.seoDescription} onChange={v=>patch({seoDescription:v})}/>
      <ListField label="Highlights" values={project.highlights} set={v=>patch({highlights:v})}/>
    </SectionBox>
    <SectionBox title={"Architecture topics ("+project.topics.length+")"}>
      {project.topics.map((topic,i)=><details key={i} className="rounded-xl border border-white/12 p-4">
        <summary className="cursor-pointer font-semibold text-white">{topic.index} · {topic.title||"New topic"}</summary>
        <div className="mt-4 flex flex-col gap-4">
          <MoveButtons i={i} length={project.topics.length} label="topic" onMove={j=>patch({topics:swap(project.topics,i,j)})} onRemove={()=>patch({topics:project.topics.filter((_,x)=>x!==i)})}/>
          <TopicEditor topic={topic} locked={initialSlugs.has(topic.slug)&&!!topic.slug} onChange={v=>patch({topics:setAt(project.topics,i,v)})}/>
        </div>
      </details>)}
      <button type="button" className={button} onClick={()=>patch({topics:[...project.topics,{...createBragTopic(project.topics.length+1),updatedAt:date()}]})}>+ Add architecture topic</button>
    </SectionBox>
    <div className={block+" flex flex-col gap-3"}>
      <label className="flex items-center gap-3 text-[14px]"><input type="checkbox" name="is_published" defaultChecked={published} className="size-4 accent-[#d6dce6]"/> Publish to public site</label>
      <p className="text-[12px] text-white/55">Unchecking hides the project and all its topics without deleting content. Existing public project and topic slugs are kept stable.</p>
      {state.error&&<p role="alert" className="rounded-lg border border-[#fda4af]/40 p-3 text-sm text-[#fda4af]">{state.error}</p>}
      <AdminSubmitButton>Save brag sheet</AdminSubmitButton>
    </div>
  </form>;
}
export function BragSummaryEditor({initial,action}:{initial:BragMetric[];action:Action}) {
  const [metrics,setMetrics]=useState(initial);const [state,formAction]=useActionState(action,{});
  return <form action={formAction} className="mx-auto flex max-w-[800px] flex-col gap-5">
    <div><Link href="/admin/brag-sheet" className="text-[13px] text-white/60 hover:underline">← Brag Sheet</Link><h1 className="mt-2 text-[24px] font-semibold">Summary metrics</h1><p className="mt-1 text-sm text-white/60">Edit the verified headline metrics on the brag-sheet landing page. Keep up to four metrics.</p></div>
    <input type="hidden" name="metrics" value={JSON.stringify(metrics)}/>
    <SectionBox title="Headline metrics"><MetricsEditor metrics={metrics} max={4} onChange={setMetrics}/></SectionBox>
    {state.error&&<p role="alert" className="text-sm text-[#fda4af]">{state.error}</p>}
    <AdminSubmitButton>Save metrics</AdminSubmitButton>
  </form>;
}

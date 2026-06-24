import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { User, MessageSquare, Layers, Target, Briefcase, Award, BarChart3, Settings, Edit3, Search, Bookmark, BookmarkCheck, CheckCircle2, ArrowLeft, ArrowRight, Copy, Lightbulb, Trophy } from "lucide-react";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";

export const Route = createFileRoute("/interview-prep")({
  head: () => ({ meta: [
    { title: "Interview Prep — ShortlistAI" },
    { name: "description", content: "Role-specific interview questions, expert model answers, and AI-driven mock practice — tailored to the role you're applying for." },
    { property: "og:title", content: "Interview Prep — ShortlistAI" },
    { property: "og:description", content: "Practice smart. Answer with confidence. Get hired." },
  ]}),
  component: InterviewPrepPage,
});

type Q = { id: number; q: string; cat: string; answer?: string; key?: string[]; tips?: string[] };
const QUESTIONS: Q[] = [
  { id: 1, q: "Explain the virtual DOM in React. How does it improve performance?", cat: "Technical",
    answer: "The Virtual DOM (VDOM) is a lightweight JavaScript representation of the actual DOM. When a component's state or props change, React doesn't update the real DOM immediately. Instead, it creates a new virtual DOM tree and compares it with the previous one using a process called reconciliation (diffing algorithm). React then identifies the minimum number of changes needed and updates only those parts in the real DOM.",
    key: ["VDOM is a JS object, not the real DOM.","React uses diffing algorithm to compare changes.","Only minimal updates are applied to real DOM.","Leads to better performance and user experience."],
    tips: ["Explain with example if possible.","Mention reconciliation and diffing.","Highlight performance benefits."] },
  { id: 2, q: "What are React hooks? Name some commonly used hooks.", cat: "Technical",
    answer: "Hooks are functions that let function components use React features like state and lifecycle. The most common are useState (local state), useEffect (side effects), useMemo / useCallback (memoization), useRef (mutable refs), useContext (read context), and useReducer (complex state).",
    key: ["Hooks are function-component only.","Always called at the top level.","Replaces most class-component patterns."],
    tips: ["Name 4-5 hooks with one-line use cases.","Mention custom hooks for reuse."] },
  { id: 3, q: "How do you handle state management in a large React application?", cat: "Technical",
    answer: "Start small: colocate state with the component that uses it. Lift state up only when shared. For server data use TanStack Query or RTK Query. For complex client state use Zustand, Jotai, or Redux Toolkit. Avoid prop-drilling with Context for cross-cutting concerns like auth or theme.",
    key: ["Server state ≠ client state.","Pick the lightest tool that fits.","Avoid premature global state."] },
  { id: 4, q: "Tell me about a challenging project you worked on.", cat: "Behavioral",
    answer: "Use STAR: Situation, Task, Action, Result. Pick a project with real ambiguity or pressure. Describe what was at stake, the specific actions you owned, and quantify the result (revenue, latency, users, time saved).",
    key: ["Use the STAR framework.","Quantify the outcome.","Own your specific contribution."],
    tips: ["Practice 2-3 stories in advance.","Keep it under 2 minutes."] },
  { id: 5, q: "How do you handle tight deadlines and pressure?", cat: "Behavioral",
    answer: "Break the work into small, prioritized chunks. Communicate trade-offs early — what can be cut, what must ship. Protect focus time, push back on scope, and over-communicate progress so stakeholders aren't surprised.",
    key: ["Prioritize ruthlessly.","Communicate trade-offs early.","Protect deep-work time."] },
  { id: 6, q: "Why do you want to work at our company?", cat: "HR",
    answer: "Tie three things together: (1) something specific about the product or mission, (2) something about the team or engineering culture you've researched, and (3) how the role advances your own growth trajectory.",
    key: ["Be specific — name a product, blog post, or value.","Show two-way fit.","Avoid generic praise."] },
  { id: 7, q: "Where do you see yourself in the next 5 years?", cat: "HR",
    answer: "Frame growth in terms of impact, not titles. Talk about the kinds of problems you want to solve, the depth or breadth you want to develop, and how this role is a natural step in that arc.",
    key: ["Focus on impact, not titles.","Tie back to the current role."] },
  { id: 8, q: "Design a system for a real-time chat application.", cat: "System Design",
    answer: "Clarify scope first (1-1 vs group, scale, history). Use WebSockets via a gateway service. Store messages in a write-optimized DB (Cassandra / DynamoDB) and a search index for retrieval. Use Redis pub/sub for fan-out across gateway nodes. Push notifications via FCM/APNs for offline users.",
    key: ["Clarify requirements before drawing boxes.","Separate gateway / storage / fan-out.","Address offline + scale explicitly."] },
];


const CATS = [
  { name: "All Questions", count: 20 },
  { name: "Technical", count: 8 },
  { name: "Behavioral", count: 5 },
  { name: "HR", count: 3 },
  { name: "Scenario Based", count: 2 },
  { name: "System Design", count: 2 },
];

const catIcons: Record<string, any> = { "All Questions": Layers, Technical: Target, Behavioral: User, HR: User, "Scenario Based": MessageSquare, "System Design": Layers };

function InterviewPrepPage() {
  const [activeCat, setActiveCat] = useState("All Questions");
  const [active, setActive] = useState(0);
  const [search, setSearch] = useState("");
  const [bookmarks, setBookmarks] = useState<number[]>([]);

  useEffect(() => {
    try { const s = localStorage.getItem("shortlistai_bookmarks"); if (s) setBookmarks(JSON.parse(s)); } catch { /* ignore */ }
  }, []);

  const filtered = useMemo(() => {
    return QUESTIONS.filter(q => (activeCat === "All Questions" || q.cat === activeCat) && (!search || q.q.toLowerCase().includes(search.toLowerCase())));
  }, [activeCat, search]);
  const current = filtered[active] ?? QUESTIONS[0];
  const isBookmarked = bookmarks.includes(current.id);

  const toggleBookmark = () => {
    const next = isBookmarked ? bookmarks.filter(b => b !== current.id) : [...bookmarks, current.id];
    setBookmarks(next);
    try { localStorage.setItem("shortlistai_bookmarks", JSON.stringify(next)); } catch { /* ignore */ }
    toast.success(isBookmarked ? "Bookmark removed" : "Bookmarked");
  };
  const copyAnswer = async () => {
    if (!current.answer) { toast.error("No answer yet"); return; }
    try { await navigator.clipboard.writeText(current.answer); toast.success("Answer copied"); }
    catch { toast.error("Copy failed"); }
  };


  return (
    <div className="min-h-screen bg-background">
      <SiteNavbar />
      <main className="container-page py-10 sm:py-14">
        {/* Hero */}
        <section className="rounded-3xl bg-gradient-to-b from-primary/5 to-white border border-border p-6 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Interview Preparation</h1>
              <p className="mt-2 text-foreground/80">Practice smart. Answer with confidence. Get hired.</p>
              <p className="mt-1 text-sm text-muted-foreground">AI-generated interview questions and model answers customized for your job role.</p>
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { i: User, t: "Role Specific", d: "Tailored to your job and experience" },
                  { i: Award, t: "Expert Answers", d: "Well-structured model answers" },
                  { i: Layers, t: "Multiple Types", d: "Technical, Behavioral, HR & more" },
                  { i: Target, t: "Practice Better", d: "Be prepared. Be confident." },
                ].map(b => (
                  <div key={b.t}>
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><b.i className="size-5" /></div>
                    <div className="mt-2 text-sm font-bold">{b.t}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">{b.d}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between"><div className="text-sm font-bold">Your Interview Details</div><button className="inline-flex items-center gap-1 text-xs font-semibold text-primary"><Edit3 className="size-3.5" /> Edit</button></div>
              <div className="mt-4 space-y-3 text-sm">
                {[
                  { i: Briefcase, l: "Job Role", v: "Frontend Developer" },
                  { i: BarChart3, l: "Experience Level", v: "Mid-level (2-5 years)" },
                  { i: Settings, l: "Key Skills", v: "React, JavaScript, TypeScript, Next.js, Tailwind CSS" },
                  { i: Layers, l: "Mode", v: "Comprehensive (All Question Types)" },
                ].map(it => (
                  <div key={it.l} className="flex items-start gap-3">
                    <it.i className="size-4 mt-0.5 text-muted-foreground shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[11px] text-muted-foreground">{it.l}</div>
                      <div className="font-medium">{it.v}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Category tabs */}
        <section className="mt-6 overflow-x-auto -mx-4 px-4">
          <div className="flex gap-3 min-w-max pb-1">
            {CATS.map(c => {
              const I = catIcons[c.name];
              const active = activeCat === c.name;
              return (
                <button key={c.name} onClick={() => { setActiveCat(c.name); setActive(0); }} className={`min-w-[170px] rounded-xl border p-3 text-left transition ${active ? "border-primary bg-primary/5 ring-2 ring-primary/15" : "border-border bg-white"}`}>
                  <div className="flex items-center gap-2">
                    <div className={`grid h-8 w-8 place-items-center rounded-lg ${active ? "bg-primary/10 text-primary" : "bg-secondary/50 text-foreground/70"}`}><I className="size-4" /></div>
                    <div>
                      <div className="text-sm font-bold">{c.name}</div>
                      <div className="text-xs text-muted-foreground">{c.count}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Questions + Answer */}
        <section className="mt-6 grid gap-5 lg:grid-cols-[340px_1fr]">
          <aside className="rounded-2xl border border-border bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between"><div className="text-sm font-bold">Questions List ({filtered.length})</div></div>
            <div className="relative mt-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input value={search} onChange={e=>{setSearch(e.target.value); setActive(0);}} placeholder="Search questions..." className="w-full pl-9 h-10 rounded-lg border border-border bg-secondary/30 text-sm outline-none focus:bg-white" />
            </div>
            <div className="mt-3 space-y-2 max-h-[520px] overflow-y-auto pr-1">
              {filtered.map((q, i) => (
                <button key={q.id} onClick={()=>setActive(i)} className={`w-full text-left rounded-xl border p-3 transition ${i===active ? "border-primary bg-primary/5" : "border-border bg-white hover:bg-secondary/30"}`}>
                  <div className="flex items-start gap-3">
                    <div className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${i===active ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground/70"}`}>{q.id}</div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium">{q.q}</div>
                      <span className="mt-1 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">{q.cat}</span>
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                  </div>
                </button>
              ))}
            </div>
            <button className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-white py-2.5 text-sm font-semibold">Load More Questions</button>
          </aside>

          <div className="rounded-2xl border border-border bg-white p-5 sm:p-7 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{current.cat}</span>
              <button onClick={toggleBookmark} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${isBookmarked ? "border-primary/40 bg-primary/10 text-primary" : "border-border bg-white"}`}>{isBookmarked ? <BookmarkCheck className="size-3.5" /> : <Bookmark className="size-3.5" />} {isBookmarked ? "Bookmarked" : "Bookmark"}</button>
            </div>
            <h2 className="mt-3 text-lg sm:text-xl font-bold">{current.q}</h2>

            <div className="mt-4 rounded-2xl border border-primary/15 bg-primary/[0.03] p-4 sm:p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-primary"><Lightbulb className="size-4" /> Model Answer</div>
              <p className="mt-2 text-sm leading-relaxed text-foreground/90">{current.answer ?? "Model answer coming soon — pick another question from the list."}</p>
              {current.answer && (
                <>
                  <p className="mt-3 text-sm font-semibold">This improves performance because:</p>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {["It minimizes expensive DOM manipulations.","Batch updates are fast as they happen in memory.","Only the changed elements are updated in the real DOM.","It enables efficient rendering even in large applications."].map(p=>(
                      <li key={p} className="flex items-start gap-2"><CheckCircle2 className="size-4 text-emerald-500 mt-0.5 shrink-0" />{p}</li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm text-foreground/80">Overall, the Virtual DOM makes React applications faster and more efficient.</p>
                  <div className="mt-3 text-right"><button onClick={copyAnswer} className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-semibold text-primary hover:bg-secondary/40"><Copy className="size-3.5" /> Copy Answer</button></div>
                </>
              )}
            </div>

            {current.key && (
              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 sm:p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-700"><Bookmark className="size-4" /> Key Points to Remember</div>
                <ul className="mt-2 space-y-1.5 text-sm list-disc pl-5 text-foreground/90">{current.key.map(p=><li key={p}>{p}</li>)}</ul>
              </div>
            )}

            {current.tips && (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/50 p-4 sm:p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-amber-700"><Lightbulb className="size-4" /> Tips to Improve Your Answer</div>
                <ul className="mt-2 space-y-1.5 text-sm list-disc pl-5 text-foreground/90">{current.tips.map(p=><li key={p}>{p}</li>)}</ul>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button onClick={()=>setActive(Math.max(0,active-1))} className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2 text-sm font-semibold"><ArrowLeft className="size-4" /> Previous Question</button>
              <div className="text-xs text-muted-foreground">{active+1} of {filtered.length}</div>
              <button onClick={()=>setActive(Math.min(filtered.length-1,active+1))} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 shadow-md">Next Question <ArrowRight className="size-4" /></button>
            </div>
          </div>
        </section>

        {/* Footer card */}
        <section className="mt-10 rounded-3xl border border-border bg-secondary/30 p-5 sm:p-7">
          <div className="text-base font-bold">How Interview Prep Helps You</div>
          <p className="text-sm text-muted-foreground">Everything you need to ace your next interview</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { i: Target, t: "Role-Specific Questions", d: "Get questions tailored to your job role, experience and skills." },
              { i: MessageSquare, t: "Expert Model Answers", d: "Well-structured answers to help you understand the best way to respond." },
              { i: BarChart3, t: "Multiple Question Types", d: "Practice Technical, Behavioral, HR, Scenario-based and System Design questions." },
              { i: Trophy, t: "Boost Confidence", d: "Practice more, improve answers and walk into interviews with confidence." },
            ].map(b => (
              <div key={b.t} className="rounded-2xl bg-white border border-border p-4">
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><b.i className="size-4" /></div>
                <div className="mt-3 text-sm font-bold">{b.t}</div>
                <div className="mt-1 text-xs text-muted-foreground">{b.d}</div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <div className="flex items-center gap-3">
              <Trophy className="size-5 text-primary" />
              <div>
                <div className="text-sm font-bold text-primary">Consistent practice is the key to success.</div>
                <div className="text-xs text-muted-foreground">Practice daily and track your improvement.</div>
              </div>
            </div>
            <button className="inline-flex items-center gap-2 rounded-lg border border-primary/30 bg-white px-4 py-2 text-sm font-semibold text-primary">Start Practicing Now <ArrowRight className="size-4" /></button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

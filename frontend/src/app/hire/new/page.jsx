"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Briefcase, X } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { createJob } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

const TYPES = [
  { value: "hiring",        label: "Hiring",        description: "Paid gig — you're looking to hire someone." },
  { value: "collaboration", label: "Collaboration",  description: "Team up on a project — unpaid or rev-share." },
];

const BUDGET_TYPES = {
  hiring:        [{ value: "fixed", label: "Fixed price" }, { value: "hourly", label: "Hourly" }],
  collaboration: [{ value: "unpaid", label: "Unpaid" }, { value: "revshare", label: "Rev share" }],
};

export default function NewListingPage() {
  const router = useRouter();
  const { user, isPending: authLoading } = useAuth();

  const [form, setForm] = useState({
    listingType: "hiring", title: "", roleNeeded: "", description: "",
    budgetType: "fixed", budgetMin: "", budgetMax: "", timeline: "",
  });
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState([]);
  const [errors, setErrors] = useState({});
  const [serverErr, setServerErr] = useState("");
  const [loading, setLoading] = useState(false);

  function set(key) { return (e) => setForm(f => ({ ...f, [key]: e.target.value })); }

  function addSkill(e) {
    e.preventDefault();
    const s = skillInput.trim();
    if (s && !skills.includes(s) && skills.length < 10) setSkills(prev => [...prev, s]);
    setSkillInput("");
  }

  function removeSkill(s) { setSkills(prev => prev.filter(x => x !== s)); }

  function validate() {
    const e = {};
    if (!form.title.trim())       e.title = "Title is required.";
    if (!form.roleNeeded.trim())  e.roleNeeded = "Tell applicants what role you need.";
    if (!form.description.trim() || form.description.trim().length < 20)
      e.description = "Add at least 20 characters describing the work.";
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true); setServerErr("");
    try {
      const job = await createJob({ ...form, skills });
      router.push(`/hire/${job.id}`);
    } catch (err) {
      setServerErr(err.message || "Something went wrong.");
      setLoading(false);
    }
  }

  if (!authLoading && !user) {
    return (
      <div className="min-h-screen bg-north-bg flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
          <p className="text-north-text-2 mb-4">Sign in to post a listing.</p>
          <Link href="/login" className="px-5 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
            Sign in
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <div className="mx-auto max-w-2xl px-6 py-12">
        <div className="flex items-center gap-2 mb-2">
          <Briefcase className="w-5 h-5 text-accent" />
          <h1 className="font-display text-2xl font-semibold text-north-text">Post a Listing</h1>
        </div>
        <p className="text-sm text-north-text-2 mb-8">Reach thousands of editors, motion designers, and creators.</p>

        {serverErr && <div className="mb-6 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-700 dark:text-red-400">{serverErr}</div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Type */}
          <div className="grid grid-cols-2 gap-3">
            {TYPES.map(t => (
              <button key={t.value} type="button"
                onClick={() => setForm(f => ({ ...f, listingType: t.value, budgetType: BUDGET_TYPES[t.value][0].value }))}
                className={clsx("text-left p-4 rounded-xl border transition-all",
                  form.listingType === t.value ? "border-accent bg-accent/10" : "border-north-border/[0.08] bg-north-border/[0.03] hover:bg-north-border/[0.06]")}>
                <p className={clsx("font-medium text-sm", form.listingType === t.value ? "text-north-text" : "text-north-text")}>{t.label}</p>
                <p className="text-xs text-north-text-2 mt-0.5">{t.description}</p>
              </button>
            ))}
          </div>

          <Input id="title" label="Listing title" placeholder='e.g. "Need a wedding video editor for 3 projects"'
            value={form.title} onChange={set("title")} error={errors.title} />

          <Input id="roleNeeded" label="Role needed" placeholder="e.g. Video Editor, Motion Designer, Sound Designer"
            value={form.roleNeeded} onChange={set("roleNeeded")} error={errors.roleNeeded} />

          <div>
            <label className="block text-sm font-medium text-north-text mb-1.5">Description</label>
            <textarea rows={5} placeholder="Describe the project, deliverables, and what you're looking for…"
              value={form.description} onChange={set("description")}
              className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors resize-none" />
            {errors.description && <p className="text-xs text-red-700 dark:text-red-400 mt-1">{errors.description}</p>}
          </div>

          {/* Skills */}
          <div>
            <label className="block text-sm font-medium text-north-text mb-1.5">Skills</label>
            <div className="flex gap-2">
              <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") addSkill(e); }}
                placeholder="e.g. Premiere Pro — press Enter to add"
                className="flex-1 rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors" />
              <button type="button" onClick={addSkill}
                className="px-4 rounded-xl bg-north-border/[0.06] hover:bg-north-border/10 border border-north-border/10 text-sm text-north-text transition-colors">Add</button>
            </div>
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {skills.map(s => (
                  <span key={s} className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs">
                    {s}
                    <button type="button" onClick={() => removeSkill(s)}><X className="w-3 h-3" /></button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Budget */}
          <div>
            <label className="block text-sm font-medium text-north-text mb-1.5">Budget</label>
            <div className="flex gap-2 mb-3">
              {BUDGET_TYPES[form.listingType].map(b => (
                <button key={b.value} type="button" onClick={() => setForm(f => ({ ...f, budgetType: b.value }))}
                  className={clsx("px-4 py-2 rounded-xl text-sm font-medium border transition-colors",
                    form.budgetType === b.value ? "border-accent bg-accent/10 text-accent" : "border-north-border/10 bg-north-border/[0.03] text-north-text-2 hover:bg-north-border/[0.06]")}>
                  {b.label}
                </button>
              ))}
            </div>
            {(form.budgetType === "fixed" || form.budgetType === "hourly") && (
              <div className="grid grid-cols-2 gap-3">
                <Input id="budgetMin" label="Min (₹)" type="number" min="0" placeholder="5000"
                  value={form.budgetMin} onChange={set("budgetMin")} />
                <Input id="budgetMax" label="Max (₹)" type="number" min="0" placeholder="15000"
                  value={form.budgetMax} onChange={set("budgetMax")} />
              </div>
            )}
          </div>

          <Input id="timeline" label="Timeline (optional)" placeholder="e.g. 2 weeks, Ongoing"
            value={form.timeline} onChange={set("timeline")} />

          <Button type="submit" size="xl" isLoading={loading} className="w-full">Publish Listing</Button>
        </form>
      </div>
      <Footer />
    </div>
  );
}

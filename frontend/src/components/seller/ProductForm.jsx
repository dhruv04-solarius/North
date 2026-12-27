"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, X, Tag } from "lucide-react";
import Button from "@/components/ui/Button";
import ImageUpload from "@/components/seller/ImageUpload";
import Input from "@/components/ui/Input";
import { createProduct, updateProduct, fetchCategories } from "@/lib/api";
import { useEffect } from "react";
import clsx from "clsx";

const PRODUCT_TYPES = [
  ["preset","Preset"], ["lut","LUT"], ["template","Template"],
  ["transition","Transition Pack"], ["sfx","SFX"], ["vfx","VFX"],
  ["motion_graphic","Motion Graphic"], ["font","Font"], ["overlay","Overlay"],
  ["project_file","Project File"], ["thumbnail_pack","Thumbnail Pack"],
  ["plugin","Plugin"], ["stock_video","Stock Video"],
  ["bundle","Bundle"], ["course","Course"], ["other","Other"],
];

const SOFTWARE_OPTIONS = [
  ["any","Any / Universal"], ["premiere_pro","Premiere Pro"],
  ["after_effects","After Effects"], ["davinci_resolve","DaVinci Resolve"],
  ["capcut","CapCut"], ["final_cut_pro","Final Cut Pro"],
  ["vegas_pro","Vegas Pro"], ["other","Other"],
];

const LICENSE_OPTIONS = [
  ["personal","Personal Use"], ["commercial","Commercial"], ["enterprise","Enterprise"],
];

export default function ProductForm({ initialData = null, mode = "create" }) {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title:          initialData?.title          || "",
    description:    initialData?.description    || "",
    product_type:   initialData?.product_type   || "preset",
    software:       initialData?.software       || "any",
    license:        initialData?.license        || "personal",
    price:          initialData?.price          || "0",
    compare_price:  initialData?.compare_price  || "",
    category_id:    initialData?.category_id    || "",
    thumbnail_url:  initialData?.thumbnail_url  || "",
    preview_url:    initialData?.preview_url    || "",
    file_url:       initialData?.file_url       || "",
    version:        initialData?.version        || "1.0",
    status:         initialData?.status         || "draft",
    tagsInput:      (initialData?.tags || []).join(", "),
  });
  const [faq, setFaq] = useState(initialData?.faq?.length ? initialData.faq : []);
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [serverErr, setServerErr] = useState("");

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => {});
  }, []);

  function set(key) {
    return (e) => setForm(f => ({ ...f, [key]: e.target.value }));
  }

  function validate() {
    const e = {};
    if (!form.title.trim())    e.title = "Title is required.";
    if (Number(form.price) < 0) e.price = "Price cannot be negative.";
    if (form.compare_price && Number(form.compare_price) <= Number(form.price))
      e.compare_price = "Original price must be higher than sale price.";
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true); setServerErr("");

    const tags = form.tagsInput
      .split(",")
      .map(t => t.trim().toLowerCase())
      .filter(Boolean);

    const payload = {
      title:         form.title.trim(),
      description:   form.description || null,
      product_type:  form.product_type,
      software:      form.software,
      license:       form.license,
      price:         Number(form.price),
      compare_price: form.compare_price ? Number(form.compare_price) : null,
      category_id:   form.category_id   ? Number(form.category_id)   : null,
      thumbnail_url: form.thumbnail_url || null,
      preview_url:   form.preview_url   || null,
      file_url:      form.file_url      || null,
      version:       form.version       || "1.0",
      status:        form.status,
      tags,
      faq: faq.filter(f => f.question.trim() && f.answer.trim()),
    };

    try {
      if (mode === "create") {
        await createProduct(payload);
      } else {
        await updateProduct(initialData.id, payload);
      }
      router.push("/dashboard/products");
    } catch (err) {
      setServerErr(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-2xl">
      {serverErr && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-700 dark:text-red-400">
          {serverErr}
        </div>
      )}

      {/* Basic info */}
      <Section title="Basic Information">
        <Input id="title" label="Product title *" placeholder="Cinematic LUT Pack Vol. 1"
          value={form.title} onChange={set("title")} error={errors.title} />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-north-text-2">Description</label>
          <textarea
            rows={4}
            placeholder="Describe your product — what's included, what software it's for, how to install it…"
            value={form.description}
            onChange={set("description")}
            className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <SelectField label="Product type *" value={form.product_type} onChange={set("product_type")} options={PRODUCT_TYPES} />
          <SelectField label="Software" value={form.software} onChange={set("software")} options={SOFTWARE_OPTIONS} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <SelectField label="License" value={form.license} onChange={set("license")} options={LICENSE_OPTIONS} />
          {categories.length > 0 && (
            <SelectField label="Category" value={form.category_id} onChange={set("category_id")}
              options={[["","— Select category —"], ...categories.map(c => [c.id, c.name])]} />
          )}
        </div>
      </Section>

      {/* Pricing */}
      <Section title="Pricing">
        <div className="grid grid-cols-2 gap-4">
          <Input id="price" label="Price (₹) — 0 for free" type="number" min="0" step="1"
            value={form.price} onChange={set("price")} error={errors.price} />
          <Input id="compare_price" label="Original price (optional)" type="number" min="0" step="1"
            placeholder="Show as crossed-out price"
            value={form.compare_price} onChange={set("compare_price")} error={errors.compare_price} />
        </div>
        <p className="text-xs text-north-text-3">Leave price as 0 to make the product free to download.</p>
      </Section>

      {/* Media & Files */}
      <Section title="Media & Files">
        <ImageUpload value={form.thumbnail_url} onUploaded={url => setForm(f => ({ ...f, thumbnail_url: url }))} />
        <Input id="thumbnail_url" label="Or paste an image link" type="url"
          placeholder="https://res.cloudinary.com/…/thumbnail.jpg"
          value={form.thumbnail_url} onChange={set("thumbnail_url")}
          hint="Paste a Cloudinary URL. Recommended: 16:9 aspect ratio." />

        <Input id="preview_url" label="Preview video URL (optional)" type="url"
          placeholder="https://youtube.com/watch?v=… or Cloudinary video URL"
          value={form.preview_url} onChange={set("preview_url")} />

        <Input id="file_url" label="Download file URL *" type="url"
          placeholder="https://res.cloudinary.com/…/pack.zip"
          value={form.file_url} onChange={set("file_url")}
          hint="Upload your file to Cloudinary first, then paste the URL here." />

        <Input id="version" label="Version" placeholder="1.0"
          value={form.version} onChange={set("version")} />
      </Section>

      {/* Tags */}
      <Section title="Tags">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-north-text-2">Tags</label>
          <input
            type="text"
            placeholder="cinematic, lut, color grading, premiere"
            value={form.tagsInput}
            onChange={set("tagsInput")}
            className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors"
          />
          <p className="text-xs text-north-text-3">Comma-separated. Helps buyers find your product.</p>
        </div>
        {form.tagsInput && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {form.tagsInput.split(",").map(t => t.trim()).filter(Boolean).map(tag => (
              <span key={tag} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent/10 text-accent text-xs font-medium">
                <Tag className="w-3 h-3" />{tag}
              </span>
            ))}
          </div>
        )}
      </Section>

      {/* Status + Submit */}
      <Section title="Visibility">
        <div className="flex gap-3">
          {[["draft","Save as Draft"], ["published","Publish Now"]].map(([val, label]) => (
            <button key={val} type="button" onClick={() => setForm(f => ({ ...f, status: val }))}
              className={clsx(
                "flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors",
                form.status === val
                  ? val === "published"
                    ? "bg-success/15 border-success/40 text-success"
                    : "bg-accent/15 border-accent/40 text-accent"
                  : "border-north-border/10 text-north-text-2 hover:text-north-text hover:border-north-border/20"
              )}>
              {label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="FAQ (optional)">
        <div className="space-y-3">
          {faq.map((item, i) => (
            <div key={i} className="flex gap-2 items-start bg-north-border/[0.03] border border-north-border/10 rounded-xl p-3">
              <div className="flex-1 space-y-2">
                <input value={item.question} onChange={e => setFaq(prev => prev.map((f, idx) => idx === i ? { ...f, question: e.target.value } : f))}
                  placeholder="Question, e.g. Does this work with DaVinci Resolve?"
                  className="w-full rounded-lg px-3 py-2 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent transition-colors" />
                <textarea rows={2} value={item.answer} onChange={e => setFaq(prev => prev.map((f, idx) => idx === i ? { ...f, answer: e.target.value } : f))}
                  placeholder="Answer"
                  className="w-full rounded-lg px-3 py-2 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent transition-colors resize-none" />
              </div>
              <button type="button" onClick={() => setFaq(prev => prev.filter((_, idx) => idx !== i))}
                className="p-2 rounded-lg text-north-text-2 hover:text-red-400 hover:bg-red-500/10 transition-colors flex-shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button type="button" onClick={() => setFaq(prev => [...prev, { question: "", answer: "" }])}
            className="text-sm text-accent hover:text-accent-600 transition-colors">
            + Add a question
          </button>
        </div>
      </Section>

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" size="xl" isLoading={loading} className="flex-1">
          {mode === "create" ? "Create Product" : "Save Changes"}
        </Button>
        <Button type="button" variant="ghost" size="xl" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <h2 className="font-display font-semibold text-north-text text-sm mb-4 pb-2 border-b border-north-border/[0.06]">{title}</h2>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-north-text-2">{label}</label>
      <select value={value} onChange={onChange}
        className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors cursor-pointer">
        {options.map(([val, label]) => (
          <option key={val} value={val}>{label}</option>
        ))}
      </select>
    </div>
  );
}

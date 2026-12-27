// backend/src/db/seed.js
//
// Populates a freshly-migrated, empty database with real, honest starter
// content so the marketplace isn't blank on day one — free packs, a free
// course, and two blog posts, all owned by one clearly-labeled "North
// Official" account. Nothing here is fake activity (no fabricated reviews,
// sales, or user counts) — it's real rows a real account owns, and every
// price is 0 since no payment gateway exists yet.
//
// Usage:  node src/db/seed.js
// Safe to re-run — every insert is idempotent (checks before creating).

import { auth } from "../config/auth.js";
import { query, pool } from "../config/db.js";
import slugify from "../utils/slugify.js";

const OFFICIAL = {
  name: "North Official",
  email: "hello@north.local",
  username: "north",
  password: "North2026!Starter",
  bio: "The official North account. Free starter packs to help you get going — upload your own work to replace these anytime.",
};

const THUMB = (seed) => `https://picsum.photos/seed/${seed}/640/400`;

const PRODUCTS = [
  {
    category: "luts", type: "lut", software: "any",
    title: "Cinematic Teal & Orange — Starter LUT Pack",
    description: "5 hand-tuned LUTs for a classic cinematic teal-and-orange grade. Drop them straight into Premiere, DaVinci, or After Effects.",
    tags: ["cinematic", "color-grade", "teal-orange", "starter"],
  },
  {
    category: "transition-packs", type: "transition", software: "premiere_pro",
    title: "Whip & Zoom Transitions — 10-Pack",
    description: "Ten fast whip-pan and zoom transitions built for Premiere Pro. Great for reels, vlogs, and montage cuts.",
    tags: ["transitions", "whip-pan", "zoom", "reels"],
  },
  {
    category: "sound-effects", type: "sfx", software: "any",
    title: "Whoosh & Impact SFX — Essentials",
    description: "12 royalty-free whoosh, impact, and riser sound effects for transitions and title reveals.",
    tags: ["sfx", "whoosh", "impact", "sound-design"],
  },
  {
    category: "motion-graphics", type: "motion_graphic", software: "after_effects",
    title: "Minimal Lower Thirds Pack",
    description: "6 clean, modern lower-third templates for After Effects — easy to restyle with your own colors and fonts.",
    tags: ["lower-thirds", "motion-graphics", "titles"],
  },
  {
    category: "color-presets", type: "preset", software: "davinci_resolve",
    title: "Moody Film Look — DaVinci Preset Pack",
    description: "4 moody, desaturated film-look presets for DaVinci Resolve. Built for narrative and short-film work.",
    tags: ["color-preset", "film-look", "moody"],
  },
  {
    category: "capcut-templates", type: "template", software: "capcut",
    title: "Trending Reel Template — Quick Cuts",
    description: "A ready-to-edit CapCut template built for fast-paced social reels. Just drop in your own clips.",
    tags: ["capcut", "reels", "social", "template"],
  },
  {
    category: "overlays", type: "overlay", software: "any",
    title: "Light Leak & Grain Overlays",
    description: "8 organic light-leak and film-grain overlay clips to add texture to any edit.",
    tags: ["overlay", "light-leak", "grain", "texture"],
  },
  {
    category: "project-files", type: "project_file", software: "premiere_pro",
    title: "Vlog Edit Starter Project",
    description: "A pre-built Premiere Pro project file with organized bins, a basic color chain, and a simple title sequence — a starting point for your next vlog edit.",
    tags: ["project-file", "vlog", "starter", "premiere"],
  },
];

const COURSE = {
  title: "Editing Fundamentals: Getting Started",
  category: "courses",
  description: "A short, free introduction to the core ideas behind good video editing — pacing, cuts, and building a simple workflow you can reuse on every project.",
  sections: [
    {
      title: "The Basics",
      lessons: [
        { title: "Welcome & What You'll Learn", is_preview: true,
          content: "Welcome to Editing Fundamentals. This short course covers the handful of ideas that matter most when you're starting out: how to think about pacing, how to make clean cuts, and how to set up a workflow you won't have to rebuild every time. Nothing here requires expensive software — the concepts apply whether you're in Premiere, DaVinci, or CapCut." },
        { title: "Why Pacing Matters More Than Effects", is_preview: true,
          content: "New editors often reach for transitions and effects to make an edit feel more 'produced.' In practice, pacing does most of the work. Watch how long you hold a shot before it starts to drag, and cut a beat earlier than feels natural — it almost always plays better. Good pacing is rhythm, not speed: fast cuts everywhere is just as tiring to watch as no cuts at all." },
      ],
    },
    {
      title: "Building a Workflow",
      lessons: [
        { title: "Organizing Your Project Before You Touch a Single Clip",
          content: "Spend five minutes organizing bins by shot type (interviews, b-roll, audio) before you start cutting. It feels slow at the time and saves you far more time later, especially once a project grows past a few dozen clips. A consistent naming convention matters more than a clever one." },
        { title: "A Simple Rough-Cut-to-Polish Process",
          content: "A workable default: build a rough cut with placeholder pacing first, ignoring color and audio entirely. Once the story and pacing feel right, do one pass for audio levels, then one pass for color, then a final pass for titles and polish. Doing all four at once is where most editors lose time — each pass is much faster in isolation." },
      ],
    },
  ],
};

const BLOG_POSTS = [
  {
    title: "Welcome to North",
    excerpt: "Why we built a platform specifically for video editors — and what you'll find here on day one.",
    content: `North exists because editors deserve a platform built specifically for them — not a generic marketplace with a video category bolted on.

Right now, that means presets, LUTs, transitions, sound effects, and a short free course to get you started, all uploaded by our own team as a first batch of starter content. It's not much yet — but it's real, it's free, and it's the beginning.

If you're an editor with presets, templates, or courses of your own, this is a good time to be an early seller. We'd rather grow this platform with real creators from day one than pretend it's bigger than it is.

More soon.`,
    coverSeed: "north-welcome",
  },
  {
    title: "What's Free Right Now (and Why)",
    excerpt: "We haven't turned on payments yet — here's what that means for you as a buyer or seller today.",
    content: `North doesn't have a live payment gateway connected yet, so every listing on the platform right now is free to download. That's a deliberate, temporary choice, not a bug.

If you're browsing: everything you see is genuinely free to grab and use.

If you're thinking about selling: you can list your work today, build a following, and get your storefront ready — pricing and real payouts are coming once checkout is fully wired up. Your listings, reviews, and followers will carry over.

We'll post here the moment that changes.`,
    coverSeed: "north-free-for-now",
  },
];

async function ensureOfficialAccount() {
  const existing = await query("SELECT id FROM users WHERE email = $1", [OFFICIAL.email]);
  if (existing.rows.length) {
    console.log(`[seed] Official account already exists (${OFFICIAL.email}) — reusing it.`);
    return existing.rows[0].id;
  }

  console.log(`[seed] Creating official account ${OFFICIAL.email} ...`);
  const result = await auth.api.signUpEmail({
    body: {
      name: OFFICIAL.name,
      email: OFFICIAL.email,
      password: OFFICIAL.password,
      username: OFFICIAL.username,
      role: "seller",
    },
  });
  const userId = result?.user?.id;
  if (!userId) throw new Error("signUpEmail did not return a user id.");

  await query(
    "UPDATE users SET role = 'seller', is_verified = true, bio = $2 WHERE id = $1",
    [userId, OFFICIAL.bio]
  );
  console.log(`[seed] Official account created (id: ${userId}).`);
  return userId;
}

async function categoryId(slug) {
  const result = await query("SELECT id FROM categories WHERE slug = $1", [slug]);
  return result.rows[0]?.id || null;
}

async function seedProducts(sellerId) {
  for (const [i, p] of PRODUCTS.entries()) {
    const existing = await query(
      "SELECT id FROM products WHERE seller_id = $1 AND title = $2",
      [sellerId, p.title]
    );
    if (existing.rows.length) {
      console.log(`[seed] Product already exists, skipping: "${p.title}"`);
      continue;
    }

    let base = slugify(p.title), slug = base, attempt = 0;
    while (true) {
      const ex = await query("SELECT id FROM products WHERE slug = $1", [slug]);
      if (!ex.rows.length) break;
      slug = `${base}-${++attempt}`;
    }

    const catId = await categoryId(p.category);
    await query(
      `INSERT INTO products
         (seller_id, category_id, title, slug, description, product_type, software,
          license, price, status, thumbnail_url, tags)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'personal',0,'published',$8,$9)`,
      [sellerId, catId, p.title, slug, p.description, p.type, p.software, THUMB(`cv-${i}`), p.tags]
    );
    console.log(`[seed] Created product: "${p.title}"`);
  }
}

async function seedCourse(sellerId) {
  const existing = await query(
    "SELECT id FROM products WHERE seller_id = $1 AND title = $2",
    [sellerId, COURSE.title]
  );
  if (existing.rows.length) {
    console.log(`[seed] Course already exists, skipping: "${COURSE.title}"`);
    return;
  }

  let base = slugify(COURSE.title), slug = base, attempt = 0;
  while (true) {
    const ex = await query("SELECT id FROM products WHERE slug = $1", [slug]);
    if (!ex.rows.length) break;
    slug = `${base}-${++attempt}`;
  }

  const catId = await categoryId(COURSE.category);
  const productResult = await query(
    `INSERT INTO products
       (seller_id, category_id, title, slug, description, product_type, software,
        license, price, status, thumbnail_url, tags)
     VALUES ($1,$2,$3,$4,$5,'course','any','personal',0,'published',$6,$7) RETURNING id`,
    [sellerId, catId, COURSE.title, slug, COURSE.description, THUMB("cv-course"), ["course", "free", "fundamentals"]]
  );
  const productId = productResult.rows[0].id;

  for (const [sIdx, section] of COURSE.sections.entries()) {
    const sectionResult = await query(
      "INSERT INTO course_sections (product_id, title, sort_order) VALUES ($1,$2,$3) RETURNING id",
      [productId, section.title, sIdx]
    );
    const sectionId = sectionResult.rows[0].id;

    for (const [lIdx, lesson] of section.lessons.entries()) {
      await query(
        `INSERT INTO course_lessons (section_id, product_id, title, type, content, is_preview, sort_order)
         VALUES ($1,$2,$3,'text',$4,$5,$6)`,
        [sectionId, productId, lesson.title, lesson.content, !!lesson.is_preview, lIdx]
      );
    }
  }
  console.log(`[seed] Created course: "${COURSE.title}" with ${COURSE.sections.length} sections.`);
}

async function seedBlogPosts(authorId) {
  for (const post of BLOG_POSTS) {
    const existing = await query("SELECT id FROM blog_posts WHERE title = $1", [post.title]);
    if (existing.rows.length) {
      console.log(`[seed] Blog post already exists, skipping: "${post.title}"`);
      continue;
    }

    let base = slugify(post.title), slug = base, attempt = 0;
    while (true) {
      const ex = await query("SELECT id FROM blog_posts WHERE slug = $1", [slug]);
      if (!ex.rows.length) break;
      slug = `${base}-${++attempt}`;
    }

    await query(
      `INSERT INTO blog_posts (author_id, title, slug, excerpt, content, cover_image_url, status, published_at)
       VALUES ($1,$2,$3,$4,$5,$6,'published', now())`,
      [authorId, post.title, slug, post.excerpt, post.content, THUMB(post.coverSeed)]
    );
    console.log(`[seed] Created blog post: "${post.title}"`);
  }
}

async function main() {
  console.log("[seed] Starting...");
  const sellerId = await ensureOfficialAccount();
  await seedProducts(sellerId);
  await seedCourse(sellerId);
  await seedBlogPosts(sellerId);
  console.log("[seed] Done.");
  console.log(`[seed] Official account login — email: ${OFFICIAL.email} / password: ${OFFICIAL.password}`);
  console.log("[seed] Change that password (or delete the account) before a real public launch.");
  await pool.end();
}

main().catch((err) => {
  console.error("[seed] Failed:", err);
  process.exit(1);
});

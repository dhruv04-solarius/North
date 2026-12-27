import { query } from "../config/db.js";

// ─── LISTINGS ─────────────────────────────────────────────────────────────────

/**
 * GET /api/jobs
 * ?type=hiring|collaboration  ?skill=  ?q=  ?status=open  ?page=  ?limit=
 */
export async function listJobs(req, res, next) {
  try {
    const { type, skill, q, status = "open", page = 1, limit = 12 } = req.query;
    const offset = (Math.max(1, Number(page)) - 1) * Number(limit);
    const params = [];
    const conditions = [];

    if (type)   { params.push(type);   conditions.push(`j.listing_type = $${params.length}`); }
    if (status) { params.push(status); conditions.push(`j.status = $${params.length}`); }
    if (skill)  { params.push(skill);  conditions.push(`$${params.length} = ANY(j.skills)`); }
    if (q) {
      params.push(`%${q}%`);
      conditions.push(`(j.title ILIKE $${params.length} OR j.role_needed ILIKE $${params.length} OR j.description ILIKE $${params.length})`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    params.push(Number(limit), offset);

    const result = await query(
      `SELECT j.id, j.listing_type, j.title, j.role_needed, j.skills,
              j.budget_type, j.budget_min, j.budget_max, j.timeline,
              j.status, j.applicant_count, j.created_at,
              u.id AS poster_id, u.name AS poster_name, u.username AS poster_username,
              u.avatar_url AS poster_avatar, u.role AS poster_role, u.is_verified AS poster_verified
       FROM job_listings j
       JOIN users u ON u.id = j.posted_by
       ${where}
       ORDER BY j.status = 'open' DESC, j.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    const countResult = await query(
      `SELECT COUNT(*) AS total FROM job_listings j ${where}`,
      params.slice(0, -2)
    );

    res.json({ jobs: result.rows, total: parseInt(countResult.rows[0].total, 10) });
  } catch (err) { next(err); }
}

/**
 * GET /api/jobs/:id
 * Includes whether the requester has already applied (if authenticated).
 */
export async function getJob(req, res, next) {
  try {
    const { id } = req.params;
    const result = await query(
      `SELECT j.*,
              u.id AS poster_id, u.name AS poster_name, u.username AS poster_username,
              u.avatar_url AS poster_avatar, u.role AS poster_role, u.bio AS poster_bio,
              u.is_verified AS poster_verified
       FROM job_listings j
       JOIN users u ON u.id = j.posted_by
       WHERE j.id = $1`,
      [id]
    );
    if (!result.rows.length) return res.status(404).json({ error: "Listing not found." });
    const job = result.rows[0];

    let hasApplied = false;
    if (req.user) {
      const existing = await query(
        "SELECT 1 FROM job_applications WHERE job_id = $1 AND applicant_id = $2",
        [id, req.user.id]
      );
      hasApplied = existing.rows.length > 0;
    }

    res.json({ job, hasApplied });
  } catch (err) { next(err); }
}

/** POST /api/jobs */
export async function createJob(req, res, next) {
  try {
    const {
      listingType = "hiring", title, roleNeeded, description,
      skills = [], budgetType = "fixed", budgetMin, budgetMax, timeline,
    } = req.body;

    if (!title?.trim())       return res.status(400).json({ error: "Title is required." });
    if (!roleNeeded?.trim())  return res.status(400).json({ error: "Role needed is required." });
    if (!description?.trim()) return res.status(400).json({ error: "Description is required." });

    const result = await query(
      `INSERT INTO job_listings
         (posted_by, listing_type, title, role_needed, description, skills, budget_type, budget_min, budget_max, timeline)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [
        req.user.id, listingType, title.trim(), roleNeeded.trim(), description.trim(),
        Array.isArray(skills) ? skills.filter(Boolean) : [],
        budgetType, budgetMin || null, budgetMax || null, timeline?.trim() || null,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
}

/** PATCH /api/jobs/:id/status — owner only. body: { status } */
export async function updateJobStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!["open", "closed", "filled"].includes(status)) {
      return res.status(400).json({ error: "Invalid status." });
    }
    const existing = await query("SELECT posted_by FROM job_listings WHERE id = $1", [id]);
    if (!existing.rows.length) return res.status(404).json({ error: "Listing not found." });
    if (existing.rows[0].posted_by !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ error: "Forbidden." });

    const result = await query(
      "UPDATE job_listings SET status = $1 WHERE id = $2 RETURNING *",
      [status, id]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

/** DELETE /api/jobs/:id — owner only */
export async function deleteJob(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await query("SELECT posted_by FROM job_listings WHERE id = $1", [id]);
    if (!existing.rows.length) return res.status(404).json({ error: "Listing not found." });
    if (existing.rows[0].posted_by !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ error: "Forbidden." });
    await query("DELETE FROM job_listings WHERE id = $1", [id]);
    res.json({ success: true });
  } catch (err) { next(err); }
}

/** GET /api/jobs/mine/posted — listings the current user posted */
export async function listMyJobs(req, res, next) {
  try {
    const result = await query(
      `SELECT * FROM job_listings WHERE posted_by = $1 ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json({ jobs: result.rows });
  } catch (err) { next(err); }
}

// ─── APPLICATIONS ─────────────────────────────────────────────────────────────

/** POST /api/jobs/:id/apply */
export async function applyToJob(req, res, next) {
  try {
    const { id: jobId } = req.params;
    const { coverLetter, portfolioLink } = req.body;
    if (!coverLetter?.trim()) return res.status(400).json({ error: "A short cover letter is required." });

    const jobResult = await query("SELECT posted_by, title, status FROM job_listings WHERE id = $1", [jobId]);
    if (!jobResult.rows.length) return res.status(404).json({ error: "Listing not found." });
    const job = jobResult.rows[0];

    if (job.posted_by === req.user.id) return res.status(400).json({ error: "You cannot apply to your own listing." });
    if (job.status !== "open") return res.status(400).json({ error: "This listing is no longer accepting applications." });

    const existing = await query(
      "SELECT 1 FROM job_applications WHERE job_id = $1 AND applicant_id = $2",
      [jobId, req.user.id]
    );
    if (existing.rows.length) return res.status(409).json({ error: "You've already applied to this listing." });

    const result = await query(
      `INSERT INTO job_applications (job_id, applicant_id, cover_letter, portfolio_link)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [jobId, req.user.id, coverLetter.trim(), portfolioLink?.trim() || null]
    );

    query(
      `INSERT INTO notifications (user_id, type, title, body, link)
       VALUES ($1, 'new_application', $2, $3, $4)`,
      [job.posted_by, `${req.user.name} applied to "${job.title}"`, coverLetter.trim().slice(0, 140), `/dashboard/jobs/${jobId}/applicants`]
    ).catch(() => {});

    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
}

/** GET /api/jobs/:id/applicants — owner only */
export async function listApplicants(req, res, next) {
  try {
    const { id: jobId } = req.params;
    const job = await query("SELECT posted_by, title FROM job_listings WHERE id = $1", [jobId]);
    if (!job.rows.length) return res.status(404).json({ error: "Listing not found." });
    if (job.rows[0].posted_by !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ error: "Forbidden." });

    const result = await query(
      `SELECT a.id, a.cover_letter, a.portfolio_link, a.status, a.created_at,
              u.id AS applicant_id, u.name AS applicant_name, u.username AS applicant_username,
              u.avatar_url AS applicant_avatar, u.bio AS applicant_bio, u.is_verified AS applicant_verified
       FROM job_applications a
       JOIN users u ON u.id = a.applicant_id
       WHERE a.job_id = $1
       ORDER BY a.status = 'pending' DESC, a.created_at DESC`,
      [jobId]
    );
    res.json({ job: job.rows[0], applicants: result.rows });
  } catch (err) { next(err); }
}

/** PATCH /api/jobs/:id/applicants/:applicationId — owner only. body: { status } */
export async function updateApplicationStatus(req, res, next) {
  try {
    const { id: jobId, applicationId } = req.params;
    const { status } = req.body;
    if (!["accepted", "rejected", "pending"].includes(status)) {
      return res.status(400).json({ error: "Invalid status." });
    }

    const job = await query("SELECT posted_by, title FROM job_listings WHERE id = $1", [jobId]);
    if (!job.rows.length) return res.status(404).json({ error: "Listing not found." });
    if (job.rows[0].posted_by !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ error: "Forbidden." });

    const result = await query(
      "UPDATE job_applications SET status = $1 WHERE id = $2 AND job_id = $3 RETURNING *",
      [status, applicationId, jobId]
    );
    if (!result.rows.length) return res.status(404).json({ error: "Application not found." });

    query(
      `INSERT INTO notifications (user_id, type, title, body, link)
       VALUES ($1, 'application_status', $2, $3, $4)`,
      [
        result.rows[0].applicant_id,
        status === "accepted" ? `You were accepted for "${job.rows[0].title}"` : `Update on your application to "${job.rows[0].title}"`,
        status === "accepted" ? "The poster wants to move forward with you." : `Status: ${status}`,
        `/dashboard/applications`,
      ]
    ).catch(() => {});

    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

/** GET /api/jobs/mine/applications — applications the current user has sent */
export async function listMyApplications(req, res, next) {
  try {
    const result = await query(
      `SELECT a.id, a.cover_letter, a.portfolio_link, a.status, a.created_at,
              j.id AS job_id, j.title AS job_title, j.listing_type, j.role_needed,
              j.status AS job_status,
              u.name AS poster_name, u.username AS poster_username
       FROM job_applications a
       JOIN job_listings j ON j.id = a.job_id
       JOIN users u ON u.id = j.posted_by
       WHERE a.applicant_id = $1
       ORDER BY a.created_at DESC`,
      [req.user.id]
    );
    res.json({ applications: result.rows });
  } catch (err) { next(err); }
}

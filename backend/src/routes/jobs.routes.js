import { Router } from "express";
import {
  listJobs, getJob, createJob, updateJobStatus, deleteJob, listMyJobs,
  applyToJob, listApplicants, updateApplicationStatus, listMyApplications,
} from "../controllers/jobs.controller.js";
import { requireAuth, optionalAuth } from "../middleware/auth.middleware.js";

const router = Router();

// Public browse — optionalAuth so getJob can tell an authenticated viewer
// whether they've already applied, without requiring login just to browse.
router.get("/",                          optionalAuth, listJobs);
router.get("/mine/posted",               requireAuth,  listMyJobs);
router.get("/mine/applications",         requireAuth,  listMyApplications);
router.get("/:id",                       optionalAuth, getJob);
router.post("/",                         requireAuth,  createJob);
router.patch("/:id/status",              requireAuth,  updateJobStatus);
router.delete("/:id",                    requireAuth,  deleteJob);
router.post("/:id/apply",                requireAuth,  applyToJob);
router.get("/:id/applicants",            requireAuth,  listApplicants);
router.patch("/:id/applicants/:applicationId", requireAuth, updateApplicationStatus);

export default router;

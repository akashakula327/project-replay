import express from "express";

import {
  startSession,
  endSession,
  getSessions
} from "../controllers/sessionController.js";

const router = express.Router({
  mergeParams: true
});

router.get("/", getSessions);
router.post("/start", startSession);
router.patch("/:sessionId/end", endSession);

export default router;
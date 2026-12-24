// ALL the numbers that decide a student's status live in this one file. Change a number here and the whole app follows.
// (The pass mark itself comes from Settings > Passing percentage, so it is not repeated here.)
//
// A status is chosen like this, using the first line that matches:
//   Not Enough Data  - too little recorded work to judge (see minDueAssignments / minGradedWork)
//   At Risk          - at least one "At Risk" rule below is true
//   Needs Attention  - at least one "Needs Attention" rule below is true
//   On Track         - none of the rules is true
// The page always lists the rules that were true (the reasons) with the real figures.
export const ANALYSIS_CONFIG = {
  // "Not Enough Data": assignments that are due (or already submitted) must be at least this many ...
  minDueAssignments: 2,
  // ... and at least this many must be graded.
  minGradedWork: 1,

  // Average score (percent of marks) compared with the pass mark:
  //   below the pass mark                          -> At Risk
  //   below the pass mark + scoreMarginAbovePass   -> Needs Attention
  scoreMarginAbovePass: 15,

  // Submission rate = submitted / (assignments that are due or already submitted), in percent.
  submissionRate: { atRiskBelow: 50, needsAttentionBelow: 75 },

  // Missing work = assignments whose due time has passed and nothing was submitted.
  missing: { atRiskAtLeast: 3, needsAttentionAtLeast: 1 },

  // Late submissions (submitted after the due time).
  late: { needsAttentionAtLeast: 2 },

  // Lessons marked complete, in percent of all lessons.
  completion: { needsAttentionBelow: 50 },

  // Scores (Step 8): the "average score" and the "score trend" use ONE pool of scored work:
  //   - every graded assignment, once (one submission per student and assignment), and
  //   - every exam / test mark a teacher entered, once (the same course + subject + exam name cannot be entered twice).
  // Each piece counts as its own percentage (marks / maximum) with the same weight, and the trend orders them by date
  // (assignment: the date it was graded, exam: the exam date). Nothing is counted twice because:
  //   - exam marks are never copied into assignments (teachers enter an assignment's marks only on the assignment),
  //   - only courses the student is enrolled in (and the viewer may see) are used, and the date filter applies to both,
  //   - in the section table, exams get their own row and are not added to any section.
  // "Graded pieces of work" for the Not Enough Data rule means graded assignments plus exam entries.
  //
  // Score trend: the average of the latest `window` graded scores is compared with the `window` scores before them.
  // A fall of `dropPoints` percentage points or more -> Needs Attention. Needs at least 4 graded scores.
  trend: { window: 3, dropPoints: 15 },

  // Needs Attention when the student has not logged in for this many days (only if a login was ever recorded).
  inactiveDays: 14,
} as const;

// Everything Spark says is in this file: the questions, the answers and the keywords.
// Spark is not an AI. It only looks for these words in what was typed.
// The answers describe how the app really works, so update them when a screen changes.

export const GREETING = "Hi, I'm Spark. Pick a question below or type your own.";
export const NOT_SURE = "I'm not sure about that. Please contact your admin.";

export const TOPICS = [
  {
    question: "How do I log in?",
    answer:
      "Enter your email and password on the login page and press Sign in. There is no sign-up: your admin creates your account. You may be asked to choose a new password the first time.",
    keywords: ["log in", "login", "logging in", "sign in", "signin", "sign up", "signup", "register", "account"],
  },
  {
    question: "I forgot my password",
    answer: "Please contact your admin. The admin can set a new password for you. There is no reset link by email.",
    keywords: ["forgot", "forgotten", "password", "reset"],
  },
  {
    question: "Where do I find my courses?",
    answer:
      "After you log in, choose My Courses in the menu (admins: All Courses), then press Open course. On a phone, press Menu to see it. Students see only the courses they are enrolled in.",
    keywords: ["courses", "my course", "find course", "open course", "find my course", "enrol", "enroll", "enrolled", "lessons", "notes"],
  },
  {
    question: "How do I watch videos?",
    answer:
      "Open a course, open a section and look under Videos. Press play. For students, watching is recorded and the teacher can see it. Time counts only while the video plays in a visible tab, and skipped parts are not counted.",
    keywords: ["video", "videos", "watch", "watching", "youtube", "play"],
  },
  {
    question: "How do I submit an assignment?",
    answer:
      "Students: open your course, choose the assignment under Assignments, pick a PDF (up to 5 MB) and press Submit. You can replace it until it is graded. Work sent after the due time is marked late.",
    keywords: ["assignment", "assignments", "submit", "submission", "homework", "upload pdf", "pdf"],
  },
  {
    question: "How do I see my marks and progress?",
    answer:
      "Students: open an assignment to see its marks and feedback. My Progress shows your lessons, submissions and scores, and has a Marks tab. Teachers use Student Performance in the menu, admins Student Analysis.",
    keywords: ["marks", "mark", "grade", "grades", "score", "scores", "progress", "feedback", "result", "results", "analysis"],
  },
];

// Spark does not know about these, so it does not guess, even if another keyword is in the sentence.
const UNKNOWN = ["fee", "fees", "price", "cost", "payment", "date", "dates", "schedule", "timetable", "when"];

export function answerFor(typed: string): string {
  // "Log-in??" becomes " log in ", so that only whole words match.
  const text = ` ${typed.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
  if (UNKNOWN.some((word) => text.includes(` ${word} `))) return NOT_SURE;

  // The topic with the most matching keywords wins.
  let best = { score: 0, answer: NOT_SURE };
  for (const topic of TOPICS) {
    const score = topic.keywords.filter((k) => text.includes(` ${k} `)).length;
    if (score > best.score) best = { score, answer: topic.answer };
  }
  return best.answer;
}

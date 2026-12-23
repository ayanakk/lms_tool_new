// DEMO DATA. Everything here is made up for the prototype and runs once, on an empty database.
import type { DatabaseSync } from "node:sqlite";

type DemoCourse = {
  title: string;
  region: string;
  description: string;
  sections: { title: string; lessons: [string, string][] }[];
};

const courses: DemoCourse[] = [
  {
    title: "CMA USA",
    region: "USA",
    description: "Demo course: Certified Management Accountant (US) exam preparation.",
    sections: [
      {
        title: "Part 1: Financial Planning, Performance and Analytics",
        lessons: [
          ["External Financial Reporting Decisions", "Demo lesson: financial statements and reporting."],
          ["Planning, Budgeting and Forecasting", "Demo lesson: how budgets are built."],
          ["Cost Management", "Demo lesson: costing methods."],
        ],
      },
      {
        title: "Part 2: Strategic Financial Management",
        lessons: [
          ["Financial Statement Analysis", "Demo lesson: ratios and trends."],
          ["Corporate Finance", "Demo lesson: risk, return and capital structure."],
        ],
      },
    ],
  },
  {
    title: "CMA India",
    region: "India",
    description: "Demo course: Cost and Management Accountant (India) exam preparation.",
    sections: [
      {
        title: "Foundation",
        lessons: [
          ["Fundamentals of Accounting", "Demo lesson: the accounting cycle."],
          ["Fundamentals of Business Mathematics", "Demo lesson: basic statistics."],
        ],
      },
      {
        title: "Intermediate",
        lessons: [
          ["Cost Accounting", "Demo lesson: cost sheets and costing."],
          ["Taxation", "Demo lesson: direct and indirect tax basics."],
          ["Financial Management", "Demo lesson: working capital."],
        ],
      },
    ],
  },
];

export function seedDemoData(db: DatabaseSync) {
  db.exec("BEGIN");

  // Demo users. Passwords are bcrypt hashes (plain passwords are in the README).
  const now = new Date().toISOString();
  const addUser = db.prepare(
    "INSERT INTO users (id, name, first_name, last_name, email, role, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  );
  addUser.run("u1", "Demo Admin", "Demo", "Admin", "admin@eclat-demo.com", "admin", "$2b$10$oV/8MMn5Ow0vxufyrc/gzu79k1u2w6WgGXu043oGwV59BN2z9CXDm", now);
  addUser.run("u2", "Demo Teacher", "Demo", "Teacher", "teacher@eclat-demo.com", "teacher", "$2b$10$/MrqfRY.Lh8MvxFa/HXK/O2iOSUDLc.msilZYVabnIu/Zcr/DHAGi", now);
  addUser.run("u3", "Demo Student", "Demo", "Student", "student@eclat-demo.com", "student", "$2b$10$z7Z0VXFyJupWLdVYbuokuOwq5C57Mvbvg6BJfB4Aug9FdRoOyMdZW", now);

  const addCourse = db.prepare("INSERT INTO courses (title, region, description, teacher_id) VALUES (?, ?, ?, ?)");
  const addSection = db.prepare("INSERT INTO sections (course_id, title, position) VALUES (?, ?, ?)");
  const addLesson = db.prepare("INSERT INTO lessons (section_id, title, description, position) VALUES (?, ?, ?, ?)");

  const courseIds: number[] = [];
  for (const c of courses) {
    // The demo teacher teaches both courses.
    const courseId = Number(addCourse.run(c.title, c.region, c.description, "u2").lastInsertRowid);
    courseIds.push(courseId);
    c.sections.forEach((s, i) => {
      const sectionId = Number(addSection.run(courseId, s.title, i + 1).lastInsertRowid);
      s.lessons.forEach(([title, description], j) => addLesson.run(sectionId, title, description, j + 1));
    });
  }

  // The demo student is enrolled in CMA USA only, so access control can be tested.
  db.prepare("INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)").run("u3", courseIds[0]);

  db.exec("COMMIT");
}

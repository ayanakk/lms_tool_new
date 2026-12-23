import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Folder rules for src/modules (see CLAUDE.md):
//  - a role module (admin, teacher, student) must not import another role module
//  - shared must not import any role module
//  - nothing outside src/data may open the database
const roles = ["admin", "teacher", "student"];

const databaseRule = {
  group: ["@/data/db", "**/data/db", "node:sqlite"],
  message: "Only src/data may talk to the database. Add a function in src/data and call that.",
};

function importRule(forbiddenModules, why) {
  return {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          ...forbiddenModules.map((m) => ({
            group: [`@/modules/${m}`, `@/modules/${m}/**`, `../${m}`, `../${m}/**`],
            message: why,
          })),
          databaseRule,
        ],
      },
    ],
  };
}

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...roles.map((role) => ({
    files: [`src/modules/${role}/**`],
    rules: importRule(
      roles.filter((r) => r !== role),
      "A role module must not import another role module. Move shared code to src/modules/shared.",
    ),
  })),
  {
    files: ["src/modules/shared/**"],
    rules: importRule(roles, "src/modules/shared must not import a role module. Pass role-only parts in as props."),
  },
  { files: ["src/app/**"], rules: importRule([], "") },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;

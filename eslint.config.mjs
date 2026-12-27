import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.tsx"],
    rules: {
      // User-facing text belongs in src/messages, never in a component.
      "react/jsx-no-literals": "error",
      "no-restricted-imports": [
        "error",
        {
          paths: [
            { name: "next/link", message: "Use Link from @/i18n/navigation so links keep the language." },
            {
              name: "next/navigation",
              importNames: ["useRouter", "usePathname", "redirect"],
              message: "Use the versions from @/i18n/navigation so routes keep the language.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

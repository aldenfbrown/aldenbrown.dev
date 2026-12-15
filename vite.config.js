import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, normalizePath } from "vite";

const components = new URL("./src/components/", import.meta.url);
const componentsPath = normalizePath(fileURLToPath(components));
const marker = /^([ \t]*)<!-- component: ([a-z-]+) -->[ \t]*$/gm;

export default defineConfig({
  plugins: [
    {
      name: "portfolio-components",
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          return html.replace(marker, (_, indent, name) => {
            const partial = new URL(`${name}/${name}.html`, components);
            return readFileSync(partial, "utf8")
              .trimEnd()
              .replace(/^(?=.)/gm, indent);
          });
        },
      },
      hotUpdate({ file }) {
        if (
          this.environment.name === "client" &&
          file.startsWith(componentsPath) &&
          file.endsWith(".html")
        ) {
          this.environment.hot.send({ type: "full-reload", path: "*" });
        }
      },
    },
  ],
});

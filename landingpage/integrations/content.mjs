/** The pages of this site that are built from examples/ and shared/ (scripts/sync-content.mjs). */
import { execFile } from "node:child_process";
import { join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "..");

export function generatedContent() {
  return {
    name: "waterpark:generated-content",
    hooks: { "astro:server:setup": ({ server, logger }) => watchGenerated(server, logger) },
  };
}

/**
 * In `astro dev`, regenerate the pages built from examples/ and shared/
 * when their sources change, so editing an example's .py reloads the page
 * like any other edit. The generated copies in src/content/docs/ are never
 * the place to edit; this makes that the path of least resistance.
 */
function watchGenerated(server, logger) {
  const sources = [join(ROOT, "examples"), join(ROOT, "shared")];
  const relevant = (file) => sources.some((dir) => file.startsWith(dir + sep)) && /\.(py|md)$/.test(file);
  let timer;
  let running = false;
  let again = false;
  const sync = () => {
    if (running) {
      again = true;
      return;
    }
    running = true;
    execFile(process.execPath, [join(ROOT, "scripts", "sync-content.mjs")], { cwd: ROOT }, (error, stdout, stderr) => {
      running = false;
      if (error) logger.error(`regenerating pages failed:\n${stderr || error.message}`);
      else logger.info(stdout.trim().replace(/^\[content\] /, "regenerated: "));
      if (again) {
        again = false;
        sync();
      }
    });
  };
  server.watcher.add(sources);
  for (const event of ["add", "change", "unlink"]) {
    server.watcher.on(event, (file) => {
      if (!relevant(file)) return;
      clearTimeout(timer);
      timer = setTimeout(sync, 200);
    });
  }
}

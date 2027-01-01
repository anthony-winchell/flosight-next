import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { build } from "esbuild";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../", import.meta.url));
const backend = resolve(process.argv[2] || "../flosight-go");
const outfile = resolve(process.argv[3] || "scheduling-demo.html");
const wasm = execFileSync(
  "bash",
  [resolve(backend, "scripts/scheduling-demo/build.sh")],
  { maxBuffer: 32 * 1024 * 1024 },
);
const go = fs.readFileSync(
  resolve(
    execFileSync("go", ["env", "GOROOT"], { encoding: "utf8" }).trim(),
    "lib/wasm/wasm_exec.js",
  ),
  "utf8",
);
const css = fs.readFileSync(
  resolve(root, "components/admin/scheduling/styles.css"),
  "utf8",
);
const out = await build({
  absWorkingDir: root,
  entryPoints: ["scripts/scheduling-demo/demo.jsx"],
  bundle: true,
  write: false,
  jsx: "automatic",
  tsconfig: "tsconfig.json",
  alias: { "@/lib/api": "./scripts/scheduling-demo/api.js" },
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
});
fs.writeFileSync(
  outfile,
  `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>FloSight · Milestone 9</title>
<style>*{box-sizing:border-box}body{background:#101b24;color:#f3f6f9;--card:#192a37;font:15px/1.45 system-ui;margin:0 auto;padding:14px;max-width:1600px}h1,h2,p{margin:0}aside{padding:10px 16px;background:#193e40;color:#adf5e4;border-radius:10px;margin-bottom:14px}@media print{aside{display:none}}${css}</style>
<aside><b>FloSight · Demo 9</b> &nbsp; Edit the roster and nests or try Practice schedule. Fictional data · Saves last until refresh · Offline</aside>
<div id=app>Loading scheduler…</div><script>${go}
const go=new Go();WebAssembly.instantiate(Uint8Array.from(atob("${wasm.toString("base64")}"),c=>c.charCodeAt(0)),go.importObject).then(({instance})=>{go.run(instance);
${out.outputFiles[0].text.replaceAll("</script", "<\\/script")}
}).catch(e=>document.getElementById("app").innerText=e.message)</script>`,
);

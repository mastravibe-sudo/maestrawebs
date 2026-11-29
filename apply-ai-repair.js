// Run once from the project root:  node apply-ai-repair.js   (then delete this file)
// Patches two small things that are not full-file replacements. It never throws:
// if a spot is not found it prints a WARNING with the manual change.
const fs = require("fs");

function patch(file, fn) {
  if (!fs.existsSync(file)) return console.warn(`WARNING ${file} not found, skipped.`);
  const raw = fs.readFileSync(file, "utf8");
  const crlf = raw.includes("\r\n");
  const before = raw.replace(/\r\n/g, "\n");
  const after = fn(before);
  if (after === before) return;
  fs.writeFileSync(file, crlf ? after.replace(/\n/g, "\r\n") : after);
  console.log("patched ", file);
}

// 1) lib/supabase/server.ts: do not swallow real cookie errors silently.
patch("lib/supabase/server.ts", (s) => {
  if (s.includes("could not refresh the session cookies")) {
    console.log("already ", "lib/supabase/server.ts");
    return s;
  }
  const re = /catch\s*\{(\s*(?:\/\/[^\n]*\n\s*)*)\}/g;
  const matches = s.match(re) || [];
  if (matches.length !== 1) {
    console.warn(
      `WARNING lib/supabase/server.ts: expected exactly one empty catch block in setAll, found ${matches.length}. Make this change by hand:\n` +
        '  catch (error) {\n    if (!(error instanceof Error && /cookies can only be modified|read-only/i.test(error.message))) {\n' +
        '      console.error("Supabase could not refresh the session cookies:", error);\n    }\n  }'
    );
    return s;
  }
  return s.replace(re, (_m, comments) => {
    const kept = comments.replace(/\s+$/g, "");
    return (
      "catch (error) {" +
      kept +
      "\n            if (!(error instanceof Error && /cookies can only be modified|read-only/i.test(error.message))) {" +
      '\n              console.error("Supabase could not refresh the session cookies:", error);' +
      "\n            }\n          }"
    );
  });
});

// 2) lib/ai/provider.ts: Cloudflare "HTTP 200 + success:false" must be a retryable 502, not status 200.
patch("lib/ai/provider.ts", (s) => {
  if (s.includes("res.ok ? 502 : res.status || 502")) {
    console.log("already ", "lib/ai/provider.ts");
    return s;
  }
  const re = /(throw new AiError\(`Cloudflare AI request failed \(\$\{res\.status\}\)`, )res\.status \|\| 502/;
  if (!re.test(s)) {
    console.warn(
      "WARNING lib/ai/provider.ts: Cloudflare error line not found. Change `res.status || 502` to `res.ok ? 502 : res.status || 502` in the 'Cloudflare AI request failed' throw by hand."
    );
    return s;
  }
  return s.replace(re, (_m, head) => head + "res.ok ? 502 : res.status || 502");
});

for (const needed of ["lib/supabase/errors.ts", "lib/ai/parse-model-json.ts", "lib/ai/honest-reply.ts", "lib/ai/plan.ts", "app/api/ai/assistant/route.ts"]) {
  if (!fs.existsSync(needed)) console.warn(`MISSING: ${needed} (copy it into the project)`);
}
console.log("Done. Now run: npx tsc --noEmit");
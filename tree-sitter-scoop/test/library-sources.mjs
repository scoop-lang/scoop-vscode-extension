import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { after, test } from "node:test";
import { errors, parser, sources } from "./helpers.mjs";

const repository = process.env.SCOOP_SOURCE_ROOT;
assert.ok(
  repository,
  "Set SCOOP_SOURCE_ROOT to a prepared Scoop source checkout",
);
after(() => parser.delete());

test("core and standard library sources stay compatible with the editor grammar", async () => {
  const failures = [];
  let count = 0;
  for (const directory of ["src", "libraries/base/src", "libraries/ui/src"]) {
    for await (const file of sources(
      path.resolve(repository, "sysroot", directory),
    )) {
      const tree = parser.parse(await readFile(file, "utf8"));
      if (tree.rootNode.hasError)
        failures.push(
          `${path.relative(repository, file)}: ${errors(tree).slice(0, 3).join("; ")}`,
        );
      tree.delete();
      count++;
    }
  }
  assert.ok(
    count > 0,
    "the source compatibility test must read real library files",
  );
  assert.equal(
    failures.length,
    0,
    `${failures.length} of ${count} library sources failed:\n${failures.slice(0, 10).join("\n")}`,
  );
});

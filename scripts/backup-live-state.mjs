import { createBackup } from "./state-backup-lib.mjs";

const force = process.argv.includes("--force");
const labelIndex = process.argv.indexOf("--label");
const label = labelIndex >= 0 ? process.argv[labelIndex + 1] : "scheduled";

try {
  const result = await createBackup({ force, label });
  if (result.created) {
    console.log(
      `HBNF state snapshot created: ${result.latest_snapshot} ` +
        `(${result.snapshot_bytes} bytes; ${result.retained_snapshot_count} retained; ` +
        `${result.pruned_snapshot_count} pruned)`
    );
  } else {
    console.log(
      `HBNF state unchanged; latest snapshot remains ${result.latest_snapshot} ` +
        `from ${result.latest_snapshot_at}`
    );
  }
} catch (error) {
  console.error(`HBNF state backup failed: ${error.message || error}`);
  process.exitCode = 1;
}

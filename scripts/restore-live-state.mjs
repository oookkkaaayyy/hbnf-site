import {
  createBackup,
  fetchLiveState,
  listBackups,
  loadSnapshot,
  restoreSnapshot
} from "./state-backup-lib.mjs";

const [command = "list", fileName] = process.argv.slice(2);
const confirmationIndex = process.argv.indexOf("--confirm");
const confirmation = confirmationIndex >= 0 ? process.argv[confirmationIndex + 1] : "";

function printSnapshot(snapshot) {
  console.log(
    JSON.stringify(
      {
        file: fileName,
        captured_at: snapshot.captured_at,
        label: snapshot.label,
        source_updated_at: snapshot.source?.updated_at,
        state_hash_sha256: snapshot.state_hash_sha256,
        top_level_keys: Object.keys(snapshot.state_json).sort()
      },
      null,
      2
    )
  );
}

try {
  if (command === "list") {
    const backups = await listBackups();
    console.log(
      JSON.stringify(
        backups.slice(0, 25).map((item) => ({
          file: item.file,
          captured_at: item.captured_at,
          label: item.label,
          bytes: item.bytes,
          state_hash_sha256: item.state_hash_sha256
        })),
        null,
        2
      )
    );
  } else if (command === "inspect") {
    if (!fileName) throw new Error("Usage: restore-live-state.mjs inspect <snapshot-file>");
    printSnapshot(await loadSnapshot(fileName));
  } else if (command === "apply") {
    if (!fileName) throw new Error("Usage: restore-live-state.mjs apply <snapshot-file>");
    const snapshot = await loadSnapshot(fileName);
    printSnapshot(snapshot);
    if (confirmation !== "RESTORE_HBNF_LIVE_STATE") {
      throw new Error(
        "Restore inspection passed, but live data was not changed. " +
          "Add --confirm RESTORE_HBNF_LIVE_STATE to perform the restore."
      );
    }
    const current = await fetchLiveState();
    await createBackup({ force: true, label: "pre-restore" });
    const restored = await restoreSnapshot(snapshot, current.row.updated_at);
    await createBackup({ force: true, label: "post-restore" });
    console.log(`HBNF live state restored successfully at ${restored.updated_at}`);
  } else {
    throw new Error("Commands: list, inspect <snapshot-file>, apply <snapshot-file>");
  }
} catch (error) {
  console.error(`HBNF state restore failed: ${error.message || error}`);
  process.exitCode = 1;
}

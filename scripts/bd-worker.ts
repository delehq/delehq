import { hostname } from "node:os";
import { serviceStore } from "../lib/bd/store";
import { workerTick } from "../lib/bd/worker";

const db = serviceStore();
const id = `${hostname()}:${process.pid}`;
let stopping = false;
process.on("SIGINT", () => {
  stopping = true;
});
process.on("SIGTERM", () => {
  stopping = true;
});
async function main() {
  do {
    try {
      const result = await workerTick(db, id, 1);
      if (process.argv.includes("--once")) {
        console.log(JSON.stringify(result));
        break;
      }
    } catch {
      console.error(
        JSON.stringify({
          worker: id,
          error:
            "Worker tick failed; verify database migration, configuration and connectivity",
        }),
      );
      if (process.argv.includes("--once")) {
        process.exitCode = 1;
        break;
      }
    }
    if (!stopping)
      await new Promise<void>((resolve) => setTimeout(resolve, 5000));
  } while (!stopping);
}
void main();

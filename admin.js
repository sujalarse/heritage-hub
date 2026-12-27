// Local database owner tool. Never exposed as an HTTP endpoint.
const { createInterface } = require("node:readline/promises");
const { createConnection } = require("node:net");
async function main() {
  if (process.env.DATABASE_URL || process.env.NODE_ENV === "production")
    throw Error("This command only supports the local development database.");
  await new Promise((resolve, reject) => {
    const socket = createConnection({
      host: "127.0.0.1",
      port: Number(process.env.PORT || 3000),
    });
    socket.once("connect", () => {
      socket.destroy();
      reject(Error("Stop the running server with Ctrl+C first."));
    });
    socket.once("error", (e) =>
      e.code === "ECONNREFUSED" ? resolve() : reject(e),
    );
  });
  const { db } = require("./server");
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const email = (await rl.question("Email of your existing admin account: "))
      .trim()
      .toLowerCase();
    const {
      rows: [user],
    } = await db.query("select id,name,role from users where email=$1", [
      email,
    ]);
    if (!user)
      throw Error(
        "Email not found in this local database. Check the spelling and project folder.",
      );
    if (user.role !== "admin") {
      const answer = await rl.question(
        `Grant admin access to ${user.name} (${email}), currently ${user.role}? Type YES: `,
      );
      if (answer.trim() !== "YES") return console.log("No changes made.");
      await db.transaction(async (tx) => {
        await tx.query("delete from sessions where uid=$1", [user.id]);
        await tx.query("update users set role='admin' where id=$1", [user.id]);
      });
    }
    console.log("Admin access confirmed. Run npm.cmd start and sign in again.");
  } finally {
    rl.close();
    await db.close();
  }
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});

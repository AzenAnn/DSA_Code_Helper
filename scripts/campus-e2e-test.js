
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const WebSocket = require("ws");
const { createEngine } = require("../packages/core/dist/index.js");
const { CampusHubServer } = require("../packages/server/dist/index.js");

async function main() {
  const rootDir = path.resolve(__dirname, "..");
  const engine = createEngine(rootDir);
  const tmpDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "dsa-campus-e2e-"));
  let server = null;

  try {
    console.log("1. Testing core customRun (stdio + function mode)...");
    const rStdio = await engine.judge.customRun({
      language: "cpp",
      sourceCode: "#include <iostream>\nint main(){ int a,b; std::cin>>a>>b; std::cout<<(a+b)<<\"\\n\"; }\n",
      stdin: "19 23\n",
    });
    assert.strictEqual(rStdio.status, "OK", "stdio customRun status should be OK: " + JSON.stringify(rStdio));
    assert.strictEqual(rStdio.stdout.trim(), "42");
    console.log("   [PASS] stdio customRun: 19+23=42,", rStdio.timeMs, "ms,", rStdio.memoryKb, "KB");

    const revStd = fs.readFileSync(path.join(rootDir, "bank/chapters/02_linear_list/problems/P01_reverse_linked_list/editorial/std.cpp"), "utf8");
    const rFunc = await engine.judge.customRun({
      problemId: "02_linear_list/P01_reverse_linked_list",
      language: "cpp",
      sourceCode: revStd,
      stdin: "4\n10 20 30 40\n",
    });
    assert.strictEqual(rFunc.status, "OK", "function customRun failed: " + JSON.stringify(rFunc));
    assert.strictEqual(rFunc.stdout.trim(), "40 30 20 10");
    console.log("   [PASS] function customRun (harness auto-assembled): 40 30 20 10");

    console.log("2. Starting CampusHubServer...");
    const port = 18765;
    server = new CampusHubServer(engine, { dataDir: tmpDataDir, port, name: "E2E测试考场", workerConcurrency: 2 });
    const status = await server.start();
    assert.strictEqual(status.running, true);
    const baseUrl = `http://127.0.0.1:${port}`;

    const health = await (await fetch(`${baseUrl}/api/health`)).json();
    assert.strictEqual(health.ok, true);
    console.log("   [PASS] /api/health:", health.name || health.serverName, "bankVersion:", health.bankVersion);

    console.log("3. Testing student auth & WebSocket...");
    const aliceAuth = await (await fetch(`${baseUrl}/api/auth/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentNo: "2024001", name: "Alice", className: "CS1" }),
    })).json();
    const bobAuth = await (await fetch(`${baseUrl}/api/auth/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentNo: "2024002", name: "Bob", className: "CS1" }),
    })).json();
    assert.ok(aliceAuth.token && bobAuth.token);

    const wsEvents = [];
    const ws = new WebSocket(`ws://127.0.0.1:${port}/ws?token=${encodeURIComponent(aliceAuth.token)}&role=student`);
    ws.on("message", (buf) => {
      try { wsEvents.push(JSON.parse(buf.toString())); } catch {}
    });
    await new Promise((resolve, reject) => {
      ws.once("open", resolve);
      ws.once("error", reject);
    });
    await new Promise((r) => setTimeout(r, 200));
    assert.ok(wsEvents.some((e) => e.type === "welcome"), "Should receive welcome over WS, got: " + JSON.stringify(wsEvents));
    console.log("   [PASS] student join + WS welcome");

    console.log("4. Testing anti-leak on scheduled future exam...");
    const futureExam = await server.createExam({
      title: "未来未开考测试",
      description: "不应提前泄题",
      startAt: new Date(Date.now() + 3600_000).toISOString(),
      durationMinutes: 90,
      questions: [{ problemId: "02_linear_list/P01_reverse_linked_list", weight: 100 }],
    });
    const leakResp = await fetch(`${baseUrl}/api/exams/${futureExam.id}/paper`, {
      headers: { Authorization: `Bearer ${aliceAuth.token}` },
    });
    assert.strictEqual(leakResp.status, 403, "Scheduled exam must reject paper fetch with 403");
    console.log("   [PASS] scheduled exam paper blocked (HTTP 403)");

    console.log("5. Testing live IOI timed exam (function + SPJ) & real-time leaderboard...");
    const liveExam = await server.createExam({
      title: "数据结构实时机试模拟",
      description: "2题实时出分测试",
      startAt: new Date(Date.now() - 5000).toISOString(),
      durationMinutes: 60,
      showLeaderboard: true,
      questions: [
        { problemId: "02_linear_list/P01_reverse_linked_list", weight: 50 },
        { problemId: "07_graph/P01_topo_sort", weight: 50 },
      ],
    });

    const paperResp = await fetch(`${baseUrl}/api/exams/${liveExam.id}/paper`, {
      headers: { Authorization: `Bearer ${aliceAuth.token}` },
    });
    assert.strictEqual(paperResp.status, 200);
    const paper = await paperResp.json();
    assert.strictEqual(paper.questions.length, 2);
    assert.ok(paper.questions[0].readmeContent.length > 20);
    assert.ok(paper.questions[0].templates.cpp.length > 20);
    assert.strictEqual(paper.questions[0].cases, undefined, "Hidden cases must NOT be exposed in paper");
    console.log("   [PASS] exam paper fetched cleanly (no hidden test cases)");

    const topoStd = fs.readFileSync(path.join(rootDir, "bank/chapters/07_graph/problems/P01_topo_sort/editorial/std.cpp"), "utf8");
    const revTpl = fs.readFileSync(path.join(rootDir, "bank/chapters/02_linear_list/problems/P01_reverse_linked_list/templates/solution.cpp"), "utf8");

    const submit = async (token, problemId, sourceCode) => {
      const r = await fetch(`${baseUrl}/api/exams/${liveExam.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ problemId, language: "cpp", sourceCode }),
      });
      assert.strictEqual(r.status, 200, "submit failed: " + await r.clone().text());
      return r.json();
    };

    await submit(aliceAuth.token, "02_linear_list/P01_reverse_linked_list", revStd);
    await submit(aliceAuth.token, "07_graph/P01_topo_sort", topoStd);
    await submit(bobAuth.token, "02_linear_list/P01_reverse_linked_list", revTpl);

    const deadline = Date.now() + 30_000;
    while (Date.now() < deadline) {
      const subs = server.getExamSubmissions(liveExam.id);
      if (subs.length === 3 && subs.every((s) => s.status === "finished")) break;
      await new Promise((r) => setTimeout(r, 250));
    }

    const lb = await (await fetch(`${baseUrl}/api/exams/${liveExam.id}/leaderboard`, {
      headers: { Authorization: `Bearer ${aliceAuth.token}` },
    })).json();
    assert.strictEqual(lb.length, 2);
    assert.strictEqual(lb[0].studentNo, "2024001");
    assert.strictEqual(lb[0].totalScore, 100);
    assert.strictEqual(lb[0].solvedCount, 2);
    assert.strictEqual(lb[1].studentNo, "2024002");
    assert.strictEqual(lb[1].totalScore, 20); assert.strictEqual(lb[1].solvedCount, 0);
    assert.ok(wsEvents.some((e) => e.type === "judge:update"), "Alice should receive WS judge:update");
    console.log("   [PASS] real-time IOI judging & leaderboard: Alice=100(Rank 1, 2 AC), Bob=20(Rank 2, partial IOI score)");

    console.log("6. Testing broadcast notice & CSV export...");
    await server.broadcastNotice("考场通知", "第 2 题注意图可能不连通", liveExam.id);
    await new Promise((r) => setTimeout(r, 150));
    assert.ok(wsEvents.some((e) => e.type === "notice" && e.notice.title === "考场通知"));
    const csvRes = server.exportExamCsv(liveExam.id);
    assert.strictEqual(csvRes.rowCount, 2);
    assert.ok(csvRes.csv.includes("2024001") && csvRes.csv.includes("Alice"));
    console.log("   [PASS] broadcast WS notice + CSV export (rows=2)");

    console.log("7. Testing student bank publish & download...");
    const rel = await server.publishBank({ version: "2.0.0-e2e", changelog: "E2E 测试发布" });
    assert.ok(rel.zipSizeBytes > 1000);
    const zipResp = await fetch(`${baseUrl}/api/bank/download`);
    assert.strictEqual(zipResp.status, 200);
    const zipBuf = Buffer.from(await zipResp.arrayBuffer());
    assert.strictEqual(zipBuf[0], 0x50); // P
    assert.strictEqual(zipBuf[1], 0x4b); // K
    console.log("   [PASS] bank publish + zip download (" + zipBuf.length + " bytes, PK header valid)");

    ws.close();
    console.log("\nALL CAMPUS E2E TESTS PASSED (7/7)!");
  } finally {
    if (server) await server.stop();
    fs.rmSync(tmpDataDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error("E2E FAILED:", err);
  process.exit(1);
});

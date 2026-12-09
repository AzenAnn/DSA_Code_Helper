import * as crypto from 'crypto';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { spawn, spawnSync } from 'child_process';

export interface SandboxRunOptions {
  command: string;
  args: string[];
  cwd?: string;
  stdinPath?: string;
  stdoutPath?: string;
  timeLimitMs: number;
  memoryLimitMb?: number;
  maxOutputKb: number;
  signal?: AbortSignal;
  env?: NodeJS.ProcessEnv;
  buildCacheDir?: string;
  compilerCommand?: string;
}

export interface SandboxRunResult {
  exitCode: number | null;
  signal: NodeJS.Signals | null;
  timedOut: boolean;
  memoryLimitExceeded: boolean;
  outputLimitExceeded: boolean;
  aborted: boolean;
  timeMs: number;
  memoryKb: number;
  stdout: string;
  stderr: string;
  spawnError?: string;
}

const WIN_RUNNER_SOURCE = `// DSA Code Helper Win32 Sandbox Runner v1
#ifndef UNICODE
#define UNICODE
#endif
#ifndef _UNICODE
#define _UNICODE
#endif
#define WIN32_LEAN_AND_MEAN

#include <windows.h>
#include <psapi.h>
#include <shellapi.h>

#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cwchar>
#include <string>
#include <vector>

namespace {

class ScopedHandle {
 public:
  ScopedHandle() : handle_(INVALID_HANDLE_VALUE) {}
  explicit ScopedHandle(HANDLE h) : handle_(h) {}
  ~ScopedHandle() { reset(); }

  ScopedHandle(const ScopedHandle&) = delete;
  ScopedHandle& operator=(const ScopedHandle&) = delete;

  HANDLE get() const { return handle_; }
  bool valid() const { return handle_ != nullptr && handle_ != INVALID_HANDLE_VALUE; }

  void reset(HANDLE h = INVALID_HANDLE_VALUE) {
    if (valid()) {
      CloseHandle(handle_);
    }
    handle_ = h;
  }

 private:
  HANDLE handle_;
};

std::wstring quoteWindowsArg(const std::wstring& arg) {
  if (!arg.empty() && arg.find_first_of(L" \\t\\n\\v\\"") == std::wstring::npos) {
    return arg;
  }
  std::wstring out;
  out.push_back(L'"');
  for (std::size_t i = 0; i < arg.size();) {
    std::size_t backslashes = 0;
    while (i < arg.size() && arg[i] == L'\\\\') {
      ++backslashes;
      ++i;
    }
    if (i == arg.size()) {
      out.append(backslashes * 2, L'\\\\');
      break;
    } else if (arg[i] == L'"') {
      out.append(backslashes * 2 + 1, L'\\\\');
      out.push_back(L'"');
      ++i;
    } else {
      out.append(backslashes, L'\\\\');
      out.push_back(arg[i]);
      ++i;
    }
  }
  out.push_back(L'"');
  return out;
}

unsigned long long parseU64(const wchar_t* s) {
  if (!s || *s == L'\\0') return 0ULL;
  wchar_t* endPtr = nullptr;
  return std::wcstoull(s, &endPtr, 10);
}

}  // namespace

int main() {
  // Suppress Windows crash/error dialogs for child processes
  SetErrorMode(SEM_FAILCRITICALERRORS | SEM_NOGPFAULTERRORBOX | SEM_NOOPENFILEERRORBOX);

  int wargc = 0;
  LPWSTR* wargv = CommandLineToArgvW(GetCommandLineW(), &wargc);
  if (!wargv || wargc < 8) {
    if (wargv) {
      LocalFree(wargv);
    }
    std::fprintf(stderr, "Usage: win_runner <timeoutMs> <memoryLimitKb> <maxOutputBytes> <stdinPath> <stdoutPath> <stderrPath> <exePath> [args...]\\n");
    return 2;
  }

  const unsigned long long timeoutMs = parseU64(wargv[1]);
  const unsigned long long memoryLimitKb = parseU64(wargv[2]);
  const unsigned long long maxOutputBytes = parseU64(wargv[3]);
  const std::wstring stdinArg(wargv[4]);
  const std::wstring stdoutArg(wargv[5]);
  const std::wstring stderrArg(wargv[6]);

  std::wstring cmdLine = quoteWindowsArg(wargv[7]);
  for (int i = 8; i < wargc; ++i) {
    cmdLine.push_back(L' ');
    cmdLine.append(quoteWindowsArg(wargv[i]));
  }
  LocalFree(wargv);
  wargv = nullptr;

  SECURITY_ATTRIBUTES sa;
  std::memset(&sa, 0, sizeof(sa));
  sa.nLength = sizeof(sa);
  sa.bInheritHandle = TRUE;

  const bool inIsFile = (stdinArg != L"-");
  const bool outIsFile = (stdoutArg != L"-");
  const bool errIsFile = (stderrArg != L"-");

  ScopedHandle hIn(CreateFileW(
      inIsFile ? stdinArg.c_str() : L"NUL",
      GENERIC_READ,
      FILE_SHARE_READ | FILE_SHARE_WRITE,
      &sa,
      OPEN_EXISTING,
      FILE_ATTRIBUTE_NORMAL,
      nullptr));

  ScopedHandle hOut(CreateFileW(
      outIsFile ? stdoutArg.c_str() : L"NUL",
      GENERIC_WRITE,
      FILE_SHARE_READ | FILE_SHARE_WRITE,
      &sa,
      CREATE_ALWAYS,
      FILE_ATTRIBUTE_NORMAL,
      nullptr));

  ScopedHandle hErr(CreateFileW(
      errIsFile ? stderrArg.c_str() : L"NUL",
      GENERIC_WRITE,
      FILE_SHARE_READ | FILE_SHARE_WRITE,
      &sa,
      CREATE_ALWAYS,
      FILE_ATTRIBUTE_NORMAL,
      nullptr));

  if (!hIn.valid() || !hOut.valid() || !hErr.valid()) {
    const DWORD err = GetLastError();
    std::printf("{\\"spawnError\\":true,\\"winError\\":%lu,\\"exitCode\\":1,\\"timedOut\\":false,\\"memoryExceeded\\":false,\\"outputExceeded\\":false,\\"timeMs\\":0,\\"memoryKb\\":0}\\n",
                static_cast<unsigned long>(err));
    return 1;
  }

  ScopedHandle hJob(CreateJobObjectW(nullptr, nullptr));
  if (hJob.valid()) {
    JOBOBJECT_EXTENDED_LIMIT_INFORMATION jobInfo;
    std::memset(&jobInfo, 0, sizeof(jobInfo));
    jobInfo.BasicLimitInformation.LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE;
    SetInformationJobObject(hJob.get(), JobObjectExtendedLimitInformation, &jobInfo, sizeof(jobInfo));
  }

  STARTUPINFOW si;
  std::memset(&si, 0, sizeof(si));
  si.cb = sizeof(si);
  si.dwFlags = STARTF_USESTDHANDLES;
  si.hStdInput = hIn.get();
  si.hStdOutput = hOut.get();
  si.hStdError = hErr.get();

  PROCESS_INFORMATION pi;
  std::memset(&pi, 0, sizeof(pi));

  std::vector<wchar_t> cmdBuf(cmdLine.begin(), cmdLine.end());
  cmdBuf.push_back(L'\\0');

  const BOOL created = CreateProcessW(
      nullptr,
      cmdBuf.data(),
      nullptr,
      nullptr,
      TRUE,
      CREATE_SUSPENDED | CREATE_NO_WINDOW,
      nullptr,
      nullptr,
      &si,
      &pi);

  if (!created) {
    const DWORD err = GetLastError();
    std::printf("{\\"spawnError\\":true,\\"winError\\":%lu,\\"exitCode\\":1,\\"timedOut\\":false,\\"memoryExceeded\\":false,\\"outputExceeded\\":false,\\"timeMs\\":0,\\"memoryKb\\":0}\\n",
                static_cast<unsigned long>(err));
    return 1;
  }

  ScopedHandle hProcess(pi.hProcess);
  ScopedHandle hThread(pi.hThread);
  hIn.reset();

  if (hJob.valid()) {
    AssignProcessToJobObject(hJob.get(), hProcess.get());
  }

  const auto startTime = std::chrono::steady_clock::now();
  ResumeThread(hThread.get());

  bool timedOut = false;
  bool memoryExceeded = false;
  bool outputExceeded = false;
  unsigned long long peakMemoryKb = 0ULL;

  auto sampleMemory = [&]() {
    PROCESS_MEMORY_COUNTERS pmc;
    std::memset(&pmc, 0, sizeof(pmc));
    pmc.cb = sizeof(pmc);
    if (GetProcessMemoryInfo(hProcess.get(), &pmc, sizeof(pmc))) {
      const unsigned long long kb = static_cast<unsigned long long>(pmc.PeakWorkingSetSize) / 1024ULL;
      if (kb > peakMemoryKb) {
        peakMemoryKb = kb;
      }
    }
  };

  auto currentOutputBytes = [&]() -> unsigned long long {
    unsigned long long total = 0ULL;
    LARGE_INTEGER sz;
    if (outIsFile && GetFileSizeEx(hOut.get(), &sz) && sz.QuadPart > 0) {
      total += static_cast<unsigned long long>(sz.QuadPart);
    }
    if (errIsFile && GetFileSizeEx(hErr.get(), &sz) && sz.QuadPart > 0) {
      total += static_cast<unsigned long long>(sz.QuadPart);
    }
    return total;
  };

  auto terminateTarget = [&]() {
    if (hJob.valid()) {
      TerminateJobObject(hJob.get(), 1);
    } else {
      TerminateProcess(hProcess.get(), 1);
    }
  };

  while (true) {
    const DWORD waitRes = WaitForSingleObject(hProcess.get(), 5);
    sampleMemory();

    if (memoryLimitKb > 0ULL && peakMemoryKb > memoryLimitKb) {
      memoryExceeded = true;
      terminateTarget();
      break;
    }

    if (maxOutputBytes > 0ULL && currentOutputBytes() > maxOutputBytes) {
      outputExceeded = true;
      terminateTarget();
      break;
    }

    const auto now = std::chrono::steady_clock::now();
    const unsigned long long elapsedMs = static_cast<unsigned long long>(
        std::chrono::duration_cast<std::chrono::milliseconds>(now - startTime).count());
    if (timeoutMs > 0ULL && elapsedMs >= timeoutMs) {
      timedOut = true;
      terminateTarget();
      break;
    }

    if (waitRes == WAIT_OBJECT_0) {
      break;
    }
  }

  if (timedOut || memoryExceeded || outputExceeded) {
    WaitForSingleObject(hProcess.get(), 1000);
  }

  sampleMemory();
  if (!memoryExceeded && memoryLimitKb > 0ULL && peakMemoryKb > memoryLimitKb) {
    memoryExceeded = true;
  }
  if (!outputExceeded && maxOutputBytes > 0ULL && currentOutputBytes() > maxOutputBytes) {
    outputExceeded = true;
  }

  const auto endTime = std::chrono::steady_clock::now();
  const unsigned long long finalTimeMs = static_cast<unsigned long long>(
      std::chrono::duration_cast<std::chrono::milliseconds>(endTime - startTime).count());

  DWORD exitCode = 0;
  GetExitCodeProcess(hProcess.get(), &exitCode);

  if (hJob.valid()) {
    TerminateJobObject(hJob.get(), exitCode);
  }

  std::printf(
      "{\\"exitCode\\":%lu,\\"timedOut\\":%s,\\"memoryExceeded\\":%s,\\"outputExceeded\\":%s,\\"timeMs\\":%llu,\\"memoryKb\\":%llu}\\n",
      static_cast<unsigned long>(exitCode),
      timedOut ? "true" : "false",
      memoryExceeded ? "true" : "false",
      outputExceeded ? "true" : "false",
      finalTimeMs,
      peakMemoryKb);
  return 0;
}
`;

const WIN_RUNNER_HASH = crypto
  .createHash('sha1')
  .update(WIN_RUNNER_SOURCE)
  .digest('hex')
  .slice(0, 12);

const winRunnerReadyCache = new Map<string, string | null>();
let gnuTimeAvailableCache: boolean | null = null;

function isGnuTimeAvailable(): boolean {
  if (gnuTimeAvailableCache !== null) {
    return gnuTimeAvailableCache;
  }
  if (process.platform !== 'linux') {
    gnuTimeAvailableCache = false;
    return false;
  }
  try {
    if (!fs.existsSync('/usr/bin/time')) {
      gnuTimeAvailableCache = false;
      return false;
    }
    const probe = spawnSync('/usr/bin/time', ['-f', 'MEM:%M', 'true'], {
      stdio: 'ignore',
      timeout: 3000,
    });
    gnuTimeAvailableCache = !probe.error && probe.status === 0;
  } catch {
    gnuTimeAvailableCache = false;
  }
  return gnuTimeAvailableCache;
}

function ensureWinRunnerExe(buildCacheDir: string, compilerCommand?: string): string | null {
  if (process.platform !== 'win32') {
    return null;
  }

  const resolvedCacheDir = path.resolve(buildCacheDir);
  if (winRunnerReadyCache.has(resolvedCacheDir)) {
    const cached = winRunnerReadyCache.get(resolvedCacheDir) ?? null;
    if (cached && fs.existsSync(cached)) {
      return cached;
    }
    if (cached === null) {
      return null;
    }
  }

  try {
    fs.mkdirSync(resolvedCacheDir, { recursive: true });
    const exePath = path.join(resolvedCacheDir, 'win_runner.exe');
    const srcPath = path.join(resolvedCacheDir, 'win_runner.cpp');
    const stampPath = path.join(resolvedCacheDir, 'win_runner.stamp');

    let upToDate = false;
    if (fs.existsSync(exePath) && fs.existsSync(stampPath)) {
      try {
        const existingStamp = fs.readFileSync(stampPath, 'utf8').trim();
        if (existingStamp === WIN_RUNNER_HASH) {
          upToDate = true;
        }
      } catch {
        upToDate = false;
      }
    }

    if (upToDate) {
      winRunnerReadyCache.set(resolvedCacheDir, exePath);
      return exePath;
    }

    fs.writeFileSync(srcPath, WIN_RUNNER_SOURCE, 'utf8');
    const gpp = compilerCommand || 'g++';
    const compile = spawnSync(gpp, ['-O2', '-std=c++17', srcPath, '-o', exePath, '-lpsapi'], {
      cwd: resolvedCacheDir,
      windowsHide: true,
      timeout: 30000,
      stdio: 'pipe',
    });

    if (!compile.error && compile.status === 0 && fs.existsSync(exePath)) {
      fs.writeFileSync(stampPath, WIN_RUNNER_HASH + '\n', 'utf8');
      winRunnerReadyCache.set(resolvedCacheDir, exePath);
      return exePath;
    }
  } catch {
    // Fall back to pure Node spawn
  }

  winRunnerReadyCache.set(resolvedCacheDir, null);
  return null;
}

export function killProcessTree(pid: number | undefined): void {
  if (!pid || pid <= 0) return;

  if (process.platform === 'win32') {
    try {
      const killer = spawn('taskkill', ['/PID', String(pid), '/T', '/F'], {
        shell: false,
        windowsHide: true,
        stdio: 'ignore',
      });
      killer.on('error', () => {
        try {
          process.kill(pid, 'SIGKILL');
        } catch {
          // ignore
        }
      });
    } catch {
      try {
        process.kill(pid, 'SIGKILL');
      } catch {
        // ignore
      }
    }
    return;
  }

  // POSIX: negative PID targets the entire detached process group
  try {
    process.kill(-pid, 'SIGKILL');
  } catch {
    try {
      process.kill(pid, 'SIGKILL');
    } catch {
      // ignore
    }
  }
}

export function diagnoseRuntimeError(
  exitCode: number | null,
  signal: NodeJS.Signals | null,
  stderr?: string
): string {
  const unsignedCode = exitCode !== null ? exitCode >>> 0 : null;

  // Windows NTSTATUS / POSIX signals
  if (signal === 'SIGSEGV' || exitCode === 139 || unsignedCode === 0xc0000005) {
    return '段错误 (SIGSEGV)：疑似空指针解引用、野指针或数组越界';
  }
  if (unsignedCode === 0xc00000fd) {
    return '栈溢出 (Stack Overflow)：疑似无限递归或局部数组过大';
  }
  if (
    signal === 'SIGFPE' ||
    exitCode === 136 ||
    unsignedCode === 0xc0000094 ||
    unsignedCode === 0xc000008e
  ) {
    return '算术异常 (SIGFPE)：疑似除以 0 或取模 0';
  }
  if (unsignedCode === 0xc0000409) {
    return '栈缓冲区溢出 (STATUS_STACK_BUFFER_OVERRUN)：疑似数组越界写栈';
  }
  if (unsignedCode === 0xc0000374) {
    return '堆内存损坏 (Heap Corruption)：疑似重复释放内存或堆越界写';
  }
  if (signal === 'SIGABRT' || exitCode === 134 || unsignedCode === 0x40000015) {
    return '程序异常中止 (SIGABRT)：疑似断言失败、未捕获异常或非法释放内存';
  }
  if (signal === 'SIGILL' || exitCode === 132 || unsignedCode === 0xc000001d) {
    return '非法指令 (SIGILL)：疑似非 void 函数缺少返回值或执行非法内存';
  }
  if (signal === 'SIGBUS' || exitCode === 135) {
    return '总线错误 (SIGBUS)：疑似非法内存对齐访问';
  }
  if (signal === 'SIGKILL' || exitCode === 137) {
    return '进程被系统强制终止 (SIGKILL)：疑似超出内存限制';
  }

  // Check Python / runtime stderr clues
  if (stderr && stderr.trim().length > 0) {
    if (stderr.includes('RecursionError')) {
      return '栈溢出 (RecursionError)：Python 递归深度超限，疑似无限递归';
    }
    if (stderr.includes('ZeroDivisionError')) {
      return '算术异常 (ZeroDivisionError)：疑似除以 0 或取模 0';
    }
    if (stderr.includes('IndexError')) {
      return '下标越界 (IndexError)：访问列表或数组时索引超出范围';
    }
    if (stderr.includes('KeyError')) {
      return '键不存在 (KeyError)：字典访问了不存在的键';
    }
    if (stderr.includes('MemoryError') || stderr.includes('std::bad_alloc')) {
      return '内存不足 (MemoryError / bad_alloc)：申请内存超出系统限制';
    }
    if (stderr.includes('std::out_of_range')) {
      return '越界异常 (std::out_of_range)：容器访问下标超出范围';
    }
    const lines = stderr.trim().split(/\r?\n/);
    const lastLine = lines[lines.length - 1];
    if (lastLine) {
      return `运行时错误：${lastLine.slice(0, 200)}`;
    }
  }

  const hexCode =
    unsignedCode !== null && unsignedCode > 255
      ? ` (0x${unsignedCode.toString(16).toUpperCase()})`
      : '';
  return `程序非正常退出 (exitCode=${exitCode ?? 'null'}${hexCode}${signal ? `, signal=${signal}` : ''})`;
}

async function readHeadSafe(filePath: string, maxBytes: number): Promise<string> {
  try {
    const fd = await fs.promises.open(filePath, 'r');
    try {
      const buf = Buffer.alloc(maxBytes);
      const { bytesRead } = await fd.read(buf, 0, maxBytes, 0);
      return buf.toString('utf8', 0, bytesRead);
    } finally {
      await fd.close();
    }
  } catch {
    return '';
  }
}

interface WinRunnerJsonOutput {
  spawnError?: boolean;
  winError?: number;
  exitCode?: number;
  timedOut?: boolean;
  memoryExceeded?: boolean;
  outputExceeded?: boolean;
  timeMs?: number;
  memoryKb?: number;
}

function runWithWinRunner(
  runnerExePath: string,
  options: SandboxRunOptions,
  tempDir: string
): Promise<SandboxRunResult> {
  return new Promise<SandboxRunResult>((resolve) => {
    const startNs = process.hrtime.bigint();
    const maxOutputBytes = Math.max(1, options.maxOutputKb) * 1024;
    const memoryLimitKb =
      typeof options.memoryLimitMb === 'number' && options.memoryLimitMb > 0
        ? Math.round(options.memoryLimitMb * 1024)
        : 0;
    const timeoutMs = Math.max(50, options.timeLimitMs);
    const maxStderrCapture = 8192;
    const maxStdoutCapture = 65536;

    const uid = `${process.pid}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const tempStdout = options.stdoutPath ? null : path.join(tempDir, `win_out_${uid}.tmp`);
    const targetStdout = options.stdoutPath ?? tempStdout!;
    const tempStderr = path.join(tempDir, `win_err_${uid}.tmp`);
    const stdinArg = options.stdinPath ? path.resolve(options.stdinPath) : '-';

    const runnerArgs = [
      String(timeoutMs),
      String(memoryLimitKb),
      String(maxOutputBytes),
      stdinArg,
      path.resolve(targetStdout),
      path.resolve(tempStderr),
      options.command,
      ...options.args,
    ];

    let runnerStdout = '';
    let runnerStderr = '';
    let aborted = false;
    let settled = false;

    const child = spawn(runnerExePath, runnerArgs, {
      cwd: options.cwd,
      env: options.env ?? process.env,
      shell: false,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    // Guard timer in case win_runner itself stalls
    const guardTimer = setTimeout(() => {
      if (!settled) {
        killProcessTree(child.pid);
      }
    }, timeoutMs + 5000);

    const onAbort = () => {
      if (!settled) {
        aborted = true;
        killProcessTree(child.pid);
      }
    };

    if (options.signal) {
      options.signal.addEventListener('abort', onAbort, { once: true });
    }

    child.stdout?.on('data', (chunk: Buffer) => {
      if (runnerStdout.length < 16384) {
        runnerStdout += chunk.toString('utf8');
      }
    });

    child.stderr?.on('data', (chunk: Buffer) => {
      if (runnerStderr.length < 4096) {
        runnerStderr += chunk.toString('utf8');
      }
    });

    const finalize = async (runnerExitCode: number | null, runnerSpawnErr?: string) => {
      if (settled) return;
      settled = true;
      clearTimeout(guardTimer);
      if (options.signal) {
        options.signal.removeEventListener('abort', onAbort);
      }

      const fallbackTimeMs = Math.round(Number(process.hrtime.bigint() - startNs) / 1e6);

      const stderrText = await readHeadSafe(tempStderr, maxStderrCapture);
      const stdoutText = tempStdout ? await readHeadSafe(tempStdout, maxStdoutCapture) : '';

      await fs.promises.rm(tempStderr, { force: true }).catch(() => undefined);
      if (tempStdout) {
        await fs.promises.rm(tempStdout, { force: true }).catch(() => undefined);
      }

      if (aborted) {
        resolve({
          exitCode: null,
          signal: null,
          timedOut: false,
          memoryLimitExceeded: false,
          outputLimitExceeded: false,
          aborted: true,
          timeMs: fallbackTimeMs,
          memoryKb: 0,
          stdout: stdoutText,
          stderr: stderrText,
        });
        return;
      }

      if (runnerSpawnErr) {
        resolve({
          exitCode: null,
          signal: null,
          timedOut: false,
          memoryLimitExceeded: false,
          outputLimitExceeded: false,
          aborted: false,
          timeMs: fallbackTimeMs,
          memoryKb: 0,
          stdout: stdoutText,
          stderr: stderrText,
          spawnError: runnerSpawnErr,
        });
        return;
      }

      let parsed: WinRunnerJsonOutput | null = null;
      const lines = runnerStdout.trim().split(/\r?\n/).filter(Boolean);
      const lastLine = lines[lines.length - 1];
      if (lastLine) {
        try {
          parsed = JSON.parse(lastLine) as WinRunnerJsonOutput;
        } catch {
          parsed = null;
        }
      }

      if (!parsed) {
        resolve({
          exitCode: runnerExitCode,
          signal: null,
          timedOut: false,
          memoryLimitExceeded: false,
          outputLimitExceeded: false,
          aborted: false,
          timeMs: fallbackTimeMs,
          memoryKb: 0,
          stdout: stdoutText,
          stderr: stderrText || runnerStderr,
          spawnError: `Win32 评测辅助器输出异常: ${(runnerStderr || runnerStdout || '空输出').slice(0, 200)}`,
        });
        return;
      }

      if (parsed.spawnError) {
        const winErr = parsed.winError ?? 0;
        const msg =
          winErr === 2 || winErr === 3
            ? `未找到可执行程序 "${options.command}"，请检查环境安装或 .ds-judge/config.json 配置`
            : `启动进程失败 (${options.command}, Win32 error=${winErr})`;
        resolve({
          exitCode: null,
          signal: null,
          timedOut: false,
          memoryLimitExceeded: false,
          outputLimitExceeded: false,
          aborted: false,
          timeMs: parsed.timeMs ?? fallbackTimeMs,
          memoryKb: parsed.memoryKb ?? 0,
          stdout: stdoutText,
          stderr: stderrText,
          spawnError: msg,
        });
        return;
      }

      resolve({
        exitCode: typeof parsed.exitCode === 'number' ? parsed.exitCode : runnerExitCode,
        signal: null,
        timedOut: Boolean(parsed.timedOut),
        memoryLimitExceeded: Boolean(parsed.memoryExceeded),
        outputLimitExceeded: Boolean(parsed.outputExceeded),
        aborted: false,
        timeMs: typeof parsed.timeMs === 'number' ? parsed.timeMs : fallbackTimeMs,
        memoryKb: typeof parsed.memoryKb === 'number' ? parsed.memoryKb : 0,
        stdout: stdoutText,
        stderr: stderrText,
      });
    };

    child.on('error', (err: NodeJS.ErrnoException) => {
      void finalize(null, `启动 Win32 评测辅助器失败: ${err.message}`);
    });

    child.on('close', (code) => {
      void finalize(code);
    });
  });
}

function runProcessDirect(options: SandboxRunOptions): Promise<SandboxRunResult> {
  return new Promise<SandboxRunResult>((resolve) => {
    const startNs = process.hrtime.bigint();
    const maxOutputBytes = Math.max(1, options.maxOutputKb) * 1024;
    const maxStderrCapture = 8192;
    const maxStdoutCapture = 65536;

    const useGnuTime =
      process.platform === 'linux' &&
      typeof options.memoryLimitMb === 'number' &&
      options.memoryLimitMb > 0 &&
      isGnuTimeAvailable();

    let memFilePath: string | null = null;
    let spawnCommand = options.command;
    let spawnArgs = options.args;

    if (useGnuTime) {
      const uid = `${process.pid}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
      memFilePath = path.join(os.tmpdir(), `dsa_time_${uid}.txt`);
      spawnCommand = '/usr/bin/time';
      spawnArgs = ['-f', 'MEM:%M', '-o', memFilePath, options.command, ...options.args];
    }

    let timedOut = false;
    let outputLimitExceeded = false;
    let aborted = false;
    let totalOutputBytes = 0;
    let stdoutText = '';
    let stderrText = '';
    let spawnError: string | undefined;
    let settled = false;

    let stdoutStream: fs.WriteStream | null = null;
    let stdinStream: fs.ReadStream | null = null;

    if (options.stdoutPath) {
      stdoutStream = fs.createWriteStream(options.stdoutPath);
      stdoutStream.on('error', () => {
        // Ignore stream write errors after kill/close
      });
    }

    const child = spawn(spawnCommand, spawnArgs, {
      cwd: options.cwd,
      env: options.env ?? process.env,
      shell: false,
      windowsHide: true,
      detached: process.platform !== 'win32',
      stdio: 'pipe',
    });

    let timer: NodeJS.Timeout | undefined;
    let onAbort: (() => void) | undefined;

    const cleanupStreams = (): Promise<void> => {
      if (stdinStream) {
        try {
          stdinStream.destroy();
        } catch {
          // ignore
        }
        stdinStream = null;
      }
      if (stdoutStream) {
        const stream = stdoutStream;
        stdoutStream = null;
        return new Promise<void>((res) => {
          if (stream.writableEnded || stream.destroyed) {
            res();
            return;
          }
          stream.end(() => res());
        });
      }
      return Promise.resolve();
    };

    const readMemoryKbAndCleanup = async (): Promise<number> => {
      if (!memFilePath) return 0;
      const target = memFilePath;
      memFilePath = null;
      try {
        const content = await fs.promises.readFile(target, 'utf8');
        const match = content.match(/^MEM:(\d+)/m);
        if (match && match[1]) {
          return parseInt(match[1], 10) || 0;
        }
      } catch {
        // ignore if process was killed before writing stats
      } finally {
        await fs.promises.rm(target, { force: true }).catch(() => undefined);
      }
      return 0;
    };

    const finish = (exitCode: number | null, signal: NodeJS.Signals | null) => {
      if (settled) return;
      settled = true;
      if (timer) {
        clearTimeout(timer);
        timer = undefined;
      }
      if (options.signal && onAbort) {
        options.signal.removeEventListener('abort', onAbort);
      }

      const elapsedMs = Math.round(Number(process.hrtime.bigint() - startNs) / 1e6);

      Promise.all([cleanupStreams(), readMemoryKbAndCleanup()]).then(([, memoryKb]) => {
        let finalSpawnError = spawnError;
        if (
          useGnuTime &&
          !finalSpawnError &&
          exitCode === 127 &&
          (stderrText.includes('cannot run') || stderrText.includes('No such file or directory'))
        ) {
          finalSpawnError = `未找到可执行程序 "${options.command}"，请检查环境安装或 .ds-judge/config.json 配置`;
        }

        const memoryLimitKb =
          typeof options.memoryLimitMb === 'number' && options.memoryLimitMb > 0
            ? options.memoryLimitMb * 1024
            : 0;
        const memoryLimitExceeded = memoryLimitKb > 0 && memoryKb > memoryLimitKb;

        resolve({
          exitCode,
          signal,
          timedOut,
          memoryLimitExceeded,
          outputLimitExceeded,
          aborted,
          timeMs: elapsedMs,
          memoryKb,
          stdout: stdoutText,
          stderr: stderrText,
          spawnError: finalSpawnError,
        });
      });
    };

    timer = setTimeout(() => {
      if (!settled) {
        timedOut = true;
        killProcessTree(child.pid);
      }
    }, Math.max(50, options.timeLimitMs));

    onAbort = () => {
      if (!settled) {
        aborted = true;
        killProcessTree(child.pid);
      }
    };

    if (options.signal) {
      options.signal.addEventListener('abort', onAbort, { once: true });
    }

    // Handle stdin piping safely
    if (child.stdin) {
      child.stdin.on('error', () => {
        // Ignore EPIPE when child exits before consuming all stdin
      });

      if (options.stdinPath) {
        stdinStream = fs.createReadStream(options.stdinPath);
        stdinStream.on('error', () => {
          try {
            child.stdin?.end();
          } catch {
            // ignore
          }
        });
        stdinStream.pipe(child.stdin);
      } else {
        child.stdin.end();
      }
    }

    child.stdout?.on('data', (chunk: Buffer) => {
      totalOutputBytes += chunk.length;
      if (totalOutputBytes > maxOutputBytes) {
        if (!outputLimitExceeded) {
          outputLimitExceeded = true;
          killProcessTree(child.pid);
        }
        return;
      }
      if (stdoutStream) {
        stdoutStream.write(chunk);
      } else if (stdoutText.length < maxStdoutCapture) {
        stdoutText += chunk.toString('utf8');
      }
    });

    child.stderr?.on('data', (chunk: Buffer) => {
      totalOutputBytes += chunk.length;
      if (stderrText.length < maxStderrCapture) {
        stderrText += chunk.toString('utf8');
      }
      if (totalOutputBytes > maxOutputBytes) {
        if (!outputLimitExceeded) {
          outputLimitExceeded = true;
          killProcessTree(child.pid);
        }
      }
    });

    child.on('error', (err: NodeJS.ErrnoException) => {
      spawnError =
        err.code === 'ENOENT'
          ? `未找到可执行程序 "${options.command}"，请检查环境安装或 .ds-judge/config.json 配置`
          : `启动进程失败 (${options.command}): ${err.message}`;
      finish(null, null);
    });

    child.on('close', (code, sig) => {
      finish(code, sig);
    });
  });
}

export function runProcess(options: SandboxRunOptions): Promise<SandboxRunResult> {
  if (options.signal?.aborted) {
    return Promise.resolve({
      exitCode: null,
      signal: null,
      timedOut: false,
      memoryLimitExceeded: false,
      outputLimitExceeded: false,
      aborted: true,
      timeMs: 0,
      memoryKb: 0,
      stdout: '',
      stderr: '',
    });
  }

  if (
    process.platform === 'win32' &&
    typeof options.memoryLimitMb === 'number' &&
    options.memoryLimitMb > 0
  ) {
    const cacheDir =
      options.buildCacheDir ?? path.join(os.tmpdir(), 'dsa_judge_build_cache');
    const runnerExe = ensureWinRunnerExe(cacheDir, options.compilerCommand);
    if (runnerExe) {
      return runWithWinRunner(runnerExe, options, cacheDir);
    }
  }

  return runProcessDirect(options);
}

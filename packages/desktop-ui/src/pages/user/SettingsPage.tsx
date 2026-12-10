import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  FolderOpen,
  Moon,
  Radio,
  RefreshCw,
  Save,
  Search,
  Sliders,
  Sun,
  UserCheck,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react';
import type {
  CompilerEnvStatus,
  DiscoveredCampusServer,
  LanguageId,
  ProjectConfig,
} from '@dsa/core';
import type { AppInfo, CampusConnectionState } from '../../types/dsaApi';
import {
  EDITOR_PALETTES,
  type EditorPaletteId,
  getSavedEditorPalette,
  setSavedEditorPalette,
} from '../../components/monacoSyntax';

interface SettingsPageProps {
  theme: 'dark' | 'light';
  onThemeChange: (t: 'dark' | 'light') => void;
  fontSize: number;
  onFontSizeChange: (size: number) => void;
  campusState: CampusConnectionState | null;
  onCampusConnected: (state: CampusConnectionState) => void;
  onNotify: (type: 'info' | 'success' | 'warning' | 'error', title: string, message?: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  theme,
  onThemeChange,
  fontSize,
  onFontSizeChange,
  campusState,
  onCampusConnected,
  onNotify,
}) => {
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null);
  const [config, setConfig] = useState<ProjectConfig | null>(null);
  const [envStatus, setEnvStatus] = useState<CompilerEnvStatus | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [editorPalette, setEditorPalette] = useState<EditorPaletteId>(() => getSavedEditorPalette());

  const handlePaletteSelect = (nextPalette: EditorPaletteId) => {
    setEditorPalette(nextPalette);
    setSavedEditorPalette(nextPalette);
    const meta = EDITOR_PALETTES.find((p) => p.id === nextPalette);
    onNotify('success', '语法高亮配色已更新', `当前已切换为 ${meta?.name ?? nextPalette}`);
  };

  // Campus LAN form
  const [discovered, setDiscovered] = useState<DiscoveredCampusServer[]>([]);
  const [scanning, setScanning] = useState(false);
  const [serverUrl, setServerUrl] = useState(
    () => campusState?.serverUrl || localStorage.getItem('dsa_last_server_url') || 'http://127.0.0.1:8765'
  );
  const [studentNo, setStudentNo] = useState(
    () => campusState?.studentNo || localStorage.getItem('dsa_student_no') || ''
  );
  const [studentName, setStudentName] = useState(
    () => campusState?.studentName || localStorage.getItem('dsa_student_name') || ''
  );
  const [className, setClassName] = useState(
    () => campusState?.className || localStorage.getItem('dsa_class_name') || ''
  );
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    if (campusState?.serverUrl) setServerUrl(campusState.serverUrl);
    if (campusState?.studentNo) setStudentNo(campusState.studentNo);
    if (campusState?.studentName) setStudentName(campusState.studentName);
    if (campusState?.className) setClassName(campusState.className);
  }, [campusState]);

  const loadEnvAndConfig = async () => {
    setDetecting(true);
    try {
      const [info, cfg, env] = await Promise.all([
        window.dsaApi.getAppInfo(),
        window.dsaApi.getConfig(),
        window.dsaApi.detectEnvironment(),
      ]);
      setAppInfo(info);
      setConfig(cfg);
      setEnvStatus(env);
    } catch (err) {
      onNotify('error', '读取环境配置失败', String(err));
    } finally {
      setDetecting(false);
    }
  };

  useEffect(() => {
    void loadEnvAndConfig();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScanCampus = async () => {
    setScanning(true);
    try {
      const list = await window.dsaApi.campusDiscover();
      setDiscovered(list);
      if (list.length === 0) {
        onNotify('info', '未扫描到局域网考场', '请确认教师端服务器已启动，或手动输入考场 IP 地址。');
      } else {
        onNotify('success', `发现 ${list.length} 个校园考场服务器`, '点击卡片即可快速填入地址。');
      }
    } catch (err) {
      onNotify('error', '局域网扫描失败', String(err));
    } finally {
      setScanning(false);
    }
  };

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serverUrl.trim()) {
      onNotify('warning', '请填写考场服务器地址', '例如 http://192.168.1.10:8765');
      return;
    }
    if (!studentNo.trim() || !studentName.trim()) {
      onNotify('warning', '请填写学号和姓名', '考场签到与榜单统计需要学生身份信息。');
      return;
    }

    setConnecting(true);
    try {
      localStorage.setItem('dsa_last_server_url', serverUrl.trim());
      localStorage.setItem('dsa_student_no', studentNo.trim());
      localStorage.setItem('dsa_student_name', studentName.trim());
      localStorage.setItem('dsa_class_name', className.trim());

      const st = await window.dsaApi.campusConnect({
        serverUrl: serverUrl.trim(),
        studentNo: studentNo.trim(),
        studentName: studentName.trim(),
        className: className.trim() || undefined,
      });
      onCampusConnected(st);
      if (st.connected) {
        onNotify('success', `已连接到 ${st.serverName}`, `学号 ${st.studentNo} · ${st.studentName}`);
      } else {
        onNotify('error', '连接失败', st.lastError || '无法连通目标服务器');
      }
    } catch (err) {
      onNotify('error', '连接校园网考场失败', String(err));
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    setConnecting(true);
    try {
      const st = await window.dsaApi.campusDisconnect();
      onCampusConnected(st);
      onNotify('info', '已断开校园网考场连接');
    } catch (err) {
      onNotify('error', '断开失败', String(err));
    } finally {
      setConnecting(false);
    }
  };

  const handleSaveConfig = async () => {
    if (!config) return;
    setSavingConfig(true);
    try {
      const saved = await window.dsaApi.saveConfig(config);
      setConfig(saved);
      const env = await window.dsaApi.detectEnvironment();
      setEnvStatus(env);
      onNotify('success', '配置已保存', '编译器路径与默认语言已更新。');
    } catch (err) {
      onNotify('error', '保存配置失败', String(err));
    } finally {
      setSavingConfig(false);
    }
  };

  const updateCompilerCommand = (lang: LanguageId, command: string) => {
    if (!config) return;
    setConfig({
      ...config,
      compilers: {
        ...config.compilers,
        [lang]: {
          ...config.compilers[lang],
          command,
        },
      },
    });
  };

  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-xl font-bold text-primary">环境与校园网连接</h1>
          <p className="text-xs text-secondary mt-1">
            管理校园局域网考场接入、本地编译器路径检测以及个人界面偏好
          </p>
        </div>

        {/* Section 1: Campus LAN Exam Server */}
        <section className="glass-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                  campusState?.connected
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-blue-500/15 text-blue-400'
                }`}
              >
                {campusState?.connected ? (
                  <Wifi className="w-5 h-5" />
                ) : (
                  <Radio className="w-5 h-5" />
                )}
              </div>
              <div>
                <h2 className="text-base font-semibold text-primary">校园网考场连接</h2>
                <p className="text-xs text-muted">
                  自动扫描同一局域网内的教师机考场服务器，或手动填入 IP 地址接入
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleScanCampus}
              disabled={scanning}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 text-blue-400 border border-blue-500/30 text-xs font-semibold transition"
            >
              <Search className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} />
              <span>{scanning ? '正在扫描局域网…' : '扫描校园网服务器'}</span>
            </button>
          </div>

          {/* Discovered servers */}
          {discovered.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-medium text-secondary">发现的局域网考场（点击选用）：</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {discovered.map((srv) => (
                  <button
                    key={srv.serverId}
                    type="button"
                    onClick={() => setServerUrl(srv.url)}
                    className={`text-left p-3.5 rounded-xl border transition ${
                      serverUrl === srv.url
                        ? 'border-blue-500 bg-blue-500/10'
                        : 'border-default bg-elevated/60 hover:border-strong'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-primary">{srv.name}</span>
                      <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                        {srv.onlineCount} 人在线
                      </span>
                    </div>
                    <div className="font-mono text-xs text-blue-400 mt-1">{srv.url}</div>
                    <div className="text-[11px] text-muted mt-1">
                      题库版本 {srv.bankVersion} · 进行中考试 {srv.activeExamCount} 场
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Connection Form */}
          <form onSubmit={handleConnect} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-secondary mb-1.5">
                  考场服务器地址
                </label>
                <input
                  type="text"
                  value={serverUrl}
                  onChange={(e) => setServerUrl(e.target.value)}
                  placeholder="http://192.168.x.x:8765"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-subtle border border-default text-sm font-mono text-primary placeholder:text-muted focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-secondary mb-1.5">
                  学号 <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={studentNo}
                  onChange={(e) => setStudentNo(e.target.value)}
                  placeholder="例如 2023010101"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-subtle border border-default text-sm text-primary placeholder:text-muted focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-secondary mb-1.5">
                  姓名 <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="请输入真实姓名"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-subtle border border-default text-sm text-primary placeholder:text-muted focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-secondary mb-1.5">
                  班级（选填）
                </label>
                <input
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="例如 计科 2301 班"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-subtle border border-default text-sm text-primary placeholder:text-muted focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {campusState?.lastError && !campusState.connected && (
              <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-400">
                上次连接错误：{campusState.lastError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2 text-xs">
                {campusState?.connected ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
                    <UserCheck className="w-4 h-4" />
                    已接入「{campusState.serverName}」（题库 {campusState.bankVersion}）
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-muted">
                    <WifiOff className="w-4 h-4" />
                    当前未连接校园网考场
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                {campusState?.connected && (
                  <button
                    type="button"
                    onClick={handleDisconnect}
                    disabled={connecting}
                    className="px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs font-semibold transition"
                  >
                    断开连接
                  </button>
                )}
                <button
                  type="submit"
                  disabled={connecting}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition shadow-sm"
                >
                  <Wifi className="w-3.5 h-3.5" />
                  <span>
                    {connecting
                      ? '正在连接…'
                      : campusState?.connected
                        ? '重新连接'
                        : '连接考场服务器'}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* Section 2: Local Compiler Environment Detection */}
        <section className="glass-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-primary">本机编译环境检测</h2>
                <p className="text-xs text-muted">
                  离线刷题与本地自测依赖本机 g++ / gcc / python 编译器
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadEnvAndConfig}
              disabled={detecting}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-subtle hover:bg-blue-600/15 text-secondary hover:text-primary border border-default text-xs font-medium transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${detecting ? 'animate-spin' : ''}`} />
              <span>重新检测</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(
              [
                { key: 'cpp' as const, label: 'C++ (g++)', desc: '推荐主力语言 (C++17)' },
                { key: 'c' as const, label: 'C (gcc)', desc: 'C11 标准编译器' },
                { key: 'py' as const, label: 'Python 3', desc: '脚本快速验证' },
              ] as const
            ).map(({ key, label, desc }) => {
              const info = envStatus?.[key];
              const found = Boolean(info?.found);
              return (
                <div
                  key={key}
                  className={`rounded-xl border p-4 space-y-2.5 ${
                    found
                      ? 'border-emerald-500/30 bg-emerald-500/[0.05]'
                      : 'border-rose-500/30 bg-rose-500/[0.05]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-primary">{label}</div>
                      <div className="text-[11px] text-muted">{desc}</div>
                    </div>
                    {found ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                    )}
                  </div>
                  <div className="text-xs font-mono text-secondary break-all">
                    {found ? info?.version || '已就绪' : '未检测到可执行文件'}
                  </div>
                  {info?.path && (
                    <div className="text-[11px] font-mono text-muted truncate" title={info.path}>
                      {info.path}
                    </div>
                  )}
                  {config && (
                    <div className="pt-1">
                      <label className="block text-[11px] text-muted mb-1">自定义命令 / 路径</label>
                      <input
                        type="text"
                        value={config.compilers[key]?.command || ''}
                        onChange={(e) => updateCompilerCommand(key, e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-default text-xs font-mono text-primary focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 3: UI Preferences & Workspace */}
        <section className="glass-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-violet-500/15 text-violet-400 flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-primary">界面与编辑器偏好</h2>
              <p className="text-xs text-muted">个性化代码编辑器字号、默认语言与明暗主题</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Theme */}
            <div className="rounded-xl border border-default bg-elevated/50 p-4 space-y-2.5">
              <div className="text-xs font-medium text-secondary">外观主题</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onThemeChange('dark')}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium border transition ${
                    theme === 'dark'
                      ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                      : 'bg-surface border-default text-secondary hover:text-primary'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>深色极客</span>
                </button>
                <button
                  type="button"
                  onClick={() => onThemeChange('light')}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium border transition ${
                    theme === 'light'
                      ? 'bg-blue-600/15 border-blue-500 text-blue-600'
                      : 'bg-surface border-default text-secondary hover:text-primary'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>浅色明亮</span>
                </button>
              </div>
            </div>

            {/* Default Language */}
            <div className="rounded-xl border border-default bg-elevated/50 p-4 space-y-2.5">
              <div className="text-xs font-medium text-secondary">默认刷题语言</div>
              <select
                value={config?.defaultLanguage || 'cpp'}
                onChange={(e) => {
                  if (!config) return;
                  setConfig({ ...config, defaultLanguage: e.target.value as LanguageId });
                }}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-default text-xs font-medium text-primary focus:outline-none focus:border-blue-500"
              >
                <option value="cpp">C++17 (g++)</option>
                <option value="c">C11 (gcc)</option>
                <option value="py">Python 3</option>
              </select>
            </div>

            {/* Font size */}
            <div className="rounded-xl border border-default bg-elevated/50 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-secondary">编辑器字号</span>
                <span className="font-mono font-semibold text-blue-400">{fontSize} px</span>
              </div>
              <input
                type="range"
                min={12}
                max={22}
                step={1}
                value={fontSize}
                onChange={(e) => onFontSizeChange(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>
          </div>

          {/* Syntax Highlighting Palette (Dark Mode) */}
          <div className="rounded-xl border border-default bg-elevated/50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-medium text-secondary">代码编辑器语法高亮配色（12 类语义分层 + 彩虹括号）</div>
                <div className="text-[11px] text-muted mt-0.5">
                  区分控制流、类型声明、STL 容器、函数调用、预处理指令、I/O 流、宏常量、成员属性与转义符；深色模式生效，浅色模式自动启用 Light+ 12 色方案
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {EDITOR_PALETTES.map((p) => {
                const active = editorPalette === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlePaletteSelect(p.id)}
                    className={`text-left rounded-xl border p-3 transition ${
                      active
                        ? 'bg-blue-600/15 border-blue-500 ring-1 ring-blue-500/40'
                        : 'bg-surface border-default hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-primary">{p.name}</span>
                      <div className="flex items-center gap-1">
                        {p.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-[11px] text-muted mt-1.5 leading-relaxed">{p.subtitle}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-default">
            <div className="text-xs text-muted space-y-0.5">
              <div>本地工作区：{appInfo?.workspaceDir || '—'}</div>
              <div>版本：v{appInfo?.version || '2.0.0'}</div>
            </div>
            <div className="flex items-center gap-2.5">
              {appInfo?.workspaceDir && (
                <button
                  type="button"
                  onClick={() => void window.dsaApi.openPathInExplorer(appInfo.workspaceDir)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-subtle hover:bg-blue-600/15 text-primary border border-default text-xs font-medium transition"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
                  <span>打开本地代码目录</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveConfig}
                disabled={savingConfig || !config}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition shadow-sm"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingConfig ? '保存中…' : '保存编译器与语言配置'}</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

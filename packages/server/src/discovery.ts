import * as dgram from 'dgram';
import * as os from 'os';

export const CAMPUS_DISCOVERY_PORT = 41234;
export const CAMPUS_DISCOVERY_MAGIC = 'DSA_CAMPUS_HUB_V1';
export const CAMPUS_DISCOVER_PROBE = 'DSA_CAMPUS_DISCOVER';

export interface DiscoveryBeaconPayload {
  magic: typeof CAMPUS_DISCOVERY_MAGIC;
  serverId: string;
  name: string;
  port: number;
  bankVersion: string;
  onlineCount: number;
  activeExamCount: number;
}

export function getLocalIPv4Addresses(): string[] {
  const interfaces = os.networkInterfaces();
  const primary: string[] = [];
  const linkLocal: string[] = [];
  const seen = new Set<string>();

  for (const entries of Object.values(interfaces)) {
    if (!entries) continue;
    for (const entry of entries) {
      const family = entry.family as string | number;
      if (family !== 'IPv4' && family !== 4) continue;
      if (entry.internal) continue;
      if (!entry.address || seen.has(entry.address)) continue;
      seen.add(entry.address);

      if (entry.address.startsWith('169.254.')) {
        linkLocal.push(entry.address);
      } else {
        primary.push(entry.address);
      }
    }
  }

  return primary.length > 0 ? primary : linkLocal;
}

function isDiscoverProbe(raw: Buffer): boolean {
  const text = raw.toString('utf8').trim();
  if (!text) return false;
  if (text === CAMPUS_DISCOVER_PROBE || text.startsWith(CAMPUS_DISCOVER_PROBE)) {
    return true;
  }
  if (text.startsWith('{')) {
    try {
      const parsed = JSON.parse(text) as Record<string, unknown>;
      return (
        parsed.magic === CAMPUS_DISCOVER_PROBE ||
        parsed.type === CAMPUS_DISCOVER_PROBE ||
        parsed.cmd === CAMPUS_DISCOVER_PROBE
      );
    } catch {
      return false;
    }
  }
  return false;
}

export class LanDiscoveryBroadcaster {
  private socket: dgram.Socket | null = null;
  private timer: NodeJS.Timeout | null = null;
  private running = false;

  constructor(
    private readonly getPayload: () => DiscoveryBeaconPayload,
    private readonly port: number = CAMPUS_DISCOVERY_PORT,
    private readonly intervalMs: number = 3000
  ) {}

  async start(): Promise<void> {
    if (this.running) return;
    this.running = true;

    await new Promise<void>((resolve) => {
      let settled = false;
      const done = () => {
        if (!settled) {
          settled = true;
          resolve();
        }
      };

      let sock: dgram.Socket;
      try {
        sock = dgram.createSocket({ type: 'udp4', reuseAddr: true });
      } catch (err) {
        console.warn(
          `[LanDiscoveryBroadcaster] Failed to create UDP socket: ${err instanceof Error ? err.message : String(err)}`
        );
        this.running = false;
        done();
        return;
      }

      this.socket = sock;

      sock.on('error', (err) => {
        console.warn(
          `[LanDiscoveryBroadcaster] UDP discovery error (non-fatal): ${err.message}`
        );
        this.cleanupSocket();
        done();
      });

      sock.on('message', (msg, rinfo) => {
        if (!this.running || !this.socket) return;
        if (!isDiscoverProbe(msg)) return;
        this.sendBeacon(rinfo.address, rinfo.port);
      });

      try {
        sock.bind(this.port, () => {
          if (!this.running || !this.socket) {
            done();
            return;
          }
          try {
            sock.setBroadcast(true);
          } catch (err) {
            console.warn(
              `[LanDiscoveryBroadcaster] setBroadcast failed (non-fatal): ${err instanceof Error ? err.message : String(err)}`
            );
          }

          this.broadcastBeacon();
          this.timer = setInterval(() => {
            this.broadcastBeacon();
          }, this.intervalMs);
          done();
        });
      } catch (err) {
        console.warn(
          `[LanDiscoveryBroadcaster] UDP bind(${this.port}) failed (non-fatal): ${err instanceof Error ? err.message : String(err)}`
        );
        this.cleanupSocket();
        done();
      }
    });
  }

  async stop(): Promise<void> {
    this.running = false;
    this.cleanupSocket();
  }

  private broadcastBeacon(): void {
    this.sendBeacon('255.255.255.255', this.port);
  }

  private sendBeacon(targetAddress: string, targetPort: number): void {
    if (!this.socket || !this.running) return;
    try {
      const payload = this.getPayload();
      const buf = Buffer.from(JSON.stringify(payload), 'utf8');
      this.socket.send(buf, 0, buf.length, targetPort, targetAddress, (err) => {
        if (err) {
          // Ignore transient broadcast failures (e.g. firewall / disconnected NIC)
        }
      });
    } catch {
      // Non-fatal
    }
  }

  private cleanupSocket(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.socket) {
      const sock = this.socket;
      this.socket = null;
      try {
        sock.close();
      } catch {
        // ignore
      }
    }
  }
}

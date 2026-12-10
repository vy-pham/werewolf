import type { RoomView, VoiceJoinInfo } from '@werewolf/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setupLobby, startMongo, startServer, stopMongo, type TestServer } from './helpers';

// A deployment without LiveKit (no LIVEKIT_* env vars): voice and captions can never be turned on.
let server: TestServer;

beforeAll(async () => {
  server = await startServer(await startMongo(), undefined, { withVoice: false });
});

afterAll(async () => {
  await server.close();
  await stopMongo();
});

describe('server without voice', () => {
  it('creates rooms with voice and captions off and keeps them off', async () => {
    const { host, clients } = await setupLobby(server, 2);
    expect(host.room?.settings.voice).toBe(false);
    expect(host.room?.settings.captions).toBe(false);

    const updated = await host.call<RoomView>('room:updateSettings', {
      voice: true,
      captions: true,
    });
    expect(updated.settings.voice).toBe(false);
    expect(updated.settings.captions).toBe(false);

    const info = await host.call<VoiceJoinInfo>('voice:join', {});
    expect(info.enabled).toBe(false);
    expect(info.connections).toEqual([]);
    for (const c of clients) c.close();
  });
});

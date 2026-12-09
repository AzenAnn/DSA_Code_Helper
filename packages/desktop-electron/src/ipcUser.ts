import { BrowserWindow, ipcMain } from 'electron';
import type { CampusWsMessage, DsaEngine } from '@dsa/core';
import {
  CampusClient,
  type CampusConnectParams,
  type CampusConnectionState,
  type CampusSubmitExamParams,
} from './campusClient';

export interface UserIpcHandle {
  client: CampusClient;
  dispose: () => Promise<void>;
}

export function registerUserIpc(
  engine: DsaEngine,
  getWindow: () => BrowserWindow | null
): UserIpcHandle {
  const client = new CampusClient();

  const sendToRenderer = (channel: string, payload: unknown) => {
    const win = getWindow();
    if (win && !win.isDestroyed() && !win.webContents.isDestroyed()) {
      win.webContents.send(channel, payload);
    }
  };

  const onEvent = (msg: CampusWsMessage) => sendToRenderer('dsa:campusEvent', msg);
  const onState = (state: CampusConnectionState) => sendToRenderer('dsa:campusState', state);

  client.on('event', onEvent);
  client.on('state', onState);

  ipcMain.handle('campus:discover', async () => {
    return client.discover();
  });

  ipcMain.handle('campus:getState', async () => {
    return client.getState();
  });

  ipcMain.handle('campus:connect', async (_event, params: CampusConnectParams) => {
    return client.connect(params);
  });

  ipcMain.handle('campus:disconnect', async () => {
    return client.disconnect();
  });

  ipcMain.handle('campus:listExams', async () => {
    return client.listExams();
  });

  ipcMain.handle('campus:listNotices', async () => {
    return client.listNotices();
  });

  ipcMain.handle('campus:getExamPaper', async (_event, examId: string, passcode?: string) => {
    return client.getExamPaper(examId, passcode);
  });

  ipcMain.handle('campus:submitExam', async (_event, params: CampusSubmitExamParams) => {
    return client.submitExam(params);
  });

  ipcMain.handle('campus:getMySubmissions', async (_event, examId: string) => {
    return client.getMySubmissions(examId);
  });

  ipcMain.handle('campus:getLeaderboard', async (_event, examId: string) => {
    return client.getLeaderboard(examId);
  });

  ipcMain.handle('campus:syncBank', async () => {
    return client.syncBankFromCampus(engine);
  });

  return {
    client,
    dispose: async () => {
      client.off('event', onEvent);
      client.off('state', onState);
      await client.disconnect();
    },
  };
}

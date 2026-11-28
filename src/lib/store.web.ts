// src/lib/store.web.ts
// Lightweight localStorage-backed fallback for browser UI preview and development.

export interface MessageRecord {
  id: string;
  peer_id: string;
  sender: string;
  content: string;
  timestamp: number;
  status: 'pending' | 'relayed' | 'delivered';
}

const STORAGE_KEY_MESSAGES = 'echo_web_messages';
const STORAGE_KEY_NAME = 'echo_web_display_name';
const STORAGE_KEY_ROOMS = 'echo_web_saved_rooms';

function getStoredMessages(): MessageRecord[] {
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY_MESSAGES) : null;
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setStoredMessages(messages: MessageRecord[]): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
    }
  } catch {}
}

export function resetDatabase(): void {}

export async function wipeLocalData(): Promise<void> {
    if (typeof window !== 'undefined') {
        window.localStorage.removeItem(STORAGE_KEY_MESSAGES);
        window.localStorage.removeItem(STORAGE_KEY_NAME);
        window.localStorage.removeItem(STORAGE_KEY_ROOMS);
    }
}

export async function getDatabase(): Promise<any> {
  return null;
}

export async function insertMessage(msg: MessageRecord): Promise<void> {
  const current = getStoredMessages().filter((m) => m.id !== msg.id);
  current.unshift(msg);
  setStoredMessages(current);
}

export async function getMessagesForPeer(peerId: string): Promise<MessageRecord[]> {
  const clean = peerId.trim().toLowerCase().replace(/^#+/, '');
  const withHash = `#${clean}`;
  return getStoredMessages().filter(
    (m) =>
      (m.peer_id === peerId || m.peer_id === clean || m.peer_id === withHash) &&
      !m.id.endsWith('_hash')
  );
}

export async function updateMessageStatus(
  id: string,
  status: 'pending' | 'relayed' | 'delivered'
): Promise<void> {
  const current = getStoredMessages().map((m) =>
    m.id === id ? { ...m, status } : m
  );
  setStoredMessages(current);
}

export async function saveDisplayName(name: string): Promise<void> {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY_NAME, name.trim());
    }
  } catch {}
}

export async function getDisplayName(): Promise<string> {
  try {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem(STORAGE_KEY_NAME) || 'Anonymous';
    }
    return 'Anonymous';
  } catch {
    return 'Anonymous';
  }
}

export async function getSavedRooms(): Promise<string[]> {
  try {
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem(STORAGE_KEY_ROOMS);
      return raw ? JSON.parse(raw) : [];
    }
    return [];
  } catch {
    return [];
  }
}

export async function saveRoom(name: string): Promise<void> {
  const clean = name.trim().toLowerCase().replace(/^#+/, '');
  if (!clean || clean === 'global_mesh_room') return;
  const rooms = await getSavedRooms();
  if (!rooms.includes(clean)) {
    rooms.push(clean);
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY_ROOMS, JSON.stringify(rooms));
      }
    } catch {}
  }
}

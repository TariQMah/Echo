import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';

vi.mock('expo-sqlite', () => ({
    openDatabaseAsync: vi.fn(),
    deleteDatabaseAsync: vi.fn(),
}));

import * as SQLite from 'expo-sqlite';
import { getDatabase, wipeLocalData, resetDatabase } from '../store';

describe('wipeLocalData', () => {
    const mockDb = {
        execAsync: vi.fn().mockResolvedValue(undefined),
        closeAsync: vi.fn().mockResolvedValue(undefined),
    };

    beforeEach(() => {
        vi.clearAllMocks();
        resetDatabase();
        vi.mocked(SQLite.openDatabaseAsync).mockResolvedValue(mockDb as never);
        vi.mocked(SQLite.deleteDatabaseAsync).mockResolvedValue(undefined);
    });

    afterEach(() => {
        resetDatabase();
    });

    it('closes the open database and deletes the database file', async () => {
        await getDatabase();
        expect(SQLite.openDatabaseAsync).toHaveBeenCalledWith('echo.db');

        await wipeLocalData();

        expect(mockDb.closeAsync).toHaveBeenCalledTimes(1);
        expect(SQLite.deleteDatabaseAsync).toHaveBeenCalledWith('echo.db');
    });

    it('does not try to close a database that was never opened', async () => {
        await wipeLocalData();

        expect(mockDb.closeAsync).not.toHaveBeenCalled();
        expect(SQLite.deleteDatabaseAsync).toHaveBeenCalledWith('echo.db');
    });

    it('re-opens a fresh database after a wipe', async () => {
        await getDatabase();
        await wipeLocalData();
        await getDatabase();

        expect(SQLite.openDatabaseAsync).toHaveBeenCalledTimes(2);
    });
});

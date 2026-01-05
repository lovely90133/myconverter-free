import fs from 'fs';
import path from 'path';
import { app } from 'electron';
import os from 'os';

// Determine desktop path dynamically
const homeDir = app ? app.getPath('home') : os.homedir();
// Use a fixed path in the project root that we know exists and we can access
// In production, this might be near the executable or we can just try the user's home folder again but simpler.
// Let's try the Drive Desktop 1 folder explicitly since we know it exists for this user context
const logPath = 'C:\\Users\\ganga\\OneDrive\\Desktop\\1\\electron-app\\converter_debug.log';

export function log(message) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n`;
    try {
        fs.appendFileSync(logPath, logMessage);
    } catch (e) {
        console.error('Failed to write to log file:', e);
    }
}

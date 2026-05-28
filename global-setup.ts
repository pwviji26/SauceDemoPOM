import type { FullConfig } from '@playwright/test';
import fs from 'fs';
import path from 'path';

async function globalSetup(_config: FullConfig) {
  const dataPath = path.resolve(__dirname, 'data', 'testData.json');
  if (!fs.existsSync(dataPath)) {
    throw new Error(`Missing test data file: ${dataPath}`);
  }

  const raw = fs.readFileSync(dataPath, 'utf-8');
  const data = JSON.parse(raw);
  if (!data?.baseUrl) {
    throw new Error('testData.json must include baseUrl');
  }

  console.log(`Global setup verified JSON input file: ${dataPath}`);
}

export default globalSetup;

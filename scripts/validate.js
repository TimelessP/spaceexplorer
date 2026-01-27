#!/usr/bin/env node

/**
 * Build script
 * Generates version.js from package.json
 * Validates all source files are present and readable
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

// Read package.json
const packageJson = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8')
);

// Generate version.js
const versionJsContent = `/**
 * Auto-generated version file
 * DO NOT EDIT - Generated from package.json by npm run validate
 */

export const VERSION = '${packageJson.version}';
export const APP_NAME = '${packageJson.name}';
export const DESCRIPTION = '${packageJson.description}';
`;

const versionJsPath = path.join(rootDir, 'js', 'version.js');
fs.writeFileSync(versionJsPath, versionJsContent, 'utf8');
console.log(`✅ Generated version.js (v${packageJson.version})`);


// Validate key files exist
const requiredFiles = [
  'index.html',
  'js/app.js',
  'js/config.js',
  'js/core/EventBus.js',
  'js/input/InputMapper.js',
  'js/ui/MenuController.js',
  'js/ui/ModalManager.js',
  'css/variables.css',
  'css/base.css',
  'css/layout.css',
  'css/components.css',
  'css/responsive.css'
];

let allFilesExist = true;
for (const file of requiredFiles) {
  const filePath = path.join(rootDir, file);
  if (!fs.existsSync(filePath)) {
    console.error(`❌ Missing required file: ${file}`);
    allFilesExist = false;
  }
}

if (!allFilesExist) {
  process.exit(1);
}

console.log(`✅ Validation passed - All required files present`);
process.exit(0);

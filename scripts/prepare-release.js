#!/usr/bin/env node
/**
 * Release staging script for DSA_Code_Helper Desktop executables.
 *
 * Usage:
 *   node scripts/prepare-release.js user   -> prepares staged-bank-user/ (STRIPS ALL editorial/ folders!)
 *   node scripts/prepare-release.js admin  -> prepares staged-bank-admin/ (PRIVATE ADMIN BUILD ONLY!)
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { generateIcons } = require('./gen-icons');

const REPO_ROOT = path.resolve(__dirname, '..');
const BANK_SRC = path.join(REPO_ROOT, 'bank');
const ELECTRON_DIR = path.join(REPO_ROOT, 'packages', 'desktop-electron');

const JUNK_NAMES = new Set(['.ds_store', 'thumbs.db']);
const JUNK_EXTS = new Set(['.exe', '.o', '.obj', '.pyc']);

function shouldSkipEntry(name, isDir, stripEditorial) {
  const lower = name.toLowerCase();
  if (JUNK_NAMES.has(lower)) return true;
  if (isDir) {
    if (lower === '__pycache__') return true;
    if (stripEditorial && lower === 'editorial') return true;
    return false;
  }
  if (lower === 'a.out') return true;
  const ext = path.extname(lower);
  if (JUNK_EXTS.has(ext)) return true;
  return false;
}

function copyFilteredDir(srcDir, destDir, stripEditorial, stats) {
  fs.mkdirSync(destDir, { recursive: true });
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (shouldSkipEntry(entry.name, entry.isDirectory(), stripEditorial)) {
      if (entry.isDirectory() && entry.name.toLowerCase() === 'editorial') {
        stats.strippedEditorialDirs++;
      }
      continue;
    }
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyFilteredDir(srcPath, destPath, stripEditorial, stats);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
      stats.copiedFiles++;
    }
  }
}

function assertNoEditorialPresent(rootDir) {
  const found = [];
  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        const full = path.join(dir, entry.name);
        if (entry.name.toLowerCase() === 'editorial') {
          found.push(full);
        } else {
          walk(full);
        }
      }
    }
  }
  walk(rootDir);
  if (found.length > 0) {
    throw new Error(
      `SECURITY ABORT: editorial/ folders detected in student staged bank:\n${found.join('\n')}`
    );
  }
}

function removeDirSync(targetDir) {
  if (!fs.existsSync(targetDir)) return;
  if (typeof fs.rmSync === 'function') {
    fs.rmSync(targetDir, { recursive: true, force: true });
    return;
  }
  fs.rmdirSync(targetDir, { recursive: true });
}

function main() {
  const target = (process.argv[2] || '').trim().toLowerCase();
  if (target !== 'user' && target !== 'admin') {
    console.error('Usage: node scripts/prepare-release.js <user|admin>');
    process.exit(1);
  }

  if (!fs.existsSync(BANK_SRC)) {
    console.error(`Error: bank directory not found at ${BANK_SRC}`);
    process.exit(1);
  }

  // 1. Ensure icons (.png + .ico) exist
  console.log('[prepare-release] Generating application icons...');
  generateIcons(REPO_ROOT);

  // 2. Stage problem bank
  const isUser = target === 'user';
  const stagedDir = path.join(ELECTRON_DIR, isUser ? 'staged-bank-user' : 'staged-bank-admin');

  removeDirSync(stagedDir);
  const stats = { copiedFiles: 0, strippedEditorialDirs: 0 };
  copyFilteredDir(BANK_SRC, stagedDir, isUser, stats);

  if (isUser) {
    assertNoEditorialPresent(stagedDir);
    console.log(`[prepare-release] USER staged bank ready: ${stagedDir}`);
    console.log(
      `[prepare-release] Copied ${stats.copiedFiles} files; strictly stripped ${stats.strippedEditorialDirs} editorial/ directories.`
    );
    console.log('[prepare-release] Verified: ZERO editorial/ folders in DSA-User.exe resources.');
  } else {
    console.log(`[prepare-release] ADMIN staged bank ready: ${stagedDir}`);
    console.log(`[prepare-release] Copied ${stats.copiedFiles} files (full bank with editorials).`);
    console.log('');
    console.log('========================================================================');
    console.log('⚠️ PRIVATE ADMIN BUILD -> release-admin/ (严禁上传至公开 GitHub Release!)');
    console.log('========================================================================');
    console.log('');
  }
}

main();

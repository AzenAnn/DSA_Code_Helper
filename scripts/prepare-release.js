#!/usr/bin/env node
/**
 * Release staging script for DSA_Code_Helper Desktop executables.
 * Packs bank into a single `staged-bank-<mode>.tar.gz` archive so NSIS Portable
 * unpacks 1 file (~2s) instead of 9,000+ loose files (~150s on Windows Defender)!
 *
 * Usage:
 *   node scripts/prepare-release.js user   -> stages staged-bank-user.tar.gz (STRIPS ALL editorial/ folders!)
 *   node scripts/prepare-release.js admin  -> stages staged-bank-admin.tar.gz (PRIVATE ADMIN BUILD ONLY!)
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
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

function removePathSync(targetPath) {
  if (!fs.existsSync(targetPath)) return;
  fs.rmSync(targetPath, { recursive: true, force: true });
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

  console.log('[prepare-release] Generating application icons...');
  generateIcons(REPO_ROOT);

  const isUser = target === 'user';
  const stagedDir = path.join(ELECTRON_DIR, isUser ? 'staged-bank-user' : 'staged-bank-admin');
  const archivePath = path.join(ELECTRON_DIR, isUser ? 'staged-bank-user.tar.gz' : 'staged-bank-admin.tar.gz');
  const metaPath = path.join(ELECTRON_DIR, isUser ? 'staged-bank-user-meta.json' : 'staged-bank-admin-meta.json');

  removePathSync(stagedDir);
  removePathSync(archivePath);
  removePathSync(metaPath);

  const stats = { copiedFiles: 0, strippedEditorialDirs: 0 };
  copyFilteredDir(BANK_SRC, stagedDir, isUser, stats);

  if (isUser) {
    assertNoEditorialPresent(stagedDir);
    console.log(
      `[prepare-release] USER staged bank filtered: ${stats.copiedFiles} files; strictly stripped ${stats.strippedEditorialDirs} editorial/ directories.`
    );
    console.log('[prepare-release] Verified: ZERO editorial/ folders in DSA-User.exe resources.');
  } else {
    console.log(`[prepare-release] ADMIN staged bank filtered: ${stats.copiedFiles} files (full bank with editorials).`);
    console.log('');
    console.log('========================================================================');
    console.log('⚠️ PRIVATE ADMIN BUILD -> release-admin/ (严禁上传至公开 GitHub Release!)');
    console.log('========================================================================');
    console.log('');
  }

  // Read bank_version from manifest.json
  let bankVersion = '3.0.0';
  let problemCount = 0;
  try {
    const m = JSON.parse(fs.readFileSync(path.join(stagedDir, 'manifest.json'), 'utf8'));
    if (m.bank_version) bankVersion = String(m.bank_version);
    if (m.problems && typeof m.problems === 'object') problemCount = Object.keys(m.problems).length;
  } catch {
    // fallback
  }

  console.log(`[prepare-release] Archiving ${stats.copiedFiles} files into single ${path.basename(archivePath)}...`);
  const tarExe = process.platform === 'win32' ? 'tar.exe' : 'tar';
  execFileSync(tarExe, ['-czf', archivePath, '-C', stagedDir, '.'], { stdio: 'inherit' });

  const archiveSizeMB = (fs.statSync(archivePath).size / (1024 * 1024)).toFixed(2);
  const meta = {
    bank_version: bankVersion,
    mode: target,
    problem_count: problemCount,
    file_count: stats.copiedFiles,
    built_at: new Date().toISOString(),
  };
  fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');

  // Remove loose staging directory so electron-builder never touches 9,000 loose files
  removePathSync(stagedDir);
  console.log(`[prepare-release] Archive ready: ${archivePath} (${archiveSizeMB} MB, v${bankVersion}, ${problemCount} problems)`);
}

main();

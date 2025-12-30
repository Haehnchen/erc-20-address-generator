# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an Ethereum vanity address generator that uses Node.js worker threads to search for addresses with repeating character patterns. The application runs indefinitely, generating random wallets and checking them against pattern criteria.

## Running the Application

```bash
npm install
npm start  # or: node index.js
```

The application runs continuously and outputs matching addresses to both console and `results.txt`.

## Architecture

**Single-File Design**: The entire application lives in `index.js` which contains both main thread and worker thread code, distinguished by `isMainThread` check.

**Main Thread (lines 11-49)**:
- Spawns one worker per CPU core using `Worker(__filename)`
- Aggregates statistics from all workers via message passing
- Handles console output and file writing to `results.txt`
- Reports performance metrics every 15 seconds

**Worker Threads (lines 50-105)**:
- Each worker runs an infinite loop generating random wallets using `ethers.Wallet.createRandom()`
- Pattern matching happens in `checkAddress()` function (lines 56-80)
- Workers send two message types to main thread:
  - `{type: 'stats', ...}` - sent every 1000 attempts for performance tracking
  - `{address, mnemonic, privateKey}` - sent when a pattern match is found

## Pattern Matching Logic

The `checkAddress()` function checks for these patterns (case-insensitive):
- First 5 characters equal: `0xaaaaa...`
- First 3 = last 3: `0xaaa...aaa`
- First 4 = last 4: `0xaaaa...aaaa`

Note: The "first 4 equal" pattern (line 65) is commented out.

## Output Format

Results are appended to `results.txt` with format:
```
[ISO-8601-timestamp] address | mnemonic phrase | privateKey
```

## Security Considerations

- `results.txt` contains real private keys and mnemonics - this file MUST be in `.gitignore`
- Never commit or share the contents of `results.txt`
- When showing examples in documentation, always truncate addresses/keys/mnemonics with "..."

## Modifying Pattern Matching

To change what patterns are searched for, modify the `checkAddress()` function in the worker thread section. The function receives a full Ethereum address and should return a boolean.

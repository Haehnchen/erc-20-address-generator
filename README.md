# ERC-20 Vanity Address Generator

A Ethereum vanity address generator that uses multi-threading to find addresses with repeating patterns.

## Description

This tool generates random Ethereum wallet addresses and searches for "vanity addresses" - addresses that contain specific patterns such as:

- **First 5 characters equal** (e.g., `0xaaaaa...`)
- **First 3 characters match last 3 characters** (e.g., `0xaaa...aaa`)
- **First 4 characters match last 4 characters** (e.g., `0xaaaa...aaaa`)

The generator utilizes all available CPU cores to maximize search speed, generating thousands of addresses per second.

## Installation

```bash
npm install
```

## Usage

```bash
node index.js
```

The program will automatically:
- Detect the number of CPU cores available
- Spawn worker threads for parallel processing
- Display performance statistics every 15 seconds
- Save matching addresses to `results.txt`

## Console Output

When running, you'll see output like this:

```
🔎 Searching for addresses (8 threads)
⚡ 12453 addr/s
⚡ 12789 addr/s
[2025-12-30T10:09:45.387Z] 0x00009AC9...5ea377 | gaze they aware ... miss silk | 0x42e30956...6e8eed86
⚡ 13021 addr/s
[2025-12-30T10:10:14.932Z] 0xaaAA26a3...B31fEc | palace genre exchange ... police detail | 0x1187d6f3...b15a6994
```

**Output explanation:**
- First line shows the number of worker threads (one per CPU core)
- Performance updates (`⚡`) show addresses generated per second
- When a matching address is found, it displays:
  - Timestamp
  - Ethereum address
  - 12-word mnemonic phrase
  - Private key

## File Output

Matching addresses are saved to `results.txt` in the following format:

```
[2025-12-30T10:09:45.387Z] 0x00009AC9...5ea377 | gaze they aware ... miss silk | 0x42e30956...6e8eed86
[2025-12-30T10:09:53.704Z] 0xffff863C...f43a4a | motion print sing ... teach inhale | 0x163f0569...f3656fec
[2025-12-30T10:10:14.932Z] 0xaaAA26a3...B31fEc | palace genre exchange ... police detail | 0x1187d6f3...b15a6994
```

Each line contains:
1. **Timestamp** - ISO 8601 format
2. **Address** - Ethereum wallet address (with pattern)
3. **Mnemonic** - 12-word recovery phrase
4. **Private Key** - Hexadecimal private key

## Security Warning

This tool generates real Ethereum wallets with private keys. Keep the `results.txt` file secure and never share your private keys or mnemonic phrases with anyone.

## Requirements

- Node.js 20.0 or higher
- Multi-core CPU recommended for better performance

## Dependencies

- `ethers` - Ethereum wallet library

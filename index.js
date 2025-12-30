const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const { ethers } = require('ethers');
const os = require('os');
const fs = require('fs');
const path = require('path');

// Configuration
const OUTPUT_FILE = path.join(__dirname, 'results.txt');

// Main Thread
if (isMainThread) {
    console.log(`🔎 Searching for addresses (${os.cpus().length} threads)`);

    const threadStats = {};
    const startTime = Date.now();

    for (let i = 0; i < os.cpus().length; i++) {
        threadStats[i] = 0;

        const worker = new Worker(__filename, {
            workerData: {
                threadId: i
            }
        });

        worker.on('message', (msg) => {
            if (msg.type === 'stats') {
                threadStats[msg.threadId] = msg.attempts;
            } else {
                const data = `[${new Date().toISOString()}] ${msg.address} | ${msg.mnemonic} | ${msg.privateKey}`;
                console.log(data);
                fs.appendFileSync(OUTPUT_FILE, data + '\n');
            }
        });

        worker.on('error', (err) => {
            console.error(`❌ Worker error (Thread ${i}):`, err);
        });
    }

    // Output every 15 seconds
    setInterval(() => {
        const totalAttempts = Object.values(threadStats).reduce((sum, val) => sum + val, 0);
        const elapsedSeconds = (Date.now() - startTime) / 1000;
        const speed = Math.floor(totalAttempts / elapsedSeconds);
        console.log(`⚡ ${speed} addr/s`);
    }, 15000);

}
// Worker Thread
else {
    const { threadId } = workerData;
    let attempts = 0;
    const startTime = Date.now();

    const checkAddress = (addr) => {
        const a = addr.toLowerCase();

        const s2 = a[2], s3 = a[3], s4 = a[4], s5 = a[5], s6 = a[6];
        const l = a.length;
        const e4 = a[l - 4], e3 = a[l - 3], e2 = a[l - 2], e1 = a[l - 1];

        return (
            // First 4 equal (aaaa)
            // s2 === s3 && s3 === s4 && s4 === s5 ||

            // First 5 equal (aaaaa)
            s2 === s3 && s3 === s4 && s4 === s5 && s5 === s6 ||

            // First 3 == last 3
            s2 === s3 && s3 === s4 &&
            e3 === e2 && e2 === e1 &&
            s2 === e3 && s3 === e2 && s4 === e1 ||

            // First 4 == last 4
            s2 === s3 && s3 === s4 && s4 === s5 &&
            e4 === e3 && e3 === e2 && e2 === e1 &&
            s2 === e4 && s3 === e3 && s4 === e2 && s5 === e1
        );
    };

    (async () => {
        while (true) {
            const wallet = ethers.Wallet.createRandom();
            const mnemonic = wallet.mnemonic.phrase;

            if (checkAddress(wallet.address)) {
                parentPort.postMessage({
                    mnemonic,
                    address: wallet.address,
                    privateKey: wallet.privateKey
                });
            }

            attempts++;
            if (attempts % 1000 === 0) {
                parentPort.postMessage({
                    type: 'stats',
                    threadId: threadId,
                    attempts: attempts
                });
            }
        }
    })();
}


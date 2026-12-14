
const test = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');

const port = 3100;
const baseUrl = `http://127.0.0.1:${port}`;

let server;

test.before(async () => {
    server = spawn(process.execPath, ['server.js'], {
        env: { ...process.env, PORT: String(port) },
        stdio: 'ignore'
    });

    let ready = false;

    for (let i = 0; i < 30; i++) {
        try {
            const response = await fetch(baseUrl);
            if (response.ok) {
                ready = true;
                break;
            }
        } catch (error) {
            await new Promise(resolve => setTimeout(resolve, 500));
        }
    }

    assert.ok(ready, 'BMI application failed to start');
});

test.after(() => {
    if (server) server.kill();
});

test('Homepage should load successfully', async () => {
    const response = await fetch(baseUrl);

    assert.strictEqual(response.status, 200);

    const body = await response.text();
    assert.ok(body.includes('BMI-Calculator'));
});

test('BMI chart page should load successfully', async () => {
    const response = await fetch(`${baseUrl}/chart`);

    assert.strictEqual(response.status, 200);
});

test('BMI calculation should return the correct result', async () => {
    const response = await fetch(baseUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
            weight: '70',
            height: '1.75'
        })
    });

    assert.strictEqual(response.status, 200);

    const body = await response.text();

    assert.ok(body.includes('22.86'));
});

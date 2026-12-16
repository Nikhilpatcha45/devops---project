const test = require('node:test');
const assert = require('node:assert');
const server = require('./server');

test('health and home page work', async () => {
    await new Promise((resolve) => server.listen(0, resolve));
    const base = `http://localhost:${server.address().port}`;

    const health = await fetch(`${base}/health`);
    assert.strictEqual(health.status, 200);

    const home = await fetch(base);
    assert.match(await home.text(), /Hello DevOps/);

    server.close();
});
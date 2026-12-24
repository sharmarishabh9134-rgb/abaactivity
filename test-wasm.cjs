const fs = require('node:fs');
const assert = require('node:assert/strict');
(async () => {
    const bytes = fs.readFileSync(__dirname + '/route.wasm');
    const { instance: { exports: w } } = await WebAssembly.instantiate(bytes, {});
    const memory = new Int32Array(w.memory.buffer);
    function route(g, need) {
        for (let i = 0; i < g.length; i++) {
            memory.set(g[i], w.graph_ptr()/4 + i*20);
            memory[w.need_ptr()/4+i] = need[i];
        }
        const status = w.calculate(g.length);
        return {status, total:w.get_total(), route:Array.from(memory.subarray(w.route_ptr()/4,w.route_ptr()/4+w.get_route_length()))};
    }
    const sample = [[0,4,2,0,0],[4,0,1,5,0],[2,1,0,8,10],[0,5,8,0,2],[0,0,10,2,0]];
    assert.deepEqual(route(sample,[0,1,1,1,1]),{status:0,total:20,route:[0,2,1,3,4,3,1,2,0]});
    assert.deepEqual(route(sample,[0,0,0,0,0]),{status:0,total:0,route:[0]});
    assert.deepEqual(route([[0,3],[3,0]],[0,1]),{status:0,total:6,route:[0,1,0]});
    assert.equal(route([[0,3],[0,0]],[0,1]).status,2);
    assert.equal(route([[0,0],[0,0]],[0,1]).status,2);
    assert.equal(route([[0,-1],[1,0]],[0,1]).status,1);
    console.log('All 6 WebAssembly route tests passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });

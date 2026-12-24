const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const path = require('node:path');
(async () => {
    const fields = { n:{value:'5'}, build:{}, run:{}, result:{} };
    for (const id of ['matrix','points']) {
        let html = '';
        fields[id] = { get innerHTML(){return html}, set innerHTML(value){
            html = value;
            for (const match of html.matchAll(/<input[^>]*id="([^"]+)"[^>]*>/g)) {
                const tag = match[0], id = match[1];
                fields[id] = tag.includes('checkbox') ? {checked:tag.includes('checked')} : {value:(tag.match(/value="([^"]*)"/)||[])[1]};
            }
        }};
    }
    const requests = [];
    const context = { document:{baseURI:'https://example.test/abaactivity/',getElementById:id=>fields[id]}, URL, WebAssembly,
        fetch: async url => {
            requests.push(String(url));
            assert.equal(String(url),'https://example.test/abaactivity/route.wasm');
            return {ok:true,arrayBuffer:async()=>fs.readFileSync(path.join(__dirname,'route.wasm'))};
        }
    };
    vm.runInNewContext(fs.readFileSync(path.join(__dirname,'script.js'),'utf8'),context);
    await fields.run.onclick();
    assert.equal(fields.result.textContent,'Route: 0 -> 2 -> 1 -> 3 -> 4 -> 3 -> 1 -> 2 -> 0\nTotal distance: 20 km');
    for(let i=1;i<5;i++) fields['p'+i].checked=false;
    await fields.run.onclick();
    assert.equal(fields.result.textContent,'Route: 0\nTotal distance: 0 km');
    fields.n.value='2';fields.build.onclick();await fields.run.onclick();
    assert.match(fields.result.textContent,/Unreachable/);
    fields.g0_1.value='3';fields.g1_0.value='3';await fields.run.onclick();
    assert.equal(fields.result.textContent,'Route: 0 -> 1 -> 0\nTotal distance: 6 km');
    fields.n.value='30';context.alert=()=>{};fields.build.onclick();await fields.run.onclick();
    assert.match(fields.result.textContent,/6 km/);
    assert.equal(requests.length,1);
    console.log('Frontend/WASM integration passed: default, empty, disconnected, custom and invalid-size cases. Correct relative URL; no /route API.');
})().catch(e=>{console.error(e);process.exitCode=1});

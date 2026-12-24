const $=id=>document.getElementById(id);let n=5;const sample=[[0,4,2,0,0],[4,0,1,5,0],[2,1,0,8,10],[0,5,8,0,2],[0,0,10,2,0]];
function build(demo=false){const count=Number($('n').value);if(!Number.isInteger(count)||count<2||count>20){alert('Choose 2–20 locations');return;}n=count;let s='<table><tr><th>From / To</th>';for(let j=0;j<n;j++)s+=`<th>${j}</th>`;s+='</tr>';for(let i=0;i<n;i++){s+=`<tr><th>${i}</th>`;for(let j=0;j<n;j++)s+=`<td><input aria-label="Distance ${i} to ${j}" type="number" min="0" max="100000" id="g${i}_${j}" value="${demo?sample[i][j]:0}" ${i===j?'disabled':''}></td>`;s+='</tr>';}$('matrix').innerHTML=s+'</table>';$('points').innerHTML=Array.from({length:n-1},(_,i)=>`<label><input type="checkbox" id="p${i+1}" checked> Point ${i+1}</label>`).join('');}

// The browser only copies input/output. All route calculations run in compiled C.
let enginePromise;
function loadEngine() {
    if (!enginePromise) {
        enginePromise = fetch(new URL('route.wasm', document.baseURI))
            .then(response => {
                if (!response.ok) throw new Error('WebAssembly file could not be loaded (HTTP ' + response.status + ').');
                return response.arrayBuffer();
            })
            .then(bytes => WebAssembly.instantiate(bytes, {}))
            .then(result => result.instance.exports)
            .catch(error => { enginePromise = undefined; throw error; });
    }
    return enginePromise;
}
$('build').onclick = () => build();
$('run').onclick = async () => {
    const button = $('run');
    button.disabled = true;
    $('result').textContent = 'Calculating route...';
    try {
        const count = n;
        const graph = Array.from({length:count}, (_,i) => Array.from({length:count}, (_,j) => Number($(`g${i}_${j}`).value)));
        const need = [0, ...Array.from({length:count-1}, (_,i) => Number($(`p${i+1}`).checked))];
        if (graph.some(row => row.some(x => !Number.isInteger(x) || x < 0 || x > 100000)))
            throw new Error('Enter valid whole-number road distances (0–100000).');
        const wasm = await loadEngine();
        const memory = new Int32Array(wasm.memory.buffer);
        const graphOffset = wasm.graph_ptr() / 4;
        const needOffset = wasm.need_ptr() / 4;
        for (let i = 0; i < count; i++) {
            memory.set(graph[i], graphOffset + i * 20);
            memory[needOffset + i] = need[i];
        }
        const status = wasm.calculate(count);
        if (status === 2) throw new Error('Unreachable collection location or depot. Check the road distances.');
        if (status !== 0) throw new Error('Invalid graph input.');
        const routeOffset = wasm.route_ptr() / 4;
        const route = Array.from(memory.subarray(routeOffset, routeOffset + wasm.get_route_length()));
        $('result').textContent = 'Route: ' + route.join(' -> ') + '\nTotal distance: ' + wasm.get_total() + ' km';
    } catch (error) {
        $('result').textContent = 'Error: ' + error.message;
    } finally {
        button.disabled = false;
    }
};
build(true);

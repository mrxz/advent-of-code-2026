const input = [
    /* Insert AoC day 6 input here */
    "A is at 10606,13707",
    "B is +17,-161 from A",
    "C is -91,+60 from D",
    "E is at 10379,13888",
    "G is +0,-0 from H",
    "SHOVEL is between F and C",
    "F is at 9960,13817",
    "D is between E and B",
    "X is -10,+10 from SHOVEL"
];

const nodes = {};
const hints = [];

const addHint = (hint) => {
    hints.push(hint);

    if(hint.from) nodes[hint.from].hints.push(hint);
    if(hint.to) nodes[hint.to].hints.push(hint);
    if(hint.one) nodes[hint.one].hints.push(hint);
    if(hint.two) nodes[hint.two].hints.push(hint);
}

const removeHint = (hint) => {
    const index = hints.indexOf(hint);
    hints[index] = hints[hints.length - 1];
    hints.length--;

    if(hint.from) nodes[hint.from].hints.splice(nodes[hint.from].hints.indexOf(hint), 1);
    if(hint.to) nodes[hint.to].hints.splice(nodes[hint.to].hints.indexOf(hint), 1);
    if(hint.one) nodes[hint.one].hints.splice(nodes[hint.one].hints.indexOf(hint), 1);
    if(hint.two) nodes[hint.two].hints.splice(nodes[hint.two].hints.indexOf(hint), 1);
}

for(const line of input) {
    const parts = line.split(" ");
    const id = parts[0];
    if(parts[2] === 'at') {
        const coords = parts[3].split(",").map(x => +x);
        nodes[id] ??= { id, hints: [] };
        nodes[id].x = coords[0];
        nodes[id].y = coords[1];
    } else if(parts[2] === 'between') {
        const one = parts[3];
        const two = parts[5];

        nodes[id] ??= { id, hints: [] };
        nodes[one] ??= { id: one, hints: [] };
        nodes[two] ??= { id: two, hints: [] };

        addHint({ type: 'between', from: id, one, two });
    } else {
        const offset = parts[2].split(",").map(x => +x);
        const to = parts[4];

        nodes[id] ??= { id, hints: [] };
        nodes[to] ??= { id: to, hints: [] };

        addHint({ type: 'relative', from: id, to, xOffset: offset[0], yOffset: offset[1] });
    }
}

// Attempt to simplify by computing what can be computed
const hasPosition = (node) => 'x' in node;
const computeNode = (id) => {
    const node = nodes[id];
    if(hasPosition(node)) {
        return false; // Already computed
    }

    const relevantHints = node.hints.filter(h => h.from === id);
    for(const hint of relevantHints) {
        if(hint.type === 'relative') {
            const reference = nodes[hint.to];
            if(!hasPosition(reference)) continue;

            node.x = reference.x + hint.xOffset;
            node.y = reference.y + hint.yOffset;

            return true;
        } else if(hint.type === 'between') {
            const referenceOne = nodes[hint.one];
            const referenceTwo = nodes[hint.two];
            if(!hasPosition(referenceOne) || !hasPosition(referenceTwo)) continue;

            node.x = (referenceOne.x + referenceTwo.x) / 2;
            node.y = (referenceOne.y + referenceTwo.y) / 2;

            return true;
        }
    }

    // Inverse relative hints
    const inverseRelativeHints = node.hints.filter(h => h.to === id);
    for(const hint of inverseRelativeHints) {
        const reference = nodes[hint.from];
        if(!hasPosition(reference)) continue;

        node.x = reference.x - hint.xOffset;
        node.y = reference.y - hint.yOffset;

        return true;
    }

    // Outer between
    const outerBetweenHints = node.hints.filter(h => h.type === 'between' && (h.one === id || h.two === id));
    for(const hint of outerBetweenHints) {
        const base = nodes[hint.from];
        const other = nodes[hint.one === id ? hint.two : hint.one];
        if(!hasPosition(base) || !hasPosition(other)) continue;

        node.x = 2 * base.x - other.x;
        node.y = 2 * base.y - other.y;

        return true;
    }
}

const mergeNodes = (a, b) => {
    const newId = `${a}_${b}`;
    nodes[newId] ??= { id: newId, hints: [...nodes[a].hints, ...nodes[b].hints] };
    if(hasPosition(nodes[a]) || hasPosition(nodes[b])) {
        nodes[newId].x = nodes[a].x ?? nodes[b].x;
        nodes[newId].y = nodes[a].y ?? nodes[b].y;
    }

    // Rewrite hints
    const map = {};
    const hints = [...nodes[a].hints, ...nodes[b].hints];
    for(const hint of hints) {
        if(hint.from === a || hint.from === b) {
            hint.from = newId;
        } else if(hint.to === a || hint.to === b) {
            hint.to = newId;
        } else if(hint.one === a || hint.one === b) {
            hint.one = newId;
        } else if(hint.two === a || hint.two === b) {
            hint.two = newId;
        }

        // This rewrite may introduce duplicates, filter them out.
        const key = `${hint.type}|${hint.from}|${hint.to ?? ''}|${hint.type === 'between' ? hint.one.localeCompare(hint.two) < 0 ? (hint.one + '|' + hint.two) : (hint.two + '|' + hint.one) : ''}`;
        if(map[key]) {
            removeHint(hint);
        }
        map[key] = true;
    }

    // Delete old nodes
    delete nodes[a];
    delete nodes[b];
}

const findMatchingBetween = (id) => {
    const relevantHints = nodes[id].hints.filter(h => h.type === 'between' && h.from === id);
    for(const hint of relevantHints) {
        // Simple case: two between hints describing the same reference node === from nodes are identical
        {
            const matchingHints = [...nodes[hint.one].hints, ...nodes[hint.two].hints]
                .filter(h => h.type === 'between' && h.from !== id && ((h.one === hint.one && h.two === hint.two) || (h.one === hint.two && h.two === hint.one)));
            if(matchingHints.length) {
                mergeNodes(id, matchingHints[0].from);
                return true;
            }
        }

        // Triple case: two betweens from the same from with 1 shared reference node, the other 2 reference nodes are therefore identical
        {
            const matchingHints = nodes[id].hints.filter(h => h !== hint && h.type === 'between' && h.from === id && ((h.one === hint.one || h.one === hint.two) || (h.two === hint.one || h.two === hint.two)));
            if(matchingHints.length) {
                const tally = {};
                tally[hint.one] = (tally[hint.one] ?? 0) + 1;
                tally[hint.two] = (tally[hint.two] ?? 0) + 1;
                tally[matchingHints[0].one] = (tally[matchingHints[0].one] ?? 0) + 1;
                tally[matchingHints[0].two] = (tally[matchingHints[0].two] ?? 0) + 1;

                const pair = Object.entries(tally).filter(e => e[1] === 1);

                mergeNodes(pair[0][0], pair[1][0]);
                return true;
            }
        }
    }

    return false;
}

const findTransitiveNodes = (id) => {
    const hs = nodes[id].hints;
    if(hs.length === 2 && hs.every(h => h.type === 'relative')) {
        const a = hs[0].from === id ? hs[0].to : hs[0].from;
        const aSign = hs[0].from === id ? -1 : 1;
        const b = hs[1].from === id ? hs[1].to : hs[1].from;
        const bSign = hs[1].from === id ? 1 : -1;

        // Insert link from a -> b directly
        const newHint = { type: 'relative', from: a, to: b, xOffset: hs[0].xOffset*aSign + hs[1].xOffset*bSign, yOffset: hs[0].yOffset*aSign + hs[1].yOffset*bSign };
        addHint(newHint);
        removeHint(hs[1]);
        removeHint(hs[0]);
        return true;
    }

    if(hs.length === 1 && hs[0].type === 'relative' && !hasPosition(nodes[id]) && id !== 'X' && id !== 'SHOVEL') {
        removeHint(hs[0]);
        delete nodes[id];
        return true;
    }
    return false;
}

const findDiamonds = () => {
    const as = hints.filter(h => h.type === 'between');
    for(const a of as) {
        const c1 = a.one;
        const c2 = a.two;

        // Find legs c1 -> d1 and c2 -> d2
        const leg1s = nodes[c1].hints.filter(h => h.type === 'relative' && (h.from === c1 || h.to === c1));
        if(leg1s.length !== 1) continue;
        const leg2s = nodes[c2].hints.filter(h => h.type === 'relative' && (h.from === c2 || h.to === c2));
        if(leg2s.length !== 1) continue;
        const leg1 = leg1s[0];
        const leg2 = leg2s[0];


        const d1 = leg1.from === c1 ? leg1.to : leg1.from;
        const leg1Sign = leg1.from === c1 ? 1 : -1;
        const d2 = leg2.from === c2 ? leg2.to : leg2.from;
        const leg2Sign = leg2.from === c2 ? 1 : -1;

        const b = nodes[d1].hints.filter(h => h.type === 'between' && ((h.one === d1 && h.two === d2) || (h.one === d2 && h.two === d1)));
        if(b.length !== 1) continue;

        const newHint = { type: 'relative', from: a.from, to: b[0].from,
            xOffset: (leg1.xOffset * leg1Sign + leg2.xOffset * leg2Sign) / 2,
            yOffset: (leg1.yOffset * leg1Sign + leg2.yOffset * leg2Sign) / 2
        };
        addHint(newHint);

        removeHint(a);
        removeHint(b[0]);
        return true;
    }
    return false;
}

// Simplify graph until it can't be simplified further
let anyChanges = false;
outer:
do {
    anyChanges = false;
    // Try to compute any node that can now be computed
    for(const id in nodes) {
        anyChanges |= computeNode(id);
    }
    if(anyChanges) continue outer;
    // Find transitive nodes that provide no additional value A -> B -> C
    for(const id in nodes) {
        anyChanges = findTransitiveNodes(id);
        if(anyChanges) continue outer;
    }
    // Find between constructs that provide relative information of nodes
    // e.g. A between B-C and between C-D, means B === D
    for(const id in nodes) {
        anyChanges = findMatchingBetween(id);
        if(anyChanges) continue outer;
    }
    // Find diamond structures A -> C1 & C2 -> D1 & D2 -> B.
    // Transform them into A -> B with correct offset
    anyChanges = findDiamonds();
    if(anyChanges) continue outer;
} while(anyChanges);

// Part 1
const shovel = nodes['SHOVEL'];
console.log(`${shovel.x},${shovel.y}`)

// Part 2
const x = nodes['X'];
console.log(`${x.x},${x.y}`)


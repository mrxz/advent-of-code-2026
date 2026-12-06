let input = [
    /* Insert AoC day 6 input here */
    "7-8",
    "6-9,8",
    "1-4,6",
    "5-7,6,2",
    "9-2,4",
    "3-1",
    "8-3",
]

// Parse
const nodes = {};
for(const line of input) {
    const [from, to] = line.split("-");
    nodes[from] ??= [];
    to.split(",").forEach(to => {
        if(!nodes[from].includes(to)) {
            nodes[from].push(to);
        }
        nodes[to] ??= [];
        if(!nodes[to].includes(from)) {
            nodes[to].push(from);
        }
    });
}

const width = Math.sqrt(Object.keys(nodes).length);
const nodeIds = Object.keys(nodes);
const nodeEntries = Object.entries(nodes);

const attempt = (board, cornerIndex, sideIndex) => {
    const get = (x, y) => (x < width && y < width && y >= 0 && x >= 0) ? board[y * width + x] : undefined;
    const reduce = (x, y, set) => {
        const currentSet = get(x, y);
        // Early-out when the reduction isn't going to reduce anything.
        if(!currentSet || currentSet.isSubsetOf(set)) return;

        const newSet = currentSet.intersection(set);
        if(newSet.size === 1) {
            for(let i = 0; i < board.length; i++) {
                board[i].delete([...newSet][0]);
            }
        }
        board[y * width + x] = newSet;

        // Cascade
        const possibleNeighbours = new Set([...newSet].flatMap(x => nodes[x]));
        reduce(x - 1, y, possibleNeighbours);
        reduce(x + 1, y, possibleNeighbours);
        reduce(x, y - 1, possibleNeighbours);
        reduce(x, y + 1, possibleNeighbours);
    };

    // Pin the corners
    const corners = new Set(nodeEntries.filter(n => n[1].length === 2).map(n => n[0]));
    reduce(0, 0, corners);
    reduce(width - 1, 0, corners);
    reduce(0, width - 1, corners);
    reduce(width - 1, width - 1, corners);

    const firstCorner = [...corners.keys()][cornerIndex];
    reduce(0, 0, new Set([firstCorner]));

    // Place a side (one of two options)
    reduce(1, 0, new Set([[...get(1, 0)][sideIndex]]));
}

const isTestInput = width === 3;
const constraints = {
    '1': isTestInput ? [11, 20] : [47, 30],
    '2': isTestInput ? [10, 22] : [29, 59],
    '3': isTestInput ? [12, 20] : [56, 35],
    'target': isTestInput ? '7' : '2026'
}

// There are 8 possible orientations, 4 corners * 2 possible connected side pieces
outer:
for(let cornerIndex = 0; cornerIndex < 4; cornerIndex++) {
    for(let sideIndex = 0; sideIndex < 2; sideIndex++) {
        const board = [...new Array(width * width)].map(_ => new Set(nodeIds));
        console.log(`Trying corner ${cornerIndex + 1} with side ${sideIndex + 1}...`);
        attempt(board, cornerIndex, sideIndex);

        // Check if the rotation and mirroring is correct
        const pins = {};
        for(let i = 0; i < board.length; i++) {
            const id = [...board[i]][0];
            if(['1', '2', '3', constraints['target']].includes(id)) {
                const x = i % width
                const y = ~~(i / width);
                pins[id] = [x, y];
            }
        }

        // The light with ID 1 goes at coordinates 47,30.
        // The light with ID 2 goes at coordinates 29,59.
        // The light with ID 3 goes at coordinates 56,35.
        const matches =
            pins['3'][0] - pins['1'][0] === constraints['3'][0] - constraints['1'][0] &&
            pins['3'][1] - pins['1'][1] === constraints['3'][1] - constraints['1'][1] &&
            pins['3'][0] - pins['2'][0] === constraints['3'][0] - constraints['2'][0] &&
            pins['3'][1] - pins['2'][1] === constraints['3'][1] - constraints['2'][1];
        if(matches) {
            // Part 1
            const center = Math.floor(width/2);
            console.log([...board[center * width + center]][0]);
            // Part 2: Translate the local 2026 node position into it's global coordinate
            console.log([
                pins[constraints['target']][0] + constraints['1'][0] - pins['1'][0],
                pins[constraints['target']][1] + constraints['1'][1] - pins['1'][1]
            ].join(','));
            break outer;
        }
    }
}

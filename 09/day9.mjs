const input = [
    /* Insert AoC day 6 input here */
    "..........",
    ".|.F..|...",
    "..|....-..",
    "...L.F-..J",
    "L...#...-.",
    ".....-...|",
    "..7#L..|..",
    "|.........",
    "..||..-.-.",
    "..........",
]

const board = [];
const width = input[0].length;
const height = input.length;

const set = (board, x, y, value) => board[y * width + x] = value;
const get = (board, x, y) => x >= 0 && x < width && y >= 0 && y < height ? board[y * width + x] : undefined;

// Parse
for(let y = 0; y < height; y++) {
    for(let x = 0; x < width; x++) {
        const c = input[y][x];
        if(c === '.') {
            set(board, x, y, { island: -1, options: [..."|-F7LJ"] });
        } else {
            set(board, x, y, { island: -1, options: [c] });
        }
    }
}

const costs = {
    '|': 2,
    '-': 3,
    'F': 5,
    '7': 7,
    'L': 11,
    'J': 13,
}

const masks = {
    //     URDL
    '|': 0b1010,
    '-': 0b0101,
    'F': 0b0110,
    '7': 0b0011,
    'L': 0b1100,
    'J': 0b1001,
}
const UP = 0b1000;
const RIGHT = 0b0100;
const DOWN = 0b0010;
const LEFT = 0b0001;

const canConnect = (island, tile, targetMask) => {
    if(!tile) return false;
    if(tile.island !== -1 && tile.island === island) {
        return false;
    }
    let mask = 0;
    for(let option of tile.options) {
        mask |= masks[option];
    }
    return (mask & targetMask) ? tile.island : false;
}

const mustConnect = (tile, targetMask) => {
    if(!tile) return false;
    let mask = 0b1111;
    for(let option of tile.options) {
        mask &= masks[option];
    }
    return mask & targetMask;
}

const canConnectLeft  = (board, x, y) => canConnect(get(board, x, y).island, get(board, x - 1, y), RIGHT /* neighbour must have connection to R */);
const canConnectRight = (board, x, y) => canConnect(get(board, x, y).island, get(board, x + 1, y), LEFT /* neighbour must have connection to L */);
const canConnectUp    = (board, x, y) => canConnect(get(board, x, y).island, get(board, x, y - 1), DOWN /* neighbour must have connection to D */);
const canConnectDown  = (board, x, y) => canConnect(get(board, x, y).island, get(board, x, y + 1), UP /* neighbour must have connection to U */);

const mustConnectLeft  = (board, x, y) => mustConnect(get(board, x - 1, y), RIGHT /* neighbour has mandatory connection to R */);
const mustConnectRight = (board, x, y) => mustConnect(get(board, x + 1, y), LEFT /* neighbour has mandatory connection to L */);
const mustConnectUp    = (board, x, y) => mustConnect(get(board, x, y - 1), DOWN /* neighbour has mandatory connection to D */);
const mustConnectDown  = (board, x, y) => mustConnect(get(board, x, y + 1), UP /* neighbour has mandatory connection to U */);

// Assign ids to each "island"
let nextIslandId = 1;

const propagateIsland = (board, x, y, dir, island) => {
    // Find the neighbours
    const tile = get(board, x, y);
    if(tile.options.length !== 1) {
        return; // End of island
    }
    const mask = masks[tile.options[0]]

    if(tile.island === island) return;
    tile.island = island;

    const otherDir = mask ^ dir;
    switch(otherDir) {
        case UP: propagateIsland(board, x, y - 1, DOWN, island); break;
        case RIGHT: propagateIsland(board, x + 1, y, LEFT, island); break;
        case DOWN: propagateIsland(board, x, y + 1, UP, island); break;
        case LEFT: propagateIsland(board, x - 1, y, RIGHT, island); break;
    }
}

const checkTile = (board, x, y) => {
    const tile = get(board, x, y);
    if(!tile) return true;
    const options = tile.options;
    if(options.length === 1) return true;

    const cu = canConnectUp(board, x, y);
    const cr = canConnectRight(board, x, y);
    const cd = canConnectDown(board, x, y);
    const cl = canConnectLeft(board, x, y);
    const mu = mustConnectUp(board, x, y);
    const mr = mustConnectRight(board, x, y);
    const md = mustConnectDown(board, x, y);
    const ml = mustConnectLeft(board, x, y);

    const tileOptions = [...options]; // Use temp clone
    for(const option of tileOptions) {
        if(option === '|') {
            if(!cu || !cd || mr || ml) {
                options.splice(options.indexOf('|'), 1)
            }
        } else if(option === '-') {
            if(!cl || !cr || mu || md) {
                options.splice(options.indexOf('-'), 1);
            }
        } else if(option === 'F') {
            if(!cr || !cd || ml || mu) {
                options.splice(options.indexOf('F'), 1);
            }
        } else if(option === '7') {
            if(!cl || !cd || mr || mu) {
                options.splice(options.indexOf('7'), 1);
            }
        } else if(option === 'L') {
            if(!cu || !cr || ml || md) {
                options.splice(options.indexOf('L'), 1);
            }
        } else if(option === 'J') {
            if(!cl || !cu || mr || md) {
                options.splice(options.indexOf('J'), 1);
            }
        }
    }

    // Check if the number of options has been reduced down to 1
    if(options.length === 1) {
        board.emptyTiles--;
        return setTile(board, x, y, tile.options[0]);
    }
    if(options.length !== tileOptions.length) {
        return checkTile(board, x - 1, y) &&
            checkTile(board, x, y + 1) &&
            checkTile(board, x + 1, y) &&
            checkTile(board, x, y - 1);
    }
    return true;
}

const setTile = (board, x, y, option) => {
    const tile = get(board, x, y);
    if(tile.options.length > 1) {
        board.emptyTiles--;
    }
    tile.options = [option];
    const mask = masks[option];

    if(tile.island === -1) {
        // Find connected neighbour
        const connectedIslandIds = [];
        if(mask & UP) connectedIslandIds.push(get(board, x, y - 1)?.island ?? -1);
        if(mask & RIGHT) connectedIslandIds.push(get(board, x + 1, y)?.island ?? -1);
        if(mask & DOWN) connectedIslandIds.push(get(board, x, y + 1)?.island ?? -1);
        if(mask & LEFT) connectedIslandIds.push(get(board, x - 1, y)?.island ?? -1);
        const validIds = connectedIslandIds.filter(id => id !== -1);

        // Make sure loops aren't introduced
        if(validIds.length > 1 && new Set(validIds).size === 1) {
            // A loop is only allowed if it's the last tile to fill in
            if(board.emptyTiles !== 0) {
                //throw new Error('Contradiction');
                return false;
            }
        }

        // If there are one or more valid Ids, just pick the first
        if(validIds.length >= 1) {
            tile.island = validIds[0];
        } else {
            tile.island = nextIslandId++;
        }
    }

    // Propagate island id to both sides
    if(mask & UP) propagateIsland(board, x, y - 1, DOWN, tile.island);
    if(mask & RIGHT) propagateIsland(board, x + 1, y, LEFT, tile.island);
    if(mask & DOWN) propagateIsland(board, x, y + 1, UP, tile.island);
    if(mask & LEFT) propagateIsland(board, x - 1, y, RIGHT, tile.island);

    return checkTile(board, x, y - 1) &&
        checkTile(board, x + 1, y) &&
        checkTile(board, x, y + 1) &&
        checkTile(board, x - 1, y);
}

// Part 1
// Iterate over all tiles looking for guaranteed placements
for(let x = 0; x < width; x++) {
    for(let y = 0; y < height; y++) {
        if(get(board, x, y).options.length === 1) {
            setTile(board, x, y, get(board, x, y).options[0]);
        }
    }
}

const computePrintCost = (board) => {
    let sum = 0;
    for(let x = 0; x < width; x++) {
        for(let y = 0; y < height; y++) {
            const tile = get(board, x, y);
            if(tile.options.length !== 1) continue;
            if(tile.options[0] === '#') continue;

            const tileCost = costs[tile.options[0]];
            sum += (1 + x*1000 + y) * tileCost;
        }
    }
    return sum;
}
console.log(computePrintCost(board));

// Part 2
const cloneBoard = (board) => {
    const result = board.map(tile => ({ island: tile.island, options: [...tile.options] }));
    result.emptyTiles = board.emptyTiles;
    return result;
}

const attempt = (board, region) => {
    const result = {};

    let anySteps = false;
    for(const tileIndex of region) {
        const tile = board[tileIndex];
        if(tile.options.length === 0) return {}; // Can no longer be solved
        if(tile.options.length === 1) continue;
        anySteps = true;

        for(let i = 0; i < tile.options.length; i++) {
            const option = tile.options[i];
            const clone = cloneBoard(board);

            const x = tileIndex % width;
            const y = ~~(tileIndex / width);
            if(!setTile(clone, x, y, option)) continue;

            const subResult = attempt(clone, region);
            for(const key in subResult) {
                result[key] = subResult[key];
            }
        }

        return result;
    }

    if(!anySteps) {
        const key = region.map(t => board[t].options[0]).join('');
        result[key] = board;
    }

    return result;
}

board.emptyTiles = board.filter(t => t.options.length !== 1).length;

// Keep trying to fill empty regions until the entirety is filled
let changes = false;
do {
    changes = false;
    const seen = new Set();
    for(let x = 0; x < width; x++) {
        for(let y = 0; y < height; y++) {
            const tile = get(board, x, y);
            if(tile.options.length === 1) continue;

            const key = `${x}|${y}`;
            if(seen.has(key)) continue;

            // Found undetermined tile, find entire region
            const region = [];
            const find = (x, y) => {
                if(x < 0 || x >= width || y < 0 || y >= height) return;
                const tile = get(board, x, y);
                if(tile.options.length === 1) return;
                const key = `${x}|${y}`;
                if(seen.has(key)) return;

                region.push(y * width + x);
                seen.add(key);

                find(x + 1, y);
                find(x - 1, y);
                find(x, y + 1);
                find(x, y - 1);
            }
            find(x, y);

            // Determine the possible options for filling the empty region
            const options = attempt(board, region);
            if(Object.keys(options).length === 1) {
                changes = true;
                const tiles = Object.keys(options)[0];
                // Apply option
                for(let i = 0; i < region.length; i++) {
                    const tileIndex = region[i];
                    const x = tileIndex % width;
                    const y = ~~(tileIndex / width);
                    setTile(board, x, y, tiles[i]);
                }
            }
        }
    }
} while(changes);
console.log(computePrintCost(board));
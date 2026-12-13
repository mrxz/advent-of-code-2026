const input = [
    /* Insert AoC day 12 input here */
    'Room "T":',
    '',
    '92tt9',
    '2929t',
    'TTt2T',
    'ttt29',
    '99t9t',
    '',
    '##.##',
    '##..#',
    '..#..',
    '#...#',
    '##.##',
    '',
    '',
    'Room "t":',
    '',
    't9tt9',
    '9t2tt',
    't9t9t',
    'tt22t',
    '9tt29',
    '',
    '##.##',
    '##..#',
    '..#..',
    '#..##',
    '##.##',
    '',
    '',
    'Room "9":',
    '',
    '92229',
    'ttt9t',
    't2ttt',
    't9t29',
    '9tt9t',
    '',
    '##.##',
    '###.#',
    '..#..',
    '#.###',
    '##.##',
    '',
    '',
    'Room "2":',
    '',
    '92299',
    '222t2',
    '222t2',
    '9t222',
    '29229',
    '',
    '##.##',
    '#..##',
    '..#..',
    '##..#',
    '##.##',
];

// Insert sentinel
input.push('');

// Parse
const rooms = {};
let currRoom = null;
let boardLines = [];
for(let i = 0; i < input.length; i++) {
    if(!currRoom) {
        const id = input[i].split('"')[1][0];
        currRoom = rooms[id] = { id, template: undefined, mundane: undefined };
        i++;
        continue;
    }

    const line = input[i];
    if(line === '') {
        // End of either template or mundane
        const dim = boardLines.length;
        currRoom.dim = dim;

        let target = [];
        if(currRoom.template) {
            currRoom.mundane = target;
        } else {
            currRoom.template = target;
        }
        for(let y = 0; y < dim; y++) {
            for(let x = 0; x < dim; x++) {
                target[y * dim + x] = boardLines[y][x];
            }
        }
        boardLines.length = 0;

        // End of room details
        if(currRoom.mundane) {
            currRoom = null;
            i++; // Skip second empty line between rooms
        }
    } else {
        boardLines.push(line);
    }
}

// Take a room template and apply recursion, either with templates or mundane layouts
const materialize = (roomId, mundane) => {
    const room = rooms[roomId];
    const dim = room.dim * room.dim;
    const result = new Array(dim*dim);

    for(let x = 0; x < room.dim; x++) {
        for(let y = 0; y < room.dim; y++) {
            const tempalateValue = room.template[y * room.dim + x];

            const nextLevel = mundane ? rooms[tempalateValue].mundane : rooms[tempalateValue].template;
            for(let dx = 0; dx < room.dim; dx++) {
                for(let dy = 0; dy < room.dim; dy++) {
                    result[((y * room.dim) + dy) * dim + (x * room.dim) + dx] = nextLevel[dy * room.dim + dx];
                }
            }
        }
    }

    return result;
}

// Basic flood fill to find min distances from any tile to any other tile.
const floodFill = (board, out, dim, x, y, depth) => {
    if(x < 0 || y < 0 || x >= dim || y >= dim) {
        return;
    }
    const t = board[y * dim + x];
    if(t === '#' || out[y * dim + x] !== -1) {
        return;
    }

    out[y * dim + x] = depth;
    floodFill(board, out, dim, x - 1, y, depth + 1);
    floodFill(board, out, dim, x + 1, y, depth + 1);
    floodFill(board, out, dim, x, y - 1, depth + 1);
    floodFill(board, out, dim, x, y + 1, depth + 1);
}

// Generate all exist and entry points
const roomDim = rooms['T'].dim;
{
    const exits = [];
    for(let y = 0; y < roomDim; y++) {
        exits.push([0, y * roomDim + Math.floor(roomDim/2), -1, 0]); // Left
        exits.push([roomDim * roomDim - 1, y * roomDim + Math.floor(roomDim/2), 1, 0]); // Right
    }
    for(let x = 0; x < roomDim - 0; x++) {
        exits.push([x * roomDim + Math.floor(roomDim/2), 0, 0, -1]); // Top
        exits.push([x * roomDim + Math.floor(roomDim/2), roomDim * roomDim - 1, 0, 1]); // Bottom
    }

    // Go over each room and determine all distances for exist and entries
    for(const roomId in rooms) {
        const room = rooms[roomId];
        const dim = room.dim ** 2;
        const board = materialize(roomId, true);

        const dists = new Array(dim * dim).fill(-1);

        // Flood fill from each entry
        room.paths = [];
        for(const entry of exits) {
            dists.fill(-1);
            floodFill(board, dists, dim, entry[0], entry[1], 0);

            // Find connections
            for(const exit of exits) {
                if(entry === exit) continue;
                if(dists[exit[1] * dim + exit[0]] !== -1) {

                    room.paths ??= [];
                    room.paths.push({
                        entryX: entry[0],
                        entryY: entry[1],
                        exitX: exit[0],
                        exitY: exit[1],
                        deltaX: exit[2],
                        deltaY: exit[3],
                        length: dists[exit[1] * dim + exit[0]]
                    })
                }
            }
        }
    }
}
console.log('Done with layer 0 (mundane)');

const dfs = (state, exits, start, board, dim, internalDim) => {
    if(state.terminal) {
        const exit = exits.find(e => e.x === state.x && e.y === state.y && e.dx === state.dx && e.dy === state.dy);
        if(exit && state.dist > 0) {
            return [[start, exit, state.dist]];
        }
        return [];
    }

    // Determine neighbour states
    const room = board[state.y * dim + state.x];
    const neighbours = rooms[room].paths.filter(p => p.entryX === state.dx && p.entryY === state.dy)
        .map(p => {
            // Check actual neighbour
            const newX = state.x + p.deltaX;
            const newY = state.y + p.deltaY;
            if(newX < 0 || newX >= dim || newY < 0 || newY >= dim) {
                // Outside board, record on the exit itself within current room
                return {
                    x: state.x,
                    y: state.y,
                    dx: p.exitX,
                    dy: p.exitY,
                    dist: state.dist + p.length,
                    terminal: true,
                };
            }

            // Check neighbour
            const neighbourRoom = board[newY * dim + newX];
            // Wrap dx/dy based on actual room transition
            const newDx = p.deltaX === 0 ? p.exitX : (p.exitX === 0 ? internalDim - 1 : 0);
            const newDy = p.deltaY === 0 ? p.exitY : (p.exitY === 0 ? internalDim - 1 : 0);

            // Check if neighbour room has any path at entry point
            if(!rooms[neighbourRoom].paths.some(p => p.entryX === newDx && p.entryY === newDy)) {
                return null;
            }

            return ({
                x: newX,
                y: newY,
                dx: newDx,
                dy: newDy,
                dist: state.dist + p.length + 1, // Include step from one room to the other
                terminal: false,
            })
        })
        .filter(s => s);

    const result = [];
    for(const neighbour of neighbours) {
        result.push(...dfs(neighbour, exits, start, board, dim, internalDim));
    }
    return result;
}

for(let i = 0; i < 4; i++) {
    const newRoomPaths = {};
    for(const roomId in rooms) {
        if(i === 3 && roomId !== 'T') continue;

        const room = rooms[roomId];
        const board = materialize(roomId, false);
        const dim = room.dim ** 2;
        const internalDim = dim ** (1 + i);

        // Go over all possible start positions
        const exits = [];
        const recordExit = (entry) => {
            if(!exits.find(e => e.x === entry.x && e.y === entry.y && e.dx === entry.dx && e.dy === entry.dy)) {
                exits.push(entry);
            }
        }
        for(let y = 0; y < dim; y++) {
            const left = board[y * dim];
            for(const path of rooms[left].paths) {
                if(path.entryX === 0) {
                    recordExit({ x: 0, y, dx: path.entryX, dy: path.entryY, deltaX: -1, deltaY: 0 });
                }
            }

            const right = board[y * dim + dim - 1];
            for(const path of rooms[right].paths) {
                if(path.entryX === internalDim - 1) {
                    recordExit({ x: dim - 1, y, dx: path.entryX, dy: path.entryY, deltaX: 1, deltaY: 0});
                }
            }
        }
        for(let x = 0; x < dim; x++) {
            const top = board[x];
            for(const path of rooms[top].paths) {
                if(path.entryY === 0) {
                    recordExit({ x, y: 0, dx: path.entryX, dy: path.entryY, deltaX: 0, deltaY: -1});
                }
            }

            const bottom = board[(dim - 1) * dim + x];
            for(const path of rooms[bottom].paths) {
                if(path.entryY === internalDim - 1) {
                    recordExit({ x, y: dim - 1, dx: path.entryX, dy: path.entryY, deltaX: 0, deltaY: 1});
                }
            }
        }

        const newPaths = newRoomPaths[roomId] = [];
        for(const exit of exits) {
            const initialState = {
                ...exit,
                dist: 0
            }
            const results = dfs(initialState, exits, exit, board, dim, internalDim);

            for(const result of results) {
                // Convert result into path
                const exitX = result[1].x * internalDim + result[1].dx;
                const exitY = result[1].y * internalDim + result[1].dy;
                const path = {
                    entryX: result[0].x * internalDim + result[0].dx,
                    entryY: result[0].y * internalDim + result[0].dy,
                    exitX,
                    exitY,
                    deltaX: exitX === 0 ? -1 : (exitX === (internalDim * dim - 1) ? 1 : 0),
                    deltaY: exitY === 0 ? -1 : (exitY === (internalDim * dim - 1) ? 1 : 0),
                    length: result[2]
                }
                const existingPath = newPaths.find(p => p.entryX === path.entryX && p.entryY === path.entryY && p.exitX === path.exitX && p.exitY === path.exitY);
                if(existingPath) {
                    if(existingPath.length > path.length) {
                        existingPath.length = path.length;
                    }
                } else {
                    newPaths.push(path);
                }
            }
        }
    }

    for(const roomId in newRoomPaths) {
        rooms[roomId].paths = newRoomPaths[roomId];
    }

    console.log(`Done with layers ${(i + 1)*2 - 1}-${(i + 1)*2}`);
}

const solutionPaths = rooms['T'].paths.filter(p => p.entryX === 0 && p.deltaX === 1);
console.log(solutionPaths[0].length);

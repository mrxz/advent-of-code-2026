let input = [
    /* Insert AoC day 10 input here */
    "###################",
    "#@#...#@....#@....#",
    "#.#.#.#.###.#.#####",
    "#...#.#.#.#.#.#...#",
    "#.#####.#.#.#.#.#.#",
    "#....S#...#S#...#S#",
    "###################",
    "",
    "#########################",
    "#@..#.#@....#@..#.#@....#",
    "#.###.#.#####.#.#.#####.#",
    "#.....#.#...#.#.#.#.#...#",
    "#####.#.#.###.###.#.#.###",
    "#....S#....S#....S#....S#",
    "#########################",
    "",
    "#########################",
    "#@..#...#@....#.#@......#",
    "#.#.#.#.#.#####.#.#.#####",
    "#.#...#.#.#.....#.#.....#",
    "#.#######.#.###.#.#####.#",
    "#...#...#.#...#.#.#...#.#",
    "#.#.#.###.###.#.#.###.#.#",
    "#.#....S#.....#S#...#..S#",
    "#########################",
]

const get = (board, x, y) => x >= 0 && x < board.width && y >= 0 && y < board.height ? board[y * board.width + x] : undefined;

// Split input into separate boards
const inputBoards = [[]];
for(const line of input) {
    if(line === "") {
        inputBoards.push([]);
        continue;
    }
    inputBoards[inputBoards.length - 1].push(line);
}

// Flood-fill
const floodFill = (board, x, y, dist) => {
    if(get(board.dists, x, y) !== -1) return;

    const c = get(board, x, y);
    if(!c || c === '#') return;

    board.dists[y * board.width + x] = dist;
    floodFill(board, x, y - 1, dist + 1);
    floodFill(board, x + 1, y, dist + 1);
    floodFill(board, x, y + 1, dist + 1);
    floodFill(board, x - 1, y, dist + 1);
}

let part1Result = 1;
let part2Result = 1;
for(const inputBoard of inputBoards) {
    const width = inputBoard[0].length;
    const height = inputBoard.length;
    const board = new Array(width * height);
    board.dists = new Array(width * height).fill(-1)
    board.width = board.dists.width = width;
    board.height = board.dists.height = height;
    board.robots = [];
    board.stations = [];

    // Parse board
    for(let y = 0; y < height; y++) {
        for(let x = 0; x < width; x++) {
            const c = inputBoard[y][x];
            if(c === '@') {
                board.robots.push({ x, y });
                board[y * width + x] = '.';
            } else {
                board[y * width + x] = c;
                if(c === 'S') {
                    board.stations.push({ x, y });
                }
            }
        }
    }

    // Flood-fill form each station.
    for(const station of board.stations) {
        floodFill(board, station.x, station.y, 0);
    }

    // Part 1
    part1Result *= board.robots.map(r => get(board.dists, r.x, r.y)).reduce((acc, x) => acc + x, 0);

    // A* path-finding
    const openSet = [];
    const gScores = {};

    const stateKey = (state) => state.join('|');
    const pushNext = (state, board, fromKey) => {
        const key = stateKey(state);

        const gScore = gScores[fromKey] + 1;
        if(!(key in gScores) || gScore < gScores[key]) {
            // Better option for state
            gScores[key] = gScore;
            state.fScore = gScore + Math.max(...state.map(r => board.dists[r]));

            // Delete it from the openSet
            const existingIndex = openSet.findIndex(s => s.every((r,i) => r === state[i]));
            if(existingIndex !== -1) {
                openSet.splice(existingIndex, 1);
            }

            for(let i = 0; i <= openSet.length; i++) {
                if(state.fScore > (openSet[i]?.fScore ?? -Number.MAX_SAFE_INTEGER)) {
                    openSet.splice(i, 0, state);
                    break;
                }
            }
        }
    }

    // Initial state
    {
        const state = board.robots.map(r => r.y * board.width + r.x);
        state.fScore = Math.max(...state.map(r => board.dists[r]));
        const key = stateKey(state)
        gScores[key] = 0;
        openSet.push(state);
    }

    let steps = -1;
    while(openSet.length > 0) {
        const state = openSet.pop();
        const key = stateKey(state);
        if(state.every(r => board[r] === 'S')) {
            console.log('Found broadcast mode solution in', gScores[key], 'steps');
            steps = gScores[key];
            break;
        }

        // Up
        {
            const nextState = state.map(r => board[r - board.width] !== '#' ? r - board.width : r);
            if(nextState.some((r, i) => r !== state[i])) pushNext(nextState, board, key);
        }
        // Right
        {
            const nextState = state.map(r => board[r + 1] !== '#' ? r + 1 : r);
            if(nextState.some((r, i) => r !== state[i])) pushNext(nextState, board, key);
        }
        // Down
        {
            const nextState = state.map(r => board[r + board.width] !== '#' ? r + board.width : r);
            if(nextState.some((r, i) => r !== state[i])) pushNext(nextState, board, key);
        }
        // Left
        {
            const nextState = state.map(r => board[r - 1] !== '#' ? r - 1 : r);
            if(nextState.some((r, i) => r !== state[i])) pushNext(nextState, board, key);
        }
    }

    part2Result *= steps;
}

console.log(part1Result);
console.log(part2Result);
const input = [
    /* Insert AoC day 3 input here */
    ".##..",
    ".##.#",
    ".....",
    "#.##.",
    "..##.",
]

const width = input[0].length;
const height = input.length;

const board = [...new Array(height)].map(x => new Array(width).fill(false));

for(let y = 0; y < height; y++) {
    for(let x = 0; x < width; x++) {
        board[x][y] = input[y][x] === '#';
    }
}

// Part 1
let sum = 0;
for(let x = 0; x < width; x++) {
    for(let y = 0; y < height; y++) {
        if(!board[x][y]) {
            continue;
        }

        // Found top-left, look for top-right
        for(let x2 = x + 1; x2 < width; x2++) {
            if(board[x2][y]) {
                // Found top-right, confirm other two
                const d = x2 - x;
                sum += (board[x]?.[y + d] && board[x2][y + d]) ? 1 : 0;
            }
        }
    }
}
console.log(sum);

// Part 2
sum = 0;
const trees = [];
for(let y = 0; y < height; y++) {
    for(let x = 0; x < width; x++) {
        if(!board[x][y]) {
            continue;
        }
        trees.push([x, y]);
    }
}

for(let a = 0; a < trees.length; a++) {
    // First point found
    const at = trees[a];
    for(const bt of trees) {
        const dx = bt[0] - at[0];
        const dy = bt[1] - at[1];

        // Skip self
        if(dx === 0 && dy === 0) {
            continue;
        }

        // Check for mirror
        if(!board[at[0] - dy]?.[at[1] + dx]) {
            continue;
        }

        // Check opposite point
        const oppX = dx + -dy;
        const oppY = dy + dx;
        if(!board[at[0] + oppX]?.[at[1] + oppY]) {
            continue;
        }

        sum += 1;
    }
}
console.log(sum / 4);
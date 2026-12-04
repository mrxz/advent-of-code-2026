let input = [
    /* Insert AoC day 4 input here */
    "rgbrgbrgbr",
    "?rv",
    "o??v???y",
    "??bg?v??",
    "??b?????",
    "???",
];

const minSequenceLength = (line) => {
    // Check each possible sequence length
    for(let l = 1; l <= line.length; l++) {
        // Check each digit with stride l
        const bins = [...new Array(l)].map(_ => new Set());
        for(let i = 0; i < line.length; i++) {
            if(line[i] === '?') continue;
            bins[i % l].add(line[i]);
        }
        if(bins.every(b => b.size <= 1)) {
            return l
        }
    }
}

console.log(input.map(line => minSequenceLength(line)).reduce((a,b) => a + b, 0)); // Part 1
console.log(minSequenceLength(input.join(''))); // Part 2
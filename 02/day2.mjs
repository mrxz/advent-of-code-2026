const input = /* Insert AoC day 1 input here */ "obbvb";

const pattern = "roygbv"
const padded = pattern.repeat(2);

// Part 1
let pos = 0;
for(let i = 0; i < input.length; i++) {
    const c = input[i];
    const d = padded.slice((pos + 1) % pattern.length).indexOf(c) + 1;
    pos += d;
}
console.log(pos);

// Part 2
const tally  = {};
for(let i = 0; i < input.length; i++) {
    tally[input[i]] = (tally[input[i]] ?? 0) + 1
}
let total = 0;
let curr = pattern[0];
while(Object.keys(tally).length) {
    // Find longest distance
    const dist = (from, to) => padded.slice(padded.indexOf(from) + 1).indexOf(to) + 1;
    const furthest = Object.keys(tally).map(k => [k, dist(curr, k)]).sort((a,b) => b[1]-a[1]);

    total += furthest[0][1] + Math.max(tally[furthest[0][0]] - 1, 0) * 6;
    curr = furthest[0][0];
    delete tally[furthest[0][0]];
}
console.log(total);
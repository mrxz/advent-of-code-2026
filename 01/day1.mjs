let input = [
    /* Insert AoC day 1 input here */
    57,
    57,
    55,
    57,
    76,
    78,
    57,
    45,
    43,
    78,
    43,
    76,
    43,
    78,
    57,
    45,
    57,
    76,
    43,
    43,
    76,
]

const tally = {};
input.forEach(x => tally[x] = (tally[x] ?? 0) + 1)

// Part 1
{
    const sorted = Object.entries(tally).sort((a,b) => b[1]-a[1])
    console.log(sorted[0][0] * sorted[1][0] * sorted[2][0])
}

// Part 2
{
    const sorted = Object.entries(tally).sort((a,b) => a[1]-b[1])
    console.log(sorted[0][0] * sorted[1][0] * sorted[2][0])
}
const input = [
    /* Insert AoC day 6 input here */
    "Seed: abcde",
    "Password start: 60",
    "Password length: 8",
]

const seed = input[0].split(" ")[1];
let passwordStart = +input[1].split(" ")[2]
const passwordLength = +input[2].split(" ")[2]

const findStep = (x) => {
    let n = 0;
    while((n*(n+1))/2 + seed.length <= x) n++;
    return n;
}
const stepEnd = (step) => { // Excluding
    return (step*(step+1))/2 + seed.length;
}
const stepStart = (step) => { // Including
    return step === 0 ? 0 : stepEnd(step - 1);
}

const traceBack = (start, end) => {
    const startStep = findStep(start);
    const endStep = findStep(end - 1);

    if(startStep === endStep && startStep === 0) {
        return seed.substring(start, end);
    }

    let result = "";
    for(let step = startStep; step <= endStep; step++) {
        const startInStep = Math.max(start, stepStart(step)) - stepStart(step);
        const endInStep = Math.min(end, stepEnd(step)) - stepStart(step);
        const length = endInStep - startInStep;

        if(step === 0) {
            result += traceBack(startInStep, endInStep);
        } else {
            const flippedStart = step + (step - endInStep) - 1;
            result += [...traceBack(flippedStart, flippedStart + length)].reverse().join('');
        }
    }
    return result;
}

// Part 1
console.log(traceBack(passwordStart - 1, passwordStart + passwordLength - 1));

// Part 2
passwordStart += 100000000000000;
console.log(traceBack(passwordStart - 1, passwordStart + passwordLength - 1));


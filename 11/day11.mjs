const input = [
    /* Insert AoC day 11 input here */
    "acc = acc + 48 if acc < 460",
    "acc = 1538 - acc",
    "acc = 2109 - acc if acc > 1055",
    "acc = acc + 513",
    "acc = acc + -8 if acc > 1554",
    "acc = 3937 - acc",
    "acc = 4773 - acc if acc > 2385",
    "acc = acc + 1 if acc > 2380",
    "acc = 4765 - acc if acc < 2382",
    "acc = acc + -1 if acc < 2384",
    "acc = 4769 - acc if acc < 2385",
    "acc = acc + -359",
];

// Parse
const instructions = input.map(line => {
    const parts = line.split(" ");
    const lhs = parts[2] === 'acc' ? 'acc' : +parts[2];
    const op = parts[3];
    const rhs = parts[4] === 'acc' ? 'acc' : +parts[4];

    let check = (parts.length > 5) ? parts[7] : null;
    let threshold = (parts.length > 5) ? +parts[8] : null;
    return { lhs, op, rhs, check, threshold };
});

// Part 1
const simulate = (acc, ip = 0) => {
    for(const ins of instructions.slice(ip)) {
        // Condition
        if(ins.check !== null) {
            if(ins.check === '<' && acc >= ins.threshold) {
                continue;
            }
            if(ins.check === '>' && acc <= ins.threshold) {
                continue;
            }
        }

        // Operation
        if(ins.op === '+') {
            acc += ins.lhs === 'acc' ? ins.rhs : ins.lhs
        } else if(ins.op === '-') {
            acc = ins.lhs - acc;
        }
    }
    return acc;
}
console.log(simulate(2026));

// Part 2
const applyToInterval = (interval, ins) => {
    if(ins.op === '+') {
        // Shift entire interval back
        interval[0] -= ins.rhs;
        interval[1] -= ins.rhs;
    } else if(ins.op === '-') {
        interval[0] = ins.lhs - interval[0];
        interval[1] = ins.lhs - interval[1];

        if(interval[0] > interval[1]) {
            let tmp = interval[0];
            interval[0] = interval[1];
            interval[1] = tmp;
        }
    }
}

const trimInsideIntervalCondition = (interval, ins) => {
    if(ins.check === '<') {
        if(interval[0] >= ins.threshold) {
            // Entire interval is outside check
            return null;
        }

        if(interval[1] < ins.threshold) {
            // Entire interval is inside check
            return interval;
        }

        // Need to trim interval
        interval[1] = ins.threshold - 1;
        return interval;
    }

    if(ins.check === '>') {
        if(interval[1] <= ins.threshold) {
            // Entire interval is outside check
            return null;
        }

        if(interval[0] > ins.threshold) {
            // Entire interval is inside check
            return interval;
        }

        // Need to trim interval
        interval[0] = ins.threshold + 1;
        return interval;
    }

    throw new Error('Not a conditional instruction!')
}

const trimOutsideIntervalCondition = (interval, ins) => {
    if(ins.check === '<') {
        if(interval[0] >= ins.threshold) {
            // Entire interval is outside check
            return interval;
        }

        if(interval[1] < ins.threshold) {
            // Entire interval is inside check
            return null;
        }

        // Need to trim interval
        interval[0] = ins.threshold;
        return interval;
    }

    if(ins.check === '>') {
        if(interval[1] <= ins.threshold) {
            // Entire interval is outside check
            return interval;
        }

        if(interval[0] > ins.threshold) {
            // Entire interval is inside check
            return null;
        }

        // Need to trim interval
        interval[1] = ins.threshold;
        return interval;
    }

    throw new Error('Not a conditional instruction!')
}

let intervals = [[2026, 2026]]
for(let ip = instructions.length - 1; ip >= 0; ip--) {
    const ins = instructions[ip];
    const nextIntervals = [];

    for(const interval of intervals) {
        if(ins.check) {
            // Clone interval in which the ins didn't apply
            let appliedInterval = [...interval];
            applyToInterval(appliedInterval, ins);

            appliedInterval = trimInsideIntervalCondition(appliedInterval, ins);
            let unappliedInterval = trimOutsideIntervalCondition(interval, ins);

            if(appliedInterval) {
                nextIntervals.push(appliedInterval);
            }
            if(unappliedInterval) {
                nextIntervals.push(unappliedInterval);
            }
        } else {
            applyToInterval(interval, ins);
            nextIntervals.push(interval);
        }
    }

    // Sort and merge intervals
    intervals = [];
    nextIntervals.sort((a,b) => a[0] - b[0]);

    let start = nextIntervals[0][0];
    let end = nextIntervals[0][1];
    for(let i = 1; i < nextIntervals.length; i++) {
        const interval = nextIntervals[i];
        if(interval[0] <= end + 1) {
            end = Math.max(end, interval[1]);
            continue;
        }

        // Interval starts _after_ end of current interval
        intervals.push([start, end]);
        start = interval[0];
        end = interval[1];
    }
    intervals.push([start, end]);
}

console.log(intervals.reduce((acc, interval) => acc + interval[1] - interval[0] + 1, 0));

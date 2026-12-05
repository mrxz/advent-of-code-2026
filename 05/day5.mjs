/* Insert AoC day 5 input here */
const input = "[9] [*9] [/2] [1->9] [oct] [bksp]";

// Parse buttons
const buttons = input.split(" ").map(b => b.substring(1, b.length - 1))
    .map(b => {
        if(b === 'bksp') {
            return x => Math.floor(x / 10);
        } else if(b === 'oct') {
            return x => +(x).toString(8);
        } else if(b[0] === '*') {
            return x => x * +b[1];
        } else if(b[0] === '/') {
            return x => Math.floor(x / +b[1]);
        } else if(b[1] === '-') {
            return x => +(x.toString().replaceAll(b[0], b[3]));
        } else {
            return x => x * 10 + +b[0];
        }
    });

const reachable = {};
let queue = [0];
let nextQueue = new Set();
let done = false;
for(let step = 0; !done; step++) {
    while(queue.length) {
        const state = queue.pop();
        reachable[state] = true;

        for(const button of buttons) {
            const nextState = button(state);
            if(nextState > 9999) { continue; }

            if(!reachable[nextState]) {
                nextQueue.add(nextState);
            }
        }
    }

    queue = [...nextQueue];
    nextQueue = new Set();
    done = queue.length === 0;

    // Part 1
    if(step === 3) {
        console.log(Object.keys(reachable).reduce((a,b) => (+a) + (+b), 0))
    }
}

// Part 2
console.log(Object.keys(reachable).reduce((a,b) => (+a) + (+b), 0))
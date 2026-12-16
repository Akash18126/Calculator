let display = document.querySelector(".display");
let buttons = document.querySelectorAll(".buttons-container button");
let string = "";
let justCalculated = false;

function calculate(expression) {
    // Checks
    if (expression.trim() === "") {
        throw new Error("Please enter an expression");
    }
    if (/[+*/%]{2,}|[+\-*/%]$/.test(expression) ||
        /[+*/%][+*/%\-]/.test(expression)) {
        throw new Error("Invalid Expression");
    }
    if (/[+\-*/%]\./.test(expression)) {
        throw new Error("Invalid Expression");
    }
    if (!/^[0-9+\-*/%.]+$/.test(expression)) {
        throw new Error("Invalid Characters");
    }
    if (/\.\d*\./.test(expression)) {
        throw new Error("Invalid Decimal");
    }

    // Start me minus ho to 0 laga do (-2+3 -> 0-2+3)
    expression = expression.replace(/(^|[+*/%])-/g, (_, operator) => operator + "0-");

    let tokens = expression.match(/\d+\.?\d*|\.\d+|[+\-*/%]/g);
    let i = 1;

    // First Pass: Multiplication, Division, Modulo
    while (i < tokens.length) {
        if (tokens[i] === "*" || tokens[i] === "/" || tokens[i] === "%") {
            let left = Number(tokens[i - 1]);
            let right = Number(tokens[i + 1]);
            let result;

            if (tokens[i] === "*") {
                result = left * right;
            } else {
                if (right === 0) throw new Error("Cannot divide by zero");
                result = tokens[i] === "/" ? left / right : left % right;
            }
            tokens.splice(i - 1, 3, result);
        } else {
            i += 2;
        }
    }

    // Second Pass: Addition, Subtraction
    while (tokens.length > 1) {
        let left = Number(tokens[0]);
        let right = Number(tokens[2]);
        let result;

        if (tokens[1] === "+") {
            result = left + right;
        } else {
            result = left - right;
        }
        tokens.splice(0, 3, result);
    }

    // Result valid number hai ya nahi (Infinity / NaN check)
    if (!Number.isFinite(Number(tokens[0]))) {
        throw new Error("Invalid Result");
    }

    // 0.1+0.2 ko 0.3 dikhane ke liye
    return Number(Number(tokens[0]).toPrecision(12));
}

for (let button of buttons) {
    button.addEventListener("click", function (event) {
        let value = event.currentTarget.innerText;

        if (value == "AC") {
            display.value = "0";
            string = "";
            justCalculated = false;
        }
        else if (value == "DEL") {
            string = string.slice(0, -1);
            display.value = string || "0";
            justCalculated = false;
        }
        else if (value == "=") {
            try {
                let output = calculate(string);
                display.value = output;
                string = String(output);
                justCalculated = true;
            }
            catch (err) {
                display.value = err.message;
                string = "";
                justCalculated = false;
            }
        }
        else {
            // Result ke baad naya number dabao to purana hata do
            if (justCalculated && /[\d.]/.test(value)) {
                string = "";
            }
            justCalculated = false;
            string += value;
            display.value = string;
        }
    });
}
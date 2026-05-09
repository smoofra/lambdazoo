
import * as ohm from 'ohm-js'

export class StartOfLine extends ohm.pexprs.PExpr {

    constructor() {
        super();
    }

    allowsSkippingPrecedingSpace() {
        return false;
    }

    eval(state) {
        const {inputStream} = state;
        if (inputStream.pos == 0) {
            return true
        }
        return inputStream.source[inputStream.pos-1] == "\n"
        }

    getArity() {
        return 1;
    }

    _assertAllApplicationsAreValid(ruleName, grammar) {}

    _isNullable(grammar, memo) {
        return true;
    }

    assertChoicesHaveUniformArity(ruleName) {}

    assertIteratedExprsAreNotNullable(grammar) {}

    introduceParams(formals) {
        return this;
    }

    substituteParams(actuals) {
        return this;
    }

    toString() {
        return 'startOfLine'
    }

    toDisplayString() {
        return this.toString();
    }
}

export function patch(grammar) {
    grammar.rules.StartOfLine = {
        body: new StartOfLine(),
        formals: [],
        description: "start of line",
        primitive: true
    }
}

// Transform source text so that lines more indented than the previous
// non-empty line are wrapped with __LBRACE__ / __RBRACE__ delimiters,
// enabling indentation-based implicit application in the grammar.
export function preprocess(source) {
    const lines = source.split('\n')
    const indentStack = [0]
    const result = []

    for (const line of lines) {
        const trimmed = line.trimStart()
        if (trimmed === '') {
            result.push(line)
            continue
        }
        const indent = line.length - trimmed.length
        const stackTop = indentStack[indentStack.length - 1]

        if (indent > stackTop) {
            result[result.length - 1] += ' __LBRACE__'
            indentStack.push(indent)
            result.push(line)
        } else if (indent === stackTop) {
            if (indentStack.length > 1) {
                result.push('__SEP__')
            }
            result.push(line)
        } else {
            while (indentStack.length > 1 && indentStack[indentStack.length - 1] > indent) {
                indentStack.pop()
                result.push('__RBRACE__')
            }
            if (indentStack.length > 1 && indent === indentStack[indentStack.length - 1]) {
                result.push('__SEP__')
            }
            result.push(line)
        }
    }

    while (indentStack.length > 1) {
        indentStack.pop()
        result.push('__RBRACE__')
    }

    return result.join('\n')
}

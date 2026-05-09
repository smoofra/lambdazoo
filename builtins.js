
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

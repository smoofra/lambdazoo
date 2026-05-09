
import { expect, test } from "bun:test";
import {termTree, toJavascript, parseTerm, parseToplevel} from "./lambda"

test("left association", () => {
    expect(termTree(parseTerm("FOO BAR BAZ QUUX"))).toEqual("(((FOO BAR) BAZ) QUUX)");
})

test("bind calls stronger than lambda", () => {
    expect(termTree(parseTerm("λ x . x x"))).toEqual("(λx.(x x))")
})


const src = `
id = λx. x
meta = λx. x x

S = λx. λy. λz.
    x
        z
        y z

S2 = λx. λy. λz. x
    z
    y z

badS = λx. λy. λz. x z y z

`

test("parse toplevel declarations", () => {
    const [id, meta, S, badS, S2] = parseToplevel(src)
    expect(id.name).toEqual("id")
    expect(termTree(id.term)).toEqual("(λx.x)")
    expect(meta.name).toEqual("meta")
    expect(termTree(meta.term)).toEqual("(λx.(x x))")
    expect(termTree(S.term)).toEqual("(λx.(λy.(λz.((x z) (y z)))))")
    expect(termTree(S2.term)).toEqual("(λx.(λy.(λz.((x z) (y z)))))")
    expect(termTree(badS.term)).toEqual("(λx.(λy.(λz.(((x z) y) z))))")
})

test("indented application", () => {
    expect(termTree(parseTerm("f\n  x\n  y"))).toEqual("((f x) y)")
})

test("nested indented application", () => {
    expect(termTree(parseTerm("f\n  g\n    x\n  y"))).toEqual("((f (g x)) y)")
})

test("multi-line lambda body (single term)", () => {
    expect(termTree(parseTerm("λx.\n  x"))).toEqual("(λx.x)")
})

test("multi-line lambda body (indented call)", () => {
    expect(termTree(parseTerm("λx.\n  f\n    x"))).toEqual("(λx.(f x))")
})

test("multi-line lambda body (multiple items)", () => {
    expect(termTree(parseTerm("λx.\n  f\n  x"))).toEqual("(λx.(f x))")
})

test("translate to javascript", () => {
    const two = eval(toJavascript(parseTerm("λx. λ y . x (x y)")))
    const inc = (x:number) => x + 1
    expect(two(inc)(0)).toEqual(2)
    expect(two(inc)(1)).toEqual(3)
})
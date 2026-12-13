/**
 * 计算器核心：表达式求值器（递归下降）+ 状态模型。
 * 支持：四则、幂、括号、一元负号、常数 π/e、
 * 函数 sin/cos/tan/ln/log、√、平方 ²、阶乘 !、倒数 1/x。
 * 与 UI 解耦，evaluate 可独立单元测试。
 */

const MAX_DIGITS = 12

/** 归一化浮点结果，去除二进制尾差 */
function normalize(value) {
  if (value === null || value === undefined || !isFinite(value) || isNaN(value)) return null
  const rounded = parseFloat(value.toPrecision(12))
  return Object.is(rounded, -0) ? 0 : rounded
}

/** 将数字格式化为展示字符串 */
export function formatNumber(value) {
  if (value === null || value === undefined || isNaN(value) || !isFinite(value)) return '错误'
  const abs = Math.abs(value)
  if (abs !== 0 && (abs >= 1e12 || abs < 1e-9)) {
    return value.toExponential(6).replace(/\.?0+e/, 'e')
  }
  return String(normalize(value))
}

const FUNCTIONS = ['sin', 'cos', 'tan', 'ln', 'log']

/** 词法分析：把表达式字符串切为 token 数组 */
function tokenize(expr) {
  const tokens = []
  let i = 0
  const s = expr
  while (i < s.length) {
    const ch = s[i]
    if (ch === ' ') { i++; continue }

    if (/[0-9.]/.test(ch)) {
      let num = ''
      while (i < s.length && /[0-9.]/.test(s[i])) num += s[i++]
      tokens.push({ type: 'num', value: parseFloat(num) })
      continue
    }

    // 函数名（字母连续，优先匹配已知函数）
    if (/[a-zA-Z]/.test(ch)) {
      let name = ''
      while (i < s.length && /[a-zA-Z]/.test(s[i])) name += s[i++]
      if (FUNCTIONS.includes(name)) {
        tokens.push({ type: 'func', value: name })
      } else if (name === 'π' || name === 'pi') {
        tokens.push({ type: 'const', value: Math.PI })
      } else if (name === 'e') {
        tokens.push({ type: 'const', value: Math.E })
      } else {
        throw new Error('未知符号 ' + name)
      }
      continue
    }

    switch (ch) {
      case '+': case '-': case '×': case '÷': case '^':
        tokens.push({ type: 'op', value: ch }); break
      case '(': tokens.push({ type: 'lparen' }); break
      case ')': tokens.push({ type: 'rparen' }); break
      case '√': tokens.push({ type: 'sqrt' }); break
      case '²': tokens.push({ type: 'postfix', value: 'sq' }); break
      case '!': tokens.push({ type: 'postfix', value: 'fact' }); break
      default:
        throw new Error('非法字符 ' + ch)
    }
    i++
  }
  return tokens
}

function factorial(n) {
  if (n < 0 || !Number.isInteger(n)) throw new Error('阶乘需非负整数')
  if (n > 170) throw new Error('阶乘溢出')
  let r = 1
  for (let k = 2; k <= n; k++) r *= k
  return r
}

/** 递归下降解析器 */
class Parser {
  constructor(tokens, mode) {
    this.tokens = tokens
    this.pos = 0
    this.mode = mode // DEG | RAD
  }

  peek() { return this.tokens[this.pos] }
  next() { return this.tokens[this.pos++] }

  toRad(deg) {
    return this.mode === 'DEG' ? (deg * Math.PI) / 180 : deg
  }

  parseExpr() {
    let value = this.parseTerm()
    while (this.peek() && this.peek().type === 'op' && (this.peek().value === '+' || this.peek().value === '-')) {
      const op = this.next().value
      const right = this.parseTerm()
      value = op === '+' ? value + right : value - right
    }
    return value
  }

  parseTerm() {
    let value = this.parseFactor()
    while (this.peek() && this.peek().type === 'op' && (this.peek().value === '×' || this.peek().value === '÷')) {
      const op = this.next().value
      const right = this.parseFactor()
      if (op === '÷' && right === 0) throw new Error('除零')
      value = op === '×' ? value * right : value / right
    }
    return value
  }

  parseFactor() {
    const base = this.parseUnary()
    if (this.peek() && this.peek().type === 'op' && this.peek().value === '^') {
      this.next()
      const exp = this.parseFactor() // 右结合
      return Math.pow(base, exp)
    }
    return base
  }

  parseUnary() {
    const t = this.peek()
    if (t && t.type === 'op' && t.value === '-') {
      this.next()
      return -this.parseUnary()
    }
    if (t && t.type === 'op' && t.value === '+') {
      this.next()
      return this.parseUnary()
    }
    if (t && t.type === 'sqrt') {
      this.next()
      const v = this.parseUnary()
      if (v < 0) throw new Error('根号内为负')
      return Math.sqrt(v)
    }
    return this.parsePostfix()
  }

  parsePostfix() {
    let value = this.parseAtom()
    while (this.peek() && this.peek().type === 'postfix') {
      const p = this.next().value
      if (p === 'sq') value = value * value
      else if (p === 'fact') value = factorial(value)
    }
    return value
  }

  parseAtom() {
    const t = this.peek()
    if (!t) throw new Error('表达式不完整')

    if (t.type === 'num') { this.next(); return t.value }
    if (t.type === 'const') { this.next(); return t.value }

    if (t.type === 'func') {
      this.next()
      if (!this.peek() || this.peek().type !== 'lparen') throw new Error('函数缺括号')
      this.next()
      const v = this.parseExpr()
      if (!this.peek() || this.peek().type !== 'rparen') throw new Error('括号不匹配')
      this.next()
      switch (t.value) {
        case 'sin': return Math.sin(this.toRad(v))
        case 'cos': return Math.cos(this.toRad(v))
        case 'tan': return Math.tan(this.toRad(v))
        case 'ln': return Math.log(v)
        case 'log': return Math.log10(v)
        default: throw new Error('未知函数')
      }
    }

    if (t.type === 'lparen') {
      this.next()
      const v = this.parseExpr()
      if (!this.peek() || this.peek().type !== 'rparen') throw new Error('括号不匹配')
      this.next()
      return v
    }

    throw new Error('表达式非法')
  }
}

/**
 * 求值入口。
 * @returns {{value:number|null, error:string|null}}
 */
export function evaluate(expression, mode = 'DEG') {
  try {
    const tokens = tokenize(expression)
    if (!tokens.length) return { value: null, error: '空表达式' }
    const parser = new Parser(tokens, mode)
    const value = parser.parseExpr()
    if (parser.pos !== tokens.length) throw new Error('表达式有多余内容')
    const norm = normalize(value)
    if (norm === null) return { value: null, error: '结果非法' }
    return { value: norm, error: null }
  } catch (e) {
    return { value: null, error: e.message || '计算错误' }
  }
}

/** 1/x 作为一元运算，单独处理 */
function reciprocal(x) {
  if (x === 0) throw new Error('除零')
  return 1 / x
}

export class CalculatorModel {
  constructor() {
    this.mode = 'DEG'
    this.history = []
    this.reset()
  }

  reset() {
    this.expr = ''
    this.display = '0'
    this.answer = null
    this.afterResult = false
    this.error = false
  }

  _markError(msg) {
    this.error = true
    this.display = msg || '错误'
    this.expr = ''
    this.answer = null
    this.afterResult = true
  }

  _ensureInput() {
    if (this.error || this.afterResult) {
      // 承接上一次结果作为新表达式起点
      this.expr = this.answer !== null ? String(this.answer) : ''
      this.error = false
      this.afterResult = false
    }
  }

  inputDigit(digit) {
    this._ensureInput()
    const tail = this.expr.slice(-1)
    const digitCount = this.expr.replace(/[^0-9]/g, '').length
    if (digitCount >= MAX_DIGITS) return
    // 防止连续输入多个 0 开头
    this.expr += digit
    this._refreshDisplay()
  }

  inputDot() {
    this._ensureInput()
    const tail = this.expr.slice(-1)
    if (/[0-9]/.test(tail)) {
      // 仅在当前数字没有小数点时追加
      let lastNum = ''
      for (let i = this.expr.length - 1; i >= 0 && /[0-9.]/.test(this.expr[i]); i--) {
        lastNum = this.expr[i] + lastNum
      }
      if (lastNum.includes('.')) return
    }
    this.expr += '.'
    this._refreshDisplay()
  }

  inputOperator(op) {
    this._ensureInput()
    const tail = this.expr.slice(-1)
    // 运算符不重复追加（负号除外由 toggleSign 处理）
    if ('+−×÷^'.includes(tail)) this.expr = this.expr.slice(0, -1)
    this.expr += op
    this._refreshDisplay()
  }

  inputParenthesis(kind) {
    this._ensureInput()
    if (kind === '(') {
      const tail = this.expr.slice(-1)
      if (/[0-9)πe]/.test(tail)) this.expr += '×'
    }
    this.expr += kind
    this._refreshDisplay()
  }

  inputConstant(name) {
    this._ensureInput()
    const tail = this.expr.slice(-1)
    if (/[0-9)πe]/.test(tail)) this.expr += '×'
    this.expr += name === 'pi' ? 'π' : 'e'
    this._refreshDisplay()
  }

  applyFunction(name) {
    this._ensureInput()
    const tail = this.expr.slice(-1)
    if (/[0-9)πe]/.test(tail)) this.expr += '×'
    this.expr += name + '('
    this._refreshDisplay()
  }

  /** 前缀运算符（√） */
  applyPrefix(symbol) {
    this._ensureInput()
    const tail = this.expr.slice(-1)
    if (/[0-9)πe]/.test(tail)) this.expr += '×'
    this.expr += symbol
    this._refreshDisplay()
  }

  applyPostfix(kind) {
    this._ensureInput()
    const tail = this.expr.slice(-1)
    if (!/[0-9)πe]/.test(tail)) return
    this.expr += kind === 'sq' ? '²' : '!'
    this._refreshDisplay()
  }

  applyReciprocal() {
    this._ensureInput()
    // 倒数作用于当前整条表达式：包成 1÷(...)
    if (!this.expr) return
    this.expr = '1÷(' + this.expr + ')'
    this._refreshDisplay()
  }

  toggleSign() {
    this._ensureInput()
    if (this.expr.startsWith('-')) {
      this.expr = this.expr.slice(1)
    } else if (this.expr) {
      this.expr = '-(' + this.expr + ')'
    } else {
      this.expr = '-'
    }
    this._refreshDisplay()
  }

  backspace() {
    if (this.error) { this.reset(); return }
    this.expr = this.expr.slice(0, -1)
    this._refreshDisplay()
  }

  clearAll() {
    this.reset()
  }

  toggleMode() {
    this.mode = this.mode === 'DEG' ? 'RAD' : 'DEG'
  }

  _refreshDisplay() {
    this.display = this.expr === '' ? '0' : this.expr
  }

  equals() {
    if (this.error) return
    if (!this.expr) return
    const { value, error } = evaluate(this.expr, this.mode)
    if (error) {
      this._markError(error)
      return
    }
    const text = formatNumber(value)
    this.history.unshift({
      expr: this._displayExpr(),
      result: text,
      time: Date.now()
    })
    if (this.history.length > 50) this.history.pop()
    this.answer = value
    this.display = text
    this.expr = ''
    this.afterResult = true
  }

  _displayExpr() {
    return this.expr
  }

  recall(item) {
    this.expr = ''
    this.answer = parseFloat(item.result)
    this.display = item.result
    this.afterResult = true
    this.error = false
  }
}

export { reciprocal }

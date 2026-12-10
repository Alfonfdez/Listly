import { CALC_KEYS, MAX_AMOUNT_MINOR } from '../constants/types';
import { DECIMALS, MINOR_UNITS } from './numeric';

/** Amounts are stored in minor units; the calculator works in major units. */
const MAX_AMOUNT_MAJOR = MAX_AMOUNT_MINOR / MINOR_UNITS;
const DECIMAL_SCALE = 10 ** DECIMALS;
/** Expressions are evaluated with the canonical decimal separator. */
const CANONICAL_DECIMAL = '.';

export interface CalcResult {
  result: number | null;
  error: boolean;
}

/** The operator characters, in `CALC_KEYS` form. */
export const CALC_OPERATOR_CHARS = [
  CALC_KEYS.add,
  CALC_KEYS.subtract,
  CALC_KEYS.multiply,
  CALC_KEYS.divide,
].join('');
const OPERATOR_SET = new Set<string>([...CALC_OPERATOR_CHARS]);
const OPERATOR_SPLIT_RE = new RegExp(`[${escapeForCharClass(CALC_OPERATOR_CHARS)}]`);

function escapeForCharClass(chars: string): string {
  return chars.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
}

export function isCalcOperator(value: string): boolean {
  return OPERATOR_SET.has(value);
}

/** Decimal digits typed after the last operator (the number being edited). */
export function currentOperand(expression: string): string {
  return expression.split(OPERATOR_SPLIT_RE).pop() ?? '';
}

function precedence(op: string): number {
  return op === CALC_KEYS.add || op === CALC_KEYS.subtract ? 1 : 2;
}

function tokenize(expression: string): (number | string)[] {
  const tokens: (number | string)[] = [];
  let num = '';
  let expectOperand = true;
  for (const char of expression) {
    if (char === ' ') continue;
    if (isCalcOperator(char)) {
      // A leading minus, or one directly after another operator, is a sign and
      // folds into the following number so negative intermediates keep working.
      if (char === CALC_KEYS.subtract && expectOperand) {
        num += char;
        continue;
      }
      if (num) {
        tokens.push(parseFloat(num));
        num = '';
      }
      tokens.push(char);
      expectOperand = true;
    } else {
      num += char;
      expectOperand = false;
    }
  }
  if (num) tokens.push(parseFloat(num));
  return tokens;
}

function applyOp(a: number, b: number, op: string): number {
  switch (op) {
    case CALC_KEYS.add: return a + b;
    case CALC_KEYS.subtract: return a - b;
    case CALC_KEYS.multiply: return a * b;
    case CALC_KEYS.divide: return b === 0 ? NaN : a / b;
    default: return 0;
  }
}

function evalTokens(tokens: (number | string)[]): number {
  const numbers: number[] = [];
  const operators: string[] = [];

  const collapse = () => {
    const b = numbers.pop();
    const a = numbers.pop();
    const op = operators.pop();
    if (a === undefined || b === undefined || op === undefined) return;
    numbers.push(applyOp(a, b, op));
  };

  for (const token of tokens) {
    if (typeof token === 'number') {
      numbers.push(token);
    } else {
      while (operators.length > 0 && precedence(operators[operators.length - 1]) >= precedence(token)) {
        collapse();
      }
      operators.push(token);
    }
  }
  while (operators.length > 0) collapse();
  return numbers[0];
}

export function roundTo2(value: number): number {
  return Math.round(value * DECIMAL_SCALE) / DECIMAL_SCALE;
}

/**
 * Evaluates a calculator expression (`+ - * /`, parentheses not supported).
 * Rejects empty/incomplete input, division by zero, non-finite values, negative
 * results and amounts above MAX_AMOUNT_MINOR. Zero is a valid result.
 */
export function evaluate(expression: string): CalcResult {
  if (!expression.trim()) return { result: null, error: true };

  const tokens = tokenize(expression.replace(/,/g, CANONICAL_DECIMAL));
  if (tokens.length === 0) return { result: null, error: true };

  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index];
    if (typeof token !== 'string') continue;
    if (index === 0 && token !== CALC_KEYS.subtract) return { result: null, error: true };
    if (index === tokens.length - 1) return { result: null, error: true };
    if (typeof tokens[index - 1] === 'string') return { result: null, error: true };
  }

  const raw = evalTokens(tokens);
  if (!Number.isFinite(raw) || raw < 0) return { result: null, error: true };
  const result = roundTo2(raw);
  if (result > MAX_AMOUNT_MAJOR) return { result: null, error: true };
  return { result, error: false };
}

/**
 * Seeds the calculator from a stored amount: empty for null/zero, otherwise the
 * canonical decimal string with the trailing `.00` / zeros trimmed
 * (`1250 -> "12.5"`, `1200 -> "12"`).
 */
export function amountToExpression(minor: number | null | undefined): string {
  if (minor === null || minor === undefined || minor <= 0) return '';
  return (minor / MINOR_UNITS)
    .toFixed(DECIMALS)
    .replace(/\.00$/, '')
    .replace(/(\.\d)0$/, '$1');
}

/** Renders the internal dot expression with the list's decimal separator. */
export function toDisplayExpression(expression: string, separator: string): string {
  return separator === CANONICAL_DECIMAL
    ? expression
    : expression.replace(/\./g, separator);
}

/** Converts a calculator result (major units) to stored minor units. */
export function resultToMinor(result: number): number {
  return Math.round(result * MINOR_UNITS);
}

# 039 - Plan

## Core
- `utils/calculator.ts`: tokenizer/evaluator (precedence, sign folding, comma
  normalization, 2-decimal rounding, max/negative/zero rules), `amountToExpression`
  (non-zero prefill, trimmed), `toDisplayExpression` (list separator),
  `resultToMinor`.
- `CALC_KEYS` in `constants/types`; `ICONS.calculator` / `ICONS.backspace`.

## Modal
- `CalculatorModal` (ModalShell + header + display + 4×5 keypad + footer):
  expression, live `= result`, error state, accept returns minor units.
- Seeds on open from `initialMinor`; digits append, `=` collapses, `C` clears,
  backspace deletes.

## Integration
- `ItemFormFields`: calculator button in the Amount `FormField` right slot;
  accept → `draft.onAmountChange(formatMinor(minor))`; remove the 6 px padding
  override so the shared 12 px applies.
- `AddItemBar`: calculator button after the amount input in the numeric row;
  same accept path.

## i18n
- `a11y_calculator`, `calc_title`, `calc_accept`, `calc_cancel`, `calc_error`,
  `calc_backspace` in all 9 packs.

## Tests
- Util: precedence/associativity, comma/dot, negatives, zero, rounding, limits,
  malformed expressions, helpers.
- Modal: prefill/empty, separators, keypad/clear/backspace/equals, zero, error,
  accept payload.
- Add bar + item modal: open → calculate → accepted amount, separator, and the
  12 px padding.
- Docs/spec/roadmap/changelog/harness.

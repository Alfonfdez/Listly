# 039 - Calculator for numeric amounts

Give numeric lists a calculator so an amount can be computed (`2 + 3 × 4`) and
accepted straight into the Importe/Amount field, both when adding a compact item
and when editing one.

## Requirements

1. **Calculator**
   - A calculator button opens a modal keypad only where an amount field exists
     (numeric lists): the compact add bar and the item edit modal.
   - Keys: `0-9`, decimal, `C`, backspace, `+ − × ÷`, `=`; operator precedence and
     left associativity; safe evaluation (no `eval`).
   - Decimal key/display use the list's separator (comma or dot).
   - Accept disabled for empty/invalid expressions, division by zero, negative
     results or amounts above `MAX_AMOUNT_MINOR` (999,999.99); **0 is valid**.
   - Opening seeds the expression from the current amount only when it is
     non-zero (trailing `.00`/zeros trimmed); zero/empty opens empty. Digits
     append, `C` clears.
   - Accepting replaces the amount with the result; cancelling leaves it
     untouched.
   - The keypad keeps the shared modal footer spacing
     (`MODAL_FOOTER_TOP_MARGIN`, 16 px) above the footer divider so the bottom
     key row never touches the line.
2. **Importe padding**
   - The edit-modal Amount field uses the same 12 px horizontal padding as Name
     and Note (the previous 6 px override is removed).
3. **Accessibility**
   - Calculator buttons have labels; the launch button uses `a11y_calculator`;
     decorative icons are hidden.

## Acceptance criteria

- [x] A numeric add bar and the edit-item modal show a calculator button.
- [x] `2 + 3 × 4 =` accepts 14 and writes it to the amount with the list separator.
- [x] The calculator opens prefilled for a non-zero amount and empty for zero/blank; `C` clears.
- [x] 0 is accepted; negative/over-max/div-by-zero show an error and keep Accept disabled.
- [x] The edit Amount field has the same 12 px left padding as Name/Note.
- [x] The keypad bottom row has clearance above the footer divider.
- [x] `npm run test:all` is green, and the flow is checked on the phone.

Spec: spec/features/039-calculator/.

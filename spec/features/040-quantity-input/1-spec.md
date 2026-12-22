# 040 - Editable quantity input

Let a numeric list's quantity be typed directly (for example `99`) instead of
tapping the stepper dozens of times, and cap it at a 4-digit maximum that still
fits the compact numeric row at Large text with the calculator icon present.

## Requirements

1. **Editable quantity**
   - The value between `-` and `+` is a `TextInput`, in the compact add bar and
     in the item edit modal.
   - Number pad / `inputMode="numeric"`; only digits are kept (decimal,
     separator, sign and spaces are stripped); `maxLength` is the digit count of
     the cap (4).
   - `selectTextOnFocus` so tapping and typing replaces the value without
     clearing it first; `returnKeyType="done"` and blur on submit.
   - Typing updates the line total live. Empty is allowed while typing and
     normalises to `0` on blur; values clamp to `0 .. 9,999`.
   - `+` / `-` keep working, update the input text and disable at the bounds
     (9,999 and 0).
2. **Limit**
   - `MAX_QUANTITY` becomes **9,999** (was 99,999); a new item still starts at
     **1**.
   - Backups written under the old 99,999 cap still import
     (`LEGACY_MAX_QUANTITY = 99,999`); the UI, steppers and new exports stay at
     9,999. No existing row is migrated or clamped.
3. **Layout**
   - The quantity value slot is font-scale aware (`fs(44) × OS fontScale`) with
     no horizontal padding and tabular digits; compact stepper buttons shrink
     from 26 to 24 dp.
   - Above a 1.15 effective text scale (Large app text or a larger OS font
     scale) the compact numeric row stacks into Amount + calculator on one line
     and Quantity + Total on the next, so the Amount input keeps a usable width.
     Above a 1.5 effective scale, Total moves to its own full-width row so the
     complete value stays inside the modal.
   - At 375 px, with Large app text and the largest OS font scale, `9999` stays
     fully visible with the caret and the Amount / Quantity / Total controls stay
     aligned.
   - The stepper row height scales with the same single-line control height as
     the composer input, so the value and step buttons stay aligned with the
     Amount field at large OS font scales.

## Acceptance criteria

- [x] Typing `99` on a selected value replaces it and the line total updates
      immediately.
- [x] Non-digit characters (`.`, `,`, `-`, spaces) are stripped; 4 digits max;
      values clamp at 9,999.
- [x] Empty becomes `0` on blur; `+` is disabled at 9,999 and `-` at 0; the
      steppers update the input text.
- [x] Legacy backups with quantities 10,000..99,999 still import; values above
      99,999 are rejected.
- [x] At 375 px with Large app text and the maximum OS font scale, `9999` and
      the whole numeric row fit without clipping.
- [x] `npm run test:all` is green and the flow is checked on the phone.

Spec: spec/features/040-quantity-input/.

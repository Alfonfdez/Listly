# 040 - Plan

## Core
- `constants/types`: `MAX_QUANTITY` 99,999 -> 9,999.
- `database/backup`: `LEGACY_MAX_QUANTITY = 99,999` accepted on import only;
  new backups can only carry <= 9,999.
- `utils/numeric`: `clampQuantity` now caps at the new `MAX_QUANTITY` (no code
  change needed); `lineTotalMinor` still clamps to `MAX_AMOUNT_MINOR`.

## QuantityStepper
- Replace the read-only `Text` with a controlled `TextInput`; keep `text` state
  so the field can be empty while typing.
- Sanitize to digits, slice to `MAX_DIGITS` (4), parse, clamp; sync the text
  from sibling changes while unfocused; normalise on blur/submit.
- Steppers call a shared `apply()` that clamps and updates the text; disable at
  the bounds.
- Width `fs(44) * fontScale`, `paddingHorizontal: 0`, centered, tabular digits;
  compact buttons 26 -> 24.

## Layout
- `useStackedNumericRow` returns true for Large app text or `fontScale > 1.15`;
  the edit modal and add bar then render Amount + calculator on one row and
  Quantity + Total on the next, keeping the Amount input usable.

## Tests
- QuantityStepper: typing, sanitization, 4-digit truncation/cap, empty -> 0 on
  blur, bounds disabled, steppers update the text, numeric props.
- Add bar and edit modal: typed quantity updates the live line total.
- Numeric: clamp at `MAX_QUANTITY`.
- Backup: legacy 10,000..99,999 imports, > 99,999 rejected, new exports stay at
  the cap.

## Docs
- Feature 040 spec/plan/tasks, spec 026 quantity requirement, roadmap,
  changelog, harness counts.

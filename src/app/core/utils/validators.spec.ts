import { FormControl } from '@angular/forms';
import { maxCapacityValidator, minDateValidator, trimmedMinLength } from './validators';

describe('custom validators', () => {
  it('trimmedMinLength rejects blank or whitespace-only values', () => {
    const validator = trimmedMinLength(4);
    expect(validator(new FormControl('   '))).toEqual({ required: true });
    expect(validator(new FormControl('  ab '))).toEqual({
      trimmedMinLength: { requiredLength: 4, actualLength: 2 },
    });
    expect(validator(new FormControl('  abcd '))).toBeNull();
  });

  it('maxCapacityValidator enforces lower and dynamic upper bounds', () => {
    let max = 12;
    const validator = maxCapacityValidator(() => max);
    expect(validator(new FormControl(0))).toEqual({ min: { min: 1, actual: 0 } });
    expect(validator(new FormControl(15))).toEqual({ maxCapacity: { max: 12, actual: 15 } });
    expect(validator(new FormControl(12))).toBeNull();
    max = 20;
    expect(validator(new FormControl(15))).toBeNull();
  });

  it('minDateValidator rejects dates earlier than minimum ISO date', () => {
    const validator = minDateValidator('2026-12-20');
    expect(validator(new FormControl('2026-12-19'))).toEqual({
      minDate: { minDate: '2026-12-20', actual: '2026-12-19' },
    });
    expect(validator(new FormControl('2026-12-20'))).toBeNull();
    expect(validator(new FormControl('2026-12-25'))).toBeNull();
  });
});

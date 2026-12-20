import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function trimmedMinLength(min: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = typeof control.value === 'string' ? control.value.trim() : '';
    if (!value) {
      return { required: true };
    }
    return value.length >= min
      ? null
      : { trimmedMinLength: { requiredLength: min, actualLength: value.length } };
  };
}

export function maxCapacityValidator(getMaxCapacity: () => number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = Number(control.value);
    const max = getMaxCapacity();
    if (Number.isNaN(value) || value < 1) {
      return { min: { min: 1, actual: value } };
    }
    if (max > 0 && value > max) {
      return { maxCapacity: { max, actual: value } };
    }
    return null;
  };
}

export function minDateValidator(minDateIso: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = typeof control.value === 'string' ? control.value : '';
    if (!value) return null;
    return value >= minDateIso ? null : { minDate: { minDate: minDateIso, actual: value } };
  };
}

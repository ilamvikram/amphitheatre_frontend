// edit-booking-modal.component.ts
import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormControl,
  Validators,
} from '@angular/forms';
import parsePhoneNumberFromString from 'libphonenumber-js';
import { ClientService } from '../client.service';
import { NzModalService } from 'ng-zorro-antd/modal';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-edit-booking-modal',
  templateUrl: './edit-booking-modal.component.html',
  styleUrls: ['./edit-booking-modal.component.scss'],
})
export class EditBookingModalComponent implements OnInit, OnChanges {
  @Input() isVisible: boolean = false;
  @Input() booking: any;
  @Output() onSave: EventEmitter<any> = new EventEmitter();
  @Output() onCancel: EventEmitter<void> = new EventEmitter();

  isSaving: boolean = false;
  minDate: Date = new Date();
  maxDate: Date = new Date(new Date().setDate(new Date().getDate() + 60));
  currentYear = new Date().getFullYear();
  countrycd: any[] = [];
  // Define the form
  editForm: FormGroup = this.fb.group({
    name: new FormControl(null, Validators.required),
    country_code: new FormControl('+91', Validators.required),
    mobile: new FormControl(null, [Validators.required]),
    email: new FormControl(null, [
      Validators.required,
      Validators.pattern('[a-zA-Z0-9._-]+@[a-z]+\\.+[a-z]+'),
    ]),
    start_date: new FormControl('', Validators.required),
    end_date: new FormControl(null),
    event_type: new FormControl(null),
    participants: new FormControl(null),
    slot: new FormControl(null),
    total_amount: new FormControl(null),
    paid_amount: new FormControl(null),
    status: new FormControl(null),
    notes: new FormControl(null),
  });

  eventTypes: string[] = ['Birthday', 'Wedding', 'Corporate', 'Other'];
  participantOptions = [
    { label: '1 to 50', value: '1 to 50' },
    { label: '50 to 100', value: '50 to 100' },
    { label: '100 to 200', value: '100 to 200' },
    { label: '200 to 300', value: '200 to 300' },
    { label: '300 to 350', value: '300 to 350' },
  ];
  slotOptions = [
    { label: 'Morning', value: 1 },
    { label: 'Evening', value: 2 },
    { label: 'Full Day', value: 3 },
  ];

  statusOptions = [
    { label: 'Pre-Booked' },
    { label: 'Booked' },
    { label: 'Closed' },
  ];

  isInvalid(controlName: string): boolean {
    const control = this.editForm.get(controlName);
    return !!(control && control.invalid && control.touched);
  }

  constructor(
    private fb: FormBuilder,
    private service: ClientService,
    private modal: NzModalService,
    private router: Router
  ) {
    const savedDialCode = '+91';
    this.updatePhoneNumber(savedDialCode);
  }

  ngOnInit(): void {
    this.service.countrycodes().subscribe((res: any) => {
      this.countrycd = res;
    });

    this.editForm.get('start_date')?.valueChanges.subscribe(() => {
      this.editForm.get('end_date')?.reset(); // clear end_date when start_date changes
    });
  }

  ngOnChanges(): void {
    if (this.booking) {
      this.editForm.patchValue(this.booking);
    }
  }

  // Phone number validation
  phoneNumberValidator(dialCode: string): any {
    return (control: any) => {
      const rawValue = control.value || '';
      const fullValue = dialCode + rawValue; // Combine the dial code and raw phone number for validation

      const phoneNumber = parsePhoneNumberFromString(fullValue);
      if (phoneNumber && phoneNumber.isValid()) {
        return null; // Validation passed
      }
      return { invalidPhoneNumber: true }; // Validation failed
    };
  }
  // Disable dates for the start_date picker (from today to 60 days later)
  disabledStartDate = (current: Date): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const max = new Date(today);
    max.setDate(today.getDate() + 60);

    const selected = new Date(current);
    selected.setHours(0, 0, 0, 0);

    return selected < today || selected > max;
  };

  disabledEndDate = (current: Date): boolean => {
    const startDate = this.editForm.get('start_date')?.value;

    if (!startDate) return true;

    const min = new Date(startDate);
    min.setHours(0, 0, 0, 0);

    const max = new Date(min);
    max.setDate(min.getDate() + 30);

    const selected = new Date(current);
    selected.setHours(0, 0, 0, 0);

    return selected < min || selected > max;
  };

  onTextInput(event: any): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (
      charCode > 32 &&
      (charCode < 65 || charCode > 90) &&
      (charCode < 97 || charCode > 122)
    ) {
      return false;
    }
    return true;
  }

  numberOnly(event: any): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  // Handle country code change
  onCountryChange(event: any): void {
    if (event) {
      const selectedDialCode = event;
      this.editForm.get('mobile')?.setValue(null); // Reset mobile input when country code changes
      this.updatePhoneNumber(selectedDialCode);
    }
  }

  // Update phone number with the selected country code
  updatePhoneNumber(dialCode: string): void {
    const control = this.editForm.get('mobile');
    if (control) {
      const currentValue = control.value || '';
      if (!currentValue.startsWith(dialCode)) {
        control.setValue(dialCode + currentValue);
      }
      control.setValidators([
        Validators.required,
        this.phoneNumberValidator(dialCode),
      ]);
      control.updateValueAndValidity();
    }
  }

  // Handle phone number input
  onPhoneNumberInput(event: Event, dialCode: string) {
    const input = event.target as HTMLInputElement;
    let value = input.value;

    // Ensure value starts with dial code (for display), but do NOT modify input.value
    if (!value.startsWith(dialCode)) {
      // Let user type freely; don't force prefix in input field
      return;
    }

    const valueWithoutDialCode = value.replace(dialCode, '').trim();
    this.editForm
      .get('mobile')
      ?.setValue(valueWithoutDialCode, { emitEvent: false });
  }

  // Handle form submission
  submitEditForm(): void {
    if (this.editForm.value.start_date) {
      const parsedStart = new Date(this.editForm.value.start_date);
      if (!isNaN(parsedStart.getTime())) {
        this.editForm.value.start_date = parsedStart
          .toISOString()
          .split('T')[0];
      }
    }

    if (this.editForm.value.end_date) {
      const parsedEnd = new Date(this.editForm.value.end_date);
      if (!isNaN(parsedEnd.getTime())) {
        this.editForm.value.end_date = parsedEnd.toISOString().split('T')[0];
      }
    } else {
      this.editForm.value.end_date = this.editForm.value.start_date;
    }
    if (this.editForm.invalid) return;
    this.isSaving = true;

    const updatedBooking = { ...this.booking, ...this.editForm.value };

    this.service.updateBooking(this.booking.id, updatedBooking).subscribe({
      next: (res) => {
        this.onSave.emit(res);
        this.isSaving = false;
      },
      // error: () => {
      //   this.isSaving = false;
      // }
      error: (error: HttpErrorResponse) => {
        const errorModal = this.modal.error({
          nzTitle: 'Error',
          nzContent: error.error['message'],
        });
        this.isSaving = false;
        setTimeout(() => {
          errorModal.close();
          this.router.navigate(['/admin/calender']);
        }, 3000);
      },
    });
  }
  // Handle cancel
  handleCancel(): void {
    this.onCancel.emit();
  }
}

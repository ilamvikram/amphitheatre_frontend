import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import parsePhoneNumberFromString from 'libphonenumber-js';
import { ClientService } from '../client.service';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-booking-form',
  templateUrl: './booking-form.component.html',
  styleUrl: './booking-form.component.scss',
})
export class BookingFormComponent {
  @Input() isVisible: boolean = false;
  @Input() contact: any;
  @Output() closeModal = new EventEmitter<void>();
  features: any[] = [];
  bookingOptions: any[] = [];
  pricingOptions: any[] = [];
  vendors: any[] = [];
  imageChunks: string[][] = [];
  ischeck: boolean = false;
  iscontact: boolean = false;
  minDate: Date = new Date();
  maxDate: Date = new Date(new Date().setDate(new Date().getDate() + 60));
  currentYear = new Date().getFullYear();
  responseData: any;
  showContent: boolean = true;
  countrycd: any = [];
  itemsPerPage = 5;
  currentIndex = 0;
  paginatedFeatures: any[] = [];
  isScrolled = false;
  isNavbarCollapsed = true;
  activeSection: string = '';
  contacts: any[] = [];

  constructor(
    private service: ClientService,
    private modal: NzModalService,
    private notification: NzNotificationService,
    private router:Router
  ) {
    const savedDialCode = '+91';
    this.updatePhoneNumber(savedDialCode);
  }

  createNotification(type: string, title: string, desc: string): void {
    this.notification.create(type, title, desc);
  }

  ngOnChanges(): void {
    if (this.contact) {
      this.bookingForm.patchValue({
        name: this.contact.name,
        // country_code: this.contact.country_code || '+91',
        mobile: this.contact.mobile,
        email: this.contact.email,
        start_date: this.contact.start_date,
        end_date: this.contact.end_date,
        event_type: this.contact.event_type,
        participants: this.contact.participants,
      });
      // this.updatePhoneNumber(this.contact.country_code || '+91');
    }
  }
  onCancel(): void {
    this.bookingForm.reset();
    this.bookingForm.patchValue({ country_code: '+91' }); // Set default code again
    this.closeModal.emit(); // Notify parent to close the modal
  }
  ngOnInit() {
    this.fetchContactsForForm();

    this.bookingForm.get('start_date')?.valueChanges.subscribe(() => {
      this.bookingForm.get('end_date')?.reset(); // clear end_date when start_date changes
    });

    this.service.countrycodes().subscribe((res: any) => {
      this.countrycd = res;
    });
  }

  fetchContactsForForm() {
    this.service.getContactsBookingForm().subscribe((data) => {
      this.contacts = data;
      // if (this.contacts.length > 0) {
      //   const contact = this.contacts[0]; // You can decide how to choose which contact to populate

      //   // Populate the form fields with the contact data
      //   this.bookingForm.patchValue({
      //     name: contact.name,
      //     country_code: contact.country_code,
      //     mobile: contact.mobile, // Assuming "phone" is the field from API response
      //     email: contact.email,
      //     // You can set any other fields if needed
      //   });
      // }
    });
  }
  handleModalClose(): void {
    this.isVisible = false;
  }

  // // Disable dates for the start_date picker (from today to 60 days later)
  // disabledDate = (current: Date): boolean => {
  //   const today = new Date();
  //   today.setHours(0, 0, 0, 0);

  //   const max = new Date();
  //   max.setDate(today.getDate() + 60);
  //   max.setHours(0, 0, 0, 0);

  //   const selected = new Date(current);
  //   selected.setHours(0, 0, 0, 0);

  //   return selected < today || selected > max;
  // };

  // // Disable dates for end_date picker (must be between start_date and +30 days)
  // disabledDate2 = (current: Date): boolean => {
  //   const today = new Date();
  //   today.setHours(0, 0, 0, 0);

  //   const max = new Date();
  //   max.setDate(today.getDate() + 60);
  //   max.setHours(0, 0, 0, 0);

  //   const selected = new Date(current);
  //   selected.setHours(0, 0, 0, 0);

  //   return selected < today || selected > max;
  // };

  // disabledDate3 = (current: Date): boolean => {
  //   const today = new Date();
  //   today.setHours(0, 0, 0, 0);

  //   const max = new Date();
  //   max.setDate(today.getDate() + 60);
  //   max.setHours(0, 0, 0, 0);

  //   const selected = new Date(current);
  //   selected.setHours(0, 0, 0, 0);

  //   return selected < today || selected > max;
  // };

  // // Disable dates for the start_date picker (from today to 60 days later)
  //   disabledDate = (current: Date): boolean => {
  //     const today = new Date(this.minDate.setHours(0, 0, 0, 0));
  //     const max = new Date(this.maxDate.setHours(0, 0, 0, 0));
  //     const selected = new Date(current.setHours(0, 0, 0, 0));
  //     return selected < today || selected > max;
  //   };

  //   // Disable dates for end_date picker (must be between start_date and +30 days)
  //   disabledDate2 = (current: Date): boolean => {
  //     const today = new Date(this.minDate.setHours(0, 0, 0, 0));
  //     today.setHours(0, 0, 0, 0);

  //     const startDateStr = this.bookingForm.get('start_date')?.value;
  //     const min = startDateStr ? new Date(startDateStr) : today;
  //     min.setHours(0, 0, 0, 0);

  //     const max = new Date(min);
  //     max.setDate(min.getDate() + 30);

  //     const selected = new Date(current);
  //     selected.setHours(0, 0, 0, 0);

  //     return selected < min || selected > max;
  //   };

  //   disabledDate3 = (current: Date): boolean => {
  //     const today = new Date(this.minDate.setHours(0, 0, 0, 0));
  //     today.setHours(0, 0, 0, 0);

  //     const startDateStr = this.bookingForm.get('start_date')?.value;
  //     const min = startDateStr ? new Date(startDateStr) : today;
  //     min.setHours(0, 0, 0, 0);

  //     const max = new Date(min);
  //     max.setDate(min.getDate() + 30);

  //     const selected = new Date(current);
  //     selected.setHours(0, 0, 0, 0);

  //     return selected < min || selected > max;
  //   };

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
    const startDate = this.bookingForm.get('start_date')?.value;

    if (!startDate) return true;

    const min = new Date(startDate);
    min.setHours(0, 0, 0, 0);

    const max = new Date(min);
    max.setDate(min.getDate() + 30);

    const selected = new Date(current);
    selected.setHours(0, 0, 0, 0);

    return selected < min || selected > max;
  };

  phoneNumberValidator(dialCode: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const rawValue = control.value || '';
      const fullValue = dialCode + rawValue; // Combine the dial code and raw phone number for validation

      // Validate using the full phone number (including dial code)
      const phoneNumber = parsePhoneNumberFromString(fullValue);
      if (phoneNumber && phoneNumber.isValid()) {
        return null; // Validation passed
      }
      return { invalidPhoneNumber: true }; // Validation failed
    };
  }

  onCountryChange(event: any) {
    if (event) {
      const selectedDialCode = event; // Assuming event is just the dial code, not an object
      this.bookingForm.get('mobile')?.setValue(null); // Reset mobile input when country code changes
      this.updatePhoneNumber(selectedDialCode); // Update phone number with the new dial code
    }
  }

  updatePhoneNumber(dialCode: string) {
    const control = this.bookingForm.get('mobile');
    if (control) {
      const currentValue = control.value || '';
      // Ensure the input always starts with the dial code
      if (!currentValue.startsWith(dialCode)) {
        control.setValue(dialCode + currentValue); // Prepend the dial code
      }

      // Set validators for the updated value
      control.setValidators([
        Validators.required,
        this.phoneNumberValidator(dialCode),
      ]);
      control.updateValueAndValidity();
    }
  }

  onPhoneNumberInput(event: Event, dialCode: string) {
    const input = event.target as HTMLInputElement;
    let value = input.value;

    // Ensure value starts with dial code (for display), but do NOT modify input.value
    if (!value.startsWith(dialCode)) {
      // Let user type freely; don't force prefix in input field
      return;
    }
    // Extract the number part without dial code
    // Set the form control to the value without the dial code
    const valueWithoutDialCode = value.replace(dialCode, '').trim();
    this.bookingForm
      .get('mobile')
      ?.setValue(valueWithoutDialCode, { emitEvent: false });
  }

  isInvalid(controlName: string): boolean {
    const control = this.bookingForm.get(controlName);
    return !!(control && control.invalid && control.touched);
  }

  bookingForm = new FormGroup({
    name: new FormControl(null, Validators.required),
    country_code: new FormControl('+91', Validators.required),
    mobile: new FormControl('', [Validators.required]),
    email: new FormControl(null, [
      Validators.required,
      Validators.pattern('[a-zA-Z0-9._-]+@[a-z]+\\.+[a-z]+'),
    ]),
    start_date: new FormControl('', Validators.required),
    end_date: new FormControl<string | null>(null),
    event_type: new FormControl(null),
    slot: new FormControl(null, Validators.required),
    participants: new FormControl(null),
    total_amount: new FormControl(null, Validators.required),
    paid_amount: new FormControl(null, Validators.required),
    status: new FormControl(null, Validators.required),
    notes: new FormControl(null),
  });

  eventTypes = ['Birthday', 'Wedding', 'Corporate', 'Other'];
  
  slotOptions = [
    { label: 'Morning', value:'Morning' },
    { label: 'Evening', value: 'Evening' },
    { label: 'Full Day', value: 'Full Day' },
  ];

  
  participantOptions = [
    { label: '1 to 50', value: '1 to 50' },
    { label: '50 to 100', value: '50 to 100' },
    { label: '100 to 200', value: '100 to 200' },
    { label: '200 to 300', value: '200 to 300' },
    { label: '300 to 350', value: '300 to 350' },
  ];

  statusOptions = [
    { label: 'Pre-Booked' },
    { label: 'Booked' },
    { label: 'Closed' },
  ];

  onSubmit(): void {
    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched(); // Shows all errors
      return; 
    }
    const formValue = this.bookingForm.value;
    // If end_date is not set, use start_date 
    if (formValue.start_date) {
      const parsedStart = new Date(formValue.start_date);
      if (!isNaN(parsedStart.getTime())) {
        formValue.start_date = parsedStart.toISOString().split('T')[0];
      }
    }

    if (formValue.end_date) {
      const parsedEnd = new Date(formValue.end_date);
      if (!isNaN(parsedEnd.getTime())) {
        formValue.end_date = parsedEnd.toISOString().split('T')[0];
      }
    } else { 
      formValue.end_date = formValue.start_date;
    }

    if (this.bookingForm.valid) {
      this.service.submitBooking(formValue).subscribe({
        next: (response) => {
          this.createNotification('success', 'Success', 'Booking is Successful');
          this.isVisible = false;
          // this.service.updateContacts(this.contact.id,{status:1}).subscribe({
          //   next:(response)=>{

          //   },
          //   error:(error)=>{

          //   }
          // })
          this.bookingForm.reset();
          this.bookingForm.patchValue({ country_code: '+91' });
        },
        error: (error:HttpErrorResponse) => {
          console.log('kotti',error)
          const errorModal = this.modal.error({
            nzTitle: 'Error',
            nzContent: error.error['message'],
          });
          setTimeout(() => {
            errorModal.close()
            this.router.navigate(['/admin/calender']);
          }, 3000);
        },
      });
    } else {
      this.modal.error({
        nzTitle: 'Validation Error',
        nzContent: 'Please ensure all required fields are filled correctly.',
      });
    }
  }

  numberOnly(event: any): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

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
}

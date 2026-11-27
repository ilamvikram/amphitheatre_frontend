import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import parsePhoneNumberFromString from 'libphonenumber-js';
import { ClientService } from '../client.service';
import { NzUploadFile } from 'ng-zorro-antd/upload';
import { HttpHeaders } from '@angular/common/http';
import { NzNotificationService } from 'ng-zorro-antd/notification';
@Component({
  selector: 'app-vendor-form',
  templateUrl: './vendor-form.component.html',
  styleUrl: './vendor-form.component.scss',
})
export class VendorFormComponent implements OnInit, OnChanges {
  @Input() isVisible: boolean = false;
  @Input() vendor: any;
  @Output() closeModal = new EventEmitter<void>();
  isSaving: boolean = false;
  countrycd: any[] = [];
  vendors: any[] = [];
  isModalVisible = false;
  fileList: NzUploadFile[] = [];
  private GST_REGEX =
    /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}[Z]{1}[0-9A-Z]{1}$/;

  vendorForm: FormGroup = this.fb.group({
    name: new FormControl(null, Validators.required),
    company_name: new FormControl(null, Validators.required),
    country_code: new FormControl('+91', Validators.required),
    mobile: new FormControl('', [Validators.required]),
    email: new FormControl(null, [
      Validators.required,
      Validators.pattern('[a-zA-Z0-9._-]+@[a-z]+\\.+[a-z]+'),
    ]),
    address: new FormControl('', Validators.required),
    gst_no: new FormControl('', [
      Validators.required,
      Validators.pattern(this.GST_REGEX),
    ]),
    document: new FormControl('', Validators.required),
    document_name: new FormControl('', Validators.required),
  });

  isInvalid(controlName: string): boolean {
    const control = this.vendorForm.get(controlName);
    return !!(control && control.invalid && control.touched);
  }

  constructor(
    private fb: FormBuilder,
    private service: ClientService,
    private notification: NzNotificationService
  ) {
    const savedDialCode = '+91';
    this.updatePhoneNumber(savedDialCode);
  }

  createNotification(type: string, title: string, desc: string): void {
    this.notification.create(type, title, desc);
  }

  ngOnInit(): void {
    this.service.countrycodes().subscribe((res: any) => {
      this.countrycd = res;
    });
  }

  ngOnChanges(): void {}
  beforeUpload = (file: NzUploadFile): boolean => {
    this.fileList = [file];
    this.convertFileToBase64(file);
    return false; // prevent auto upload
  };

  convertFileToBase64(file: NzUploadFile): void {
    const reader = new FileReader();
    reader.readAsDataURL(file as any); // Convert file to Base64

    reader.onload = () => {
      const base64File = reader.result as string;
      this.vendorForm.patchValue({
        document: base64File,
        document_name: file.name,
      });
    };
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
      this.vendorForm.get('mobile')?.setValue(null); // Reset mobile input when country code changes
      this.updatePhoneNumber(selectedDialCode);
    }
  }

  // Update phone number with the selected country code
  updatePhoneNumber(dialCode: string): void {
    const control = this.vendorForm.get('mobile');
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

  onRemoveFile(file: NzUploadFile): boolean {
    this.fileList = this.fileList.filter((f) => f.uid !== file.uid);
    return true; // Confirm removal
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
    // Extract the number part without dial code
    const valueWithoutDialCode = value.replace(dialCode, '').trim();
    this.vendorForm
      .get('mobile')
      ?.setValue(valueWithoutDialCode, { emitEvent: false });
  }

  // Submit the form
  onSubmit(): void {
    if (this.vendorForm.invalid) {
      this.vendorForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;

    const payload = {
      ...this.vendorForm.value,
      document: this.vendorForm.value.document,
      document_name: this.vendorForm.value.document_name,
    };

    this.service.addVendor(payload).subscribe({
      next: (response) => {
        console.log('Vendor added successfully', response);
        this.createNotification('success', 'Success', 'Booking Confirmed');
        this.isSaving = false;
        this.isVisible = false;
        this.vendorForm.reset();
        this.fileList = [];
      },
      error: (error) => {
        console.error('Error adding vendor', error);
        this.createNotification('error', 'Failed', 'Vendor creation failed');
        this.isSaving = false;
      },
    });
  }

  // Handle form reset (cancel)
  onCancel(): void {
    this.vendorForm.reset();
    this.fileList = [];
    this.closeModal.emit(); // Notify parent to close the modal
    const savedDialCode = '+91';
    this.vendorForm.patchValue({ country_code: savedDialCode });
    this.updatePhoneNumber(savedDialCode);
  }
  handleModalClose(): void {
    this.isVisible = false;
  }
}

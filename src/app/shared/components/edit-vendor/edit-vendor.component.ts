import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ClientService } from '../client.service';
import parsePhoneNumberFromString from 'libphonenumber-js';
import { NzUploadFile } from 'ng-zorro-antd/upload';

@Component({
  selector: 'app-edit-vendor',
  templateUrl: './edit-vendor.component.html',
  styleUrl: './edit-vendor.component.scss',
})
export class EditVendorComponent {
  @Input() isVisible: boolean = true;
  @Input() vendor: any;
  @Output() onSave: EventEmitter<any> = new EventEmitter();
  @Output() onCancel: EventEmitter<void> = new EventEmitter();

  isSaving: boolean = false;
  countrycd: any[] = [];
  fileList: NzUploadFile[] = [];
  constructor(private fb: FormBuilder, private service: ClientService) {
    const savedDialCode = '+91';
    this.updatePhoneNumber(savedDialCode);
  }

  ngOnInit(): void {
    this.service.countrycodes().subscribe((res: any) => {
      this.countrycd = res;
    });
  }

  ngOnChanges(): void {
    console.log('isVisible:', this.isVisible);
    if (this.vendor) {
      this.vendorForm.patchValue({
        ...this.vendor,
        document: '', // Don't pre-fill base64, just show link
      });

      if (this.vendor.document_path) {
        const fileName = this.vendor.document_name || 'Uploaded Document';
        this.fileList = [
          {
            uid: '-1',
            name: fileName,
            status: 'done',
            url: this.vendor.document_path,
          },
        ];
      }
    }
  }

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
        document: base64File, // base64 string with MIME type
      });
    };
  }
  isInvalid(controlName: string): boolean {
    const control = this.vendorForm.get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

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
    document: new FormControl(null),
  });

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
    this.vendorForm
      .get('mobile')
      ?.setValue(valueWithoutDialCode, { emitEvent: false });
  }

  onRemoveFile(file: NzUploadFile): void {
    this.fileList = [];
    this.vendorForm.value.document = '';
    this.vendorForm.value.document_name = null;
  }

  submitEditForm(): void {
    if (this.vendorForm.invalid) return;
    this.isSaving = true;

    const updatedVendor = { ...this.vendor, ...this.vendorForm.value };

    if (
      this.vendorForm.value.document &&
      this.vendorForm.value.document.startsWith('data:')
    ) {
      updatedVendor.document = this.vendorForm.value.document;
      if (this.fileList?.[0]?.name) {
        updatedVendor.document_name = this.fileList[0].name;
      }
    }

    delete updatedVendor.document_path;

    this.service.updatedVendor(this.vendor.id, updatedVendor).subscribe({
      next: (res) => {
        this.onSave.emit(res);
        this.isSaving = false;
      },
      error: () => {
        this.isSaving = false;
      },
    });
  }
  // Handle cancel
  handleCancel(): void {
    this.onCancel.emit();
  }
}

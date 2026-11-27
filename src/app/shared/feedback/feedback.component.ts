import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ClientService } from '../components/client.service';
@Component({
  selector: 'app-feedback',
  templateUrl: './feedback.component.html',
  styleUrl: './feedback.component.scss',
})
export class FeedbackComponent {
  @Input() isVisible: boolean = false;
  @Output() closeModal = new EventEmitter<void>();
  isFeedbackVisible = false;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private message: NzMessageService,
    private clientService: ClientService
  ) {}

  feedbackForm = new FormGroup({
    message: new FormControl('', [
      Validators.required,
      Validators.minLength(3),
    ]),
    name: new FormControl(null, [Validators.required, Validators.minLength(3)]),
    mobile: new FormControl(null, [Validators.pattern(/^[6-9]\d{9}$/gi)]),
    rating: new FormControl(null, [Validators.required, Validators.min(1)]),
    email: new FormControl(null, [
      Validators.pattern('[a-zA-Z0-9._-]+@[a-z]+\\.+[a-z]+'),
    ]),
    feedback_status: new FormControl(false),
  });

isInvalid(controlName: string): boolean {
  const control = this.feedbackForm.get(controlName);
  return !!(control && control.invalid && this.submitted);
}


  openFeedbackModal() {
    this.isFeedbackVisible = true;
  }


  handleCancel() {
    this.closeModal.emit();
    this.isFeedbackVisible = false;
    if (this.feedbackForm) {
    this.feedbackForm.reset();
    this.feedbackForm.markAsPristine();
    this.feedbackForm.markAsUntouched();
    this.submitted = false;  // very important: reset flag when closing
  }
  }

  limitLines(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    const lines = textarea.value.split('\n');

    if (lines.length > 4) {
      textarea.value = lines.slice(0, 4).join('\n');
      this.feedbackForm.get('message')?.setValue(textarea.value);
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

  submitted = false;

  submitFeedback() {
    this.submitted = true;
    if (this.feedbackForm.invalid) {
      this.feedbackForm.markAllAsTouched();
      return;
    }

    if (this.feedbackForm.get('feedback_status')?.value == null) {
      this.feedbackForm.patchValue({ feedback_status: false });
    }

    this.clientService.submitFeedback(this.feedbackForm.value).subscribe(() => {
      console.log(this.feedbackForm.value);
      this.message.success('Thanks for your feedback!');
      this.isFeedbackVisible = false;
      this.feedbackForm.reset();
      this.isVisible = false;
      this.closeModal.emit();
      this.submitted = false;
      // window.location.reload();
    });
  }
}

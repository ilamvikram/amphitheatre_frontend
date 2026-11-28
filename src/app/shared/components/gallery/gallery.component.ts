import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { ClientService } from '../client.service';
import { NzMessageService } from 'ng-zorro-antd/message';
@Component({
  selector: 'app-gallery',
  templateUrl: './gallery.component.html',
  styleUrl: './gallery.component.scss',
})
export class GalleryComponent {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  gallery: boolean = true;
  galleryPhotos: boolean = false;
  addEvent: boolean = false;
  uploadedImages: string[] = [];
  maxUploads = 10;
  selectedImageSrc: string | null = null;
  iscontact: boolean = false;

  isdelete: boolean = false;
  deleteIndex: number | null = null;
  isUploadedImage: boolean = false;

  isCover: boolean = false;
  selectedCoverIndex: number | null = null;
  imageUrl: string = '../../../../assets/icons/download.svg';
  galleryValues: any;
  isdeleteGallery: boolean = false;
  event_id: any;
  isUpdateGallery: boolean = false;
  eventList: any[] = [];
  filteredEventList: any[] = [];
  error_event: any = null;

  constructor(
    private service: ClientService,
    private message: NzMessageService
  ) {}

  eventForm = new FormGroup({
    event_type: new FormControl(null, [
      Validators.required,
      this.eventNameValidator,
    ]),
    images: new FormArray([]),
  });

  eventNameValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value || '';
    if (value.trim().length === 0) {
      return { onlySpaces: true };
    }
    const letterCount = (value.match(/[a-zA-Z]/g) || []).length;
    if (letterCount < 3) {
      return { minLetters: true };
    }
    if (/\s{3,}/.test(value)) {
      return { multipleSpaces: true };
    }

    return null;
  }

  onSearchEnter(event: KeyboardEvent): void {
    event.preventDefault();
    this.onSearch(event);
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.toLowerCase();
    this.filteredEventList = this.eventList.filter((item) =>
      item.event_type?.toLowerCase().includes(value)
    );
  }

  triggerFileUpload(fileInput: HTMLInputElement): void {
    fileInput.click();
  }

  onFileSelected(event: Event): void {
    const target = event.target as HTMLInputElement;

    if (target.files && target.files.length > 0) {
      const files: FileList = target.files;
      const availableSlots = this.maxUploads - this.totalImagesCount;

      if (availableSlots <= 0) {
        const type = 'error';
        this.message.create(type, 'You can only upload up to 10 images.', {
          nzDuration: 3000,
        });
        target.value = '';
        return;
      }

      if (this.uploadedImages.length + this.galleryValues?.images.length > 10) {
        const type = 'error';
        this.message.create(type, 'You can upload maximum of 10 images', {
          nzDuration: 3000,
        });
        return;
      }

      let added = 0;
      for (let i = 0; i < files.length && added < availableSlots; i++) {
        const file = files[i];

        // Validate image type
        if (!file.type.startsWith('image/')) continue;

        // Validate image size (10MB)
        if (file.size > 10 * 1024 * 1024) {
          const type = 'error';
          this.message.create(type, 'Filesize exceeds 10MB and was skipped.', {
            nzDuration: 3000,
          });
          continue;
        }

        const reader = new FileReader();
        reader.onload = () => {
          const base64 = reader.result as string;
          this.uploadedImages.push(base64);
          localStorage.setItem(
            'uploadedImages',
            JSON.stringify(this.uploadedImages)
          );
        };
        reader.readAsDataURL(file);

        added++;
      }

      target.value = ''; // reset file input
    }
  }

  get totalImagesCount(): number {
    return this.uploadedImages.length + this.galleryValues?.images.length;
  }

  canUploadMore(): boolean {
    return this.totalImagesCount < this.maxUploads;
  }

  viewImage(index: number, isUploaded: boolean): void {
    let imageSrc: string;

    if (isUploaded) {
      // base64 string stored in uploadedImages
      imageSrc = this.uploadedImages[index];

      // Convert base64 to Blob URL (to avoid window.open length limit)
      const base64PrefixMatch = imageSrc.match(
        /^data:image\/(png|jpeg|jpg|gif|bmp|webp|svg\+xml|svg);base64,/
      );
      let base64String = imageSrc;
      let mimeType = 'image/png'; // default

      if (base64PrefixMatch) {
        mimeType = `image/${base64PrefixMatch[1]}`;
        base64String = imageSrc.replace(
          /^data:image\/(png|jpeg|jpg|gif|bmp|webp|svg\+xml|svg);base64,/,
          ''
        );
      }

      const byteCharacters = atob(base64String);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });
      const url = URL.createObjectURL(blob);
      // window.open(url, '_blank');
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } else {
      imageSrc = this.galleryValues.images[index];
      // window.open(imageSrc, '_blank');
    }
    this.selectedImageSrc = imageSrc;
    this.iscontact = true;
  }

  EditGallery(event: any): void {
    this.galleryValues = event;
    this.uploadedImages = [];
    this.galleryPhotos = true;
    this.gallery = false;
  }

  backGallery(): void {
    this.gallery = true;
    this.galleryPhotos = false;
    localStorage.removeItem('uploadedImages');
    this.uploadedImages = [];
  }

  isupdateGallery() {
    this.isUpdateGallery = true;
  }

  updateGalleryCancel() {
    this.isUpdateGallery = false;
  }

  async updateGallery() {
    const id = this.galleryValues.id;
    const existingUrls = this.galleryValues?.images || [];
    const uploaded = this.uploadedImages || [];

    // Convert all existing URLs to base64
    const existingBase64 = await Promise.all(
      existingUrls.map((url: any) => this.convertImageUrlToBase64(url))
    );

    // uploadedImages are presumably already base64, so just combine them
    const allImagesBase64 = [...existingBase64, ...uploaded];

    const data = {
      event_type: this.galleryValues.event_type?.trim(),
      images: allImagesBase64,
    };

    // Rule 1: No 3 or more continuous spaces
    if (/\s{3,}/.test(data.event_type)) {
      this.isUpdateGallery = false;
      this.error_event =
        'Event name cannot contain 3 or more consecutive spaces.';
      return; // Stop submission
    }

    // Rule 2: At least 3 valid non-space characters
    const nonSpaceChars = data.event_type.replace(/\s/g, '');
    if (nonSpaceChars.length < 3) {
      this.isUpdateGallery = false;
      this.error_event =
        'Event name must contain at least 3 characters (letters, numbers, or symbols).';
      return; // Stop submission
    }

    this.isUpdateGallery = true;
    this.error_event = null;

    this.service.addEvent_patch(data, id).subscribe({
      next: (res: any) => {
        this.isUpdateGallery = false;
        const type = 'success';
        this.message.create(type, 'Event gallery updated Successfully', {
          nzDuration: 3000,
        });

        this.get();
        this.error_event = null;
        setTimeout(() => {
          window.location.reload();
        }, 3100);
      },
      error: (err) => {
        this.isUpdateGallery = false;
        // this.error_event = err.image_format;
        const type = 'error';
        this.message.create(
          type,
          err.image_error?.image_format ?? 'An unexpected error occurred.',
          { nzDuration: 3000 }
        );
      },
    });
  }

  convertImageUrlToBase64(url: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject('Canvas context not available');
          return;
        }
        ctx.drawImage(img, 0, 0);
        const dataURL = canvas.toDataURL('image/png');
        resolve(dataURL);
      };
      img.onerror = () => reject('Could not load image at ' + url);
      img.src = url;
    });
  }

  imageBack() {
    this.iscontact = false;
  }

  eventBack() {
    this.addEvent = false;
    this.eventForm.reset();
    this.error_event = null;
  }
  openEvent() {
    this.eventForm.reset();
    this.addEvent = true;
  }

  nameInput() {
    this.error_event = null;
    this.eventForm.get('event_type')?.updateValueAndValidity();
  }

  eventOk() {
    if (this.eventForm.invalid) {
      this.eventForm.markAllAsTouched();
      return;
    }

    this.service.addEvent(this.eventForm.value).subscribe({
      next: (res: any) => {
        console.log('Event added successfully:', res);
        this.eventForm.reset();
        this.get();
        this.addEvent = false;
        this.error_event = null;
        const type = 'success';
        this.message.create(type, 'Event created Successfully', {
          nzDuration: 3000,
        });
      },
      error: (err) => {
        this.error_event = 'Event name is already Exist';
      },
    });
  }

  // cover Image with confirmation

  coverCancel() {
    this.isCover = false;
    this.selectedCoverIndex = null;
  }

  setCoverImage(index: number): void {
    this.selectedCoverIndex = index;
    this.isCover = true;
  }

  cover(): void {
    if (this.selectedCoverIndex !== null) {
      const selected = this.galleryValues?.images[this.selectedCoverIndex];
      this.galleryValues?.images.splice(this.selectedCoverIndex, 1);
      this.galleryValues?.images.unshift(selected);
      this.selectedCoverIndex = null;
      this.isCover = false;
    }
    // this.updateGallery();
    const type = 'success';
    this.message.create(
      type,
      'Cover photo will change once update the Gallery',
      {
        nzDuration: 3000,
      }
    );
  }

  // delete Image with confirmation

  deleteImage(index: number, isUploaded: boolean): void {
    this.deleteIndex = index;
    this.isUploadedImage = isUploaded;
    this.isdelete = true;
  }

  deleteCancel(): void {
    this.isdelete = false;
    this.deleteIndex = null;
    this.isUploadedImage = false;
  }

  deleteimage(): void {
    if (this.deleteIndex !== null) {
      if (this.isUploadedImage) {
        this.uploadedImages.splice(this.deleteIndex, 1);
        localStorage.setItem(
          'uploadedImages',
          JSON.stringify(this.uploadedImages)
        );
        const type = 'success';
        this.message.create(
          type,
          'Uploaded Image is deleted Successfully',
          {
            nzDuration: 3000,
          }
        );
      } else {
        this.galleryValues?.images.splice(this.deleteIndex, 1);
        const type = 'success';
        this.message.create(
          type,
          'Image is now temporarily deleted, Once Update the Gallery the images are permanently deleted',
          {
            nzDuration: 3000,
          }
        );
      }
    }
    this.isdelete = false;
    this.deleteIndex = null;
    // this.deleteCancel();
  }

  delGallery(event: any): void {
    this.isdeleteGallery = true;
    this.event_id = event.id;
  }
  DeleteGallery() {
    this.service.event_delete(this.event_id).subscribe((data: any) => {
      this.deleteGalleryCancel();
      this.get();
      const type = 'success';
      this.message.create(type, 'Gallery deleted Successfully', {
        nzDuration: 3000,
      });
    });
  }
  deleteGalleryCancel() {
    this.isdeleteGallery = false;
  }

  // get() {
  //   this.service.addEvent_get().subscribe((data: any) => {
  //     this.eventList = data;
  //     this.filteredEventList = data;
  //   });
  // }
  get() {
  this.service.addEvent_get().subscribe((data: any) => {
    const events = data ?? [];
    this.eventList = events;
    this.filteredEventList = events;
  });
}

  ngOnInit(): void {
    // const stored = localStorage.getItem('uploadedImages');
    // this.uploadedImages = stored ? JSON.parse(stored) : [];
    localStorage.removeItem('uploadedImages');
    this.get();
  }
}

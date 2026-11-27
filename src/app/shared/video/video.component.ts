import { Component, ElementRef, Input, ViewChild } from '@angular/core';

@Component({
  selector: 'app-video',
  templateUrl: './video.component.html',
  styleUrl: './video.component.scss',
})
export class VideoComponent {
  @ViewChild('videoRef') videoRef!: ElementRef<HTMLVideoElement>;

ngAfterViewInit() {
  const video: HTMLVideoElement | null = document.querySelector('video');
  if (video) {
    video.muted = true; // ✅ This is critical
    video.play().catch(err => {
      console.warn('Autoplay failed:', err);
    });
  }
}

}

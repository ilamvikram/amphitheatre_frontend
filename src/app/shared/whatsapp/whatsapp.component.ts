import { Component, TemplateRef, ViewChild } from '@angular/core';
import { NzModalService } from 'ng-zorro-antd/modal';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-whatsapp',
  templateUrl: './whatsapp.component.html',
  styleUrl: './whatsapp.component.scss',
})
export class WhatsappComponent {
  phoneNumber = '+919710530132'; // Replace with your WhatsApp number (with country code)

  @ViewChild('whatsAppTemplate', { static: true })
  whatsAppTemplate!: TemplateRef<any>;
  constructor(private modal: NzModalService) {}

  openWhatsApp() {
    const url = `https://wa.me/${this.phoneNumber}`
    window.open(url, '_blank');
  }

}

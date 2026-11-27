import { Component, EventEmitter, Inject, OnInit, Output } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ButtonComponent} from '../../shared/button/button.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirmation',
  standalone: true,  // ✅ Ensure it's standalone
  imports: [CommonModule, ButtonComponent],
  templateUrl: './confirmation.component.html',
  styleUrls: ['./confirmation.component.scss'],
})
export class ConfirmationComponent implements OnInit {
  confirm: any = {
    status: '',
    info: '',
    hint: '',
  };

  finalConfirm: boolean = this.inputData.isFinalConformation
    ? this.inputData.isFinalConformation
    : false;

  buttonOutline = {
    'background-color': 'transparent',
    color: '#009EFF',
    margin: '0 20px 0 0',
    width: '80px',
    border: '1px solid #009EFF',
  };

  constructor(
    @Inject(MAT_DIALOG_DATA) public inputData: any,
    private Ref: MatDialogRef<ConfirmationComponent>
  ) {}

  @Output() event = new EventEmitter<any>();

  ngOnInit(): void {
    if (this.inputData) {
      this.confirm.info = this.inputData.info;
      this.confirm.hint = this.inputData.hint;
      switch (this.inputData['status']) {
        case 'success':
          this.confirm.status = 'assets/SVG/success.svg';
          break;
        case 'info':
          this.confirm.status = 'assets/SVG/warning.svg';
          break;
        case 'warning':
          this.confirm.status = 'assets/SVG/warning.svg';
          break;
        default:
          this.confirm.status = 'assets/SVG/error.svg';
          break;
      }
    }
  }

  close() {
    this.Ref.close();
  }

  onConfirm() {
    this.event.emit();
  }
}

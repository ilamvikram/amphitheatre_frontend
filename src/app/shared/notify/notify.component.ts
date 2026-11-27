import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MAT_SNACK_BAR_DATA, MatSnackBarRef } from '@angular/material/snack-bar';

interface NotifyData {
  status: string;
  info: string;
  hint: string;
  isDuration?: boolean;
}

@Component({
  selector: 'app-notify',
  templateUrl: './notify.component.html',
  styleUrls: ['./notify.component.scss'],
})
export class NotifyComponent implements OnInit {
  notificationData: NotifyData = {
    status: '',
    info: '',
    hint: '',
  };

  constructor(
    public snackBarRef: MatSnackBarRef<NotifyComponent>,
    @Inject(MAT_SNACK_BAR_DATA) public _data: NotifyData
  ) {}

  ngOnInit(): void {
    if (this._data) {
      this.notificationData.info = this._data.info;
      this.notificationData.hint = this._data.hint;
      switch (this._data['status'].toLocaleLowerCase()) {
        case 'success':
          this.notificationData.status = 'assets/img/svg/success.svg';
          break;
        case 'info':
          this.notificationData.status = 'assets/img/svg/warning.svg';
          break;
        case 'warning':
          this.notificationData.status = 'assets/img/svg/warning.svg';
          break;
        default:
          this.notificationData.status = 'assets/img/svg/error.svg';
          break;
      }
    }
  }
}

import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges,
} from '@angular/core';

@Component({
  selector: 'customButton',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './button.component.html',
  styleUrl: './button.component.scss',
})
export class ButtonComponent {
  @Input() label: string = '';
  @Input() disable: any = false;
  @Input() customStyle: any = {
    'background-color': '#009EFF',
    width: '100px',
    color: '#FFFFFF',
    border: '1px solid transparent',
    cursor: 'pointer',
  };
  @Output() onClick: any = new EventEmitter<any>();
  @Input() buttonType: string = 'button';
  constructor() {}
  ngOnInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {}

  onClickButton() {
    this.onClick.emit();
  }
}

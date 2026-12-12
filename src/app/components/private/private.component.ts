import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-private',
  standalone: true,
  imports: [],
  templateUrl: './private.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './private.component.scss'
})
export class PrivateComponent {

}

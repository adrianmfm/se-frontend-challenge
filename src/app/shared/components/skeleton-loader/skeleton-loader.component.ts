import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="skeleton-container" role="status" aria-label="Loading content" aria-busy="true">
      @for (row of rows; track $index) {
        <div class="skeleton-row">
          <div class="skeleton-cell skeleton-avatar"></div>
          <div class="skeleton-content">
            <div class="skeleton-cell skeleton-title"></div>
            <div class="skeleton-cell skeleton-subtitle"></div>
          </div>
          @if (showActions) {
            <div class="skeleton-actions">
              <div class="skeleton-cell skeleton-btn"></div>
              <div class="skeleton-cell skeleton-btn"></div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styleUrls: ['./skeleton-loader.component.scss'],
})
export class SkeletonLoaderComponent {
  @Input() rowCount = 5;
  @Input() showActions = true;

  get rows(): number[] {
    return Array.from({ length: this.rowCount }, (_, i) => i);
  }
}

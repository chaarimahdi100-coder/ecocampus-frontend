import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatutLabelPipe } from '../../pipes/statut-label.pipe';

@Component({
  selector: 'app-status-pill',
  standalone: true,
  imports: [CommonModule, StatutLabelPipe],
  template: `
    <span class="badge-pill" [ngClass]="pillClass">
      <span class="pill-dot"></span>
      {{ status | statutLabel }}
    </span>
  `,
  styles: [`
    .pill-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background-color: currentColor;
      display: inline-block;
    }
  `]
})
export class StatusPillComponent implements OnInit, OnChanges {
  @Input() status: string = '';
  pillClass: string = 'pill-neutral';

  ngOnInit(): void {
    this.pillClass = this.resolvePillClass(this.status);
  }

  /**
   * Recalcule la classe CSS du badge uniquement lorsque la valeur de l'entrée `status` change.
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['status']) {
      this.pillClass = this.resolvePillClass(this.status);
    }
  }

  private resolvePillClass(status: string): string {
    switch (status) {
      case 'VALIDEE':
      case 'RESOLU':
      case 'EN_COURS':
      case 'DEBUTANT':
        return 'pill-success';

      case 'EN_ATTENTE':
      case 'A_VENIR':
      case 'INTERMEDIAIRE':
      case 'GASPILLAGE_ENERGIE':
        return 'pill-warning';

      case 'REFUSEE':
      case 'ANNULEE':
      case 'REJETE':
      case 'FUITE_EAU':
        return 'pill-danger';

      case 'AVANCE':
      case 'EXPERT':
        return 'pill-purple';

      case 'DECHETS':
      case 'EQUIPEMENT_ENDOMMAGE':
        return 'pill-info';

      default:
        return 'pill-neutral';
    }
  }
}

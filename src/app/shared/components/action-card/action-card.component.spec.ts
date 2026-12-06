import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ActionCardComponent } from './action-card.component';
import { ActionEcologique } from '../../models/action.model';

describe('ActionCardComponent', () => {
  let component: ActionCardComponent;
  let fixture: ComponentFixture<ActionCardComponent>;

  const sampleAction: ActionEcologique = {
    id: 42,
    titre: 'Plantation d’arbres',
    description: 'Action collective de reboisement sur le campus universitaire.',
    points: 40,
    dateDebut: '2026-12-01',
    dateFin: '2026-12-28',
    statut: 'EN_COURS',
    capaciteMax: 25
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActionCardComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ActionCardComponent);
    component = fixture.componentInstance;
  });

  it('should compute state on ngOnChanges when @Input action is set', () => {
    fixture.componentRef.setInput('action', sampleAction);
    fixture.componentRef.setInput('isRegistered', false);
    fixture.detectChanges();

    expect(component.canJoin).toBe(true);
    expect(component.isHighImpact).toBe(true);
  });

  it('should disable joining when isRegistered input changes to true', () => {
    fixture.componentRef.setInput('action', sampleAction);
    fixture.componentRef.setInput('isRegistered', true);
    fixture.detectChanges();

    expect(component.canJoin).toBe(false);
  });

  it('should emit viewDetails and participate events via @Output EventEmitter', () => {
    fixture.componentRef.setInput('action', sampleAction);
    fixture.detectChanges();

    const detailsSpy = vi.spyOn(component.viewDetails, 'emit');
    const participateSpy = vi.spyOn(component.participate, 'emit');

    const buttons: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('button');
    buttons[0].click();
    buttons[1].click();

    expect(detailsSpy).toHaveBeenCalledWith(42);
    expect(participateSpy).toHaveBeenCalledWith(sampleAction);
  });
});

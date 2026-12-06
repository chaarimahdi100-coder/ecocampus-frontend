import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StatusPillComponent } from './status-pill.component';

describe('StatusPillComponent', () => {
  let component: StatusPillComponent;
  let fixture: ComponentFixture<StatusPillComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatusPillComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(StatusPillComponent);
    component = fixture.componentInstance;
  });

  it('should render correct label and pill class for VALIDEE', () => {
    fixture.componentRef.setInput('status', 'VALIDEE');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Validée');
    expect(component.pillClass).toBe('pill-success');
  });

  it('should render correct label and pill class for EN_ATTENTE', () => {
    fixture.componentRef.setInput('status', 'EN_ATTENTE');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('En attente');
    expect(component.pillClass).toBe('pill-warning');
  });

  it('should render correct label for problem types', () => {
    fixture.componentRef.setInput('status', 'FUITE_EAU');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Fuite d’eau');
    expect(component.pillClass).toBe('pill-danger');
  });
});

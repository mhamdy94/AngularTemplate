import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardComponent } from './card.component';

describe('CardComponent', () => {
  let fixture: ComponentFixture<CardComponent>;
  let component: CardComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('builds host classes based on inputs', () => {
    fixture.componentRef.setInput('variant', 'outlined');
    fixture.componentRef.setInput('padding', 'lg');
    fixture.componentRef.setInput('clickable', true);
    fixture.componentRef.setInput('disabled', false);
    fixture.detectChanges();

    const classes: string[] = component.hostClasses();

    expect(classes).toContain('app-card--outlined');
    expect(classes).toContain('app-card--padding-lg');
    expect(classes).toContain('app-card--clickable');
  });
});


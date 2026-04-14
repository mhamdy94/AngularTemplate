import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaginationComponent } from './pagination.component';
import { PageInfo } from '../../models/pagination.model';

describe('PaginationComponent', () => {
  let fixture: ComponentFixture<PaginationComponent>;
  let component: PaginationComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PaginationComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('pageInfo', {
      pageNumber: 1,
      pageSize: 10,
      totalCount: 30,
      totalPages: 3,
    } as PageInfo);
    fixture.detectChanges();
  });

  it('builds visible items from total pages', () => {
    expect(component.visibleItems()).toEqual([1, 2, 3]);
  });

  it('emits page changes', () => {
    const spy: ReturnType<typeof jest.fn> = jest.fn();
    component.pageChange.subscribe(spy);

    component.goToPage(2);

    expect(spy).toHaveBeenCalledWith({ pageNumber: 2, pageSize: 10 });
  });
});


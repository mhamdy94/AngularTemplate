import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { DataTableComponent } from './data-table.component';
import { PageInfo } from '../../models/pagination.model';

describe('DataTableComponent', () => {
  let fixture: ComponentFixture<DataTableComponent>;
  let component: DataTableComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataTableComponent, TranslateModule.forRoot()],
    }).compileComponents();

    const translate: TranslateService = TestBed.inject(TranslateService);
    translate.setFallbackLang('en');
    translate.use('en');

    fixture = TestBed.createComponent(DataTableComponent);
    fixture.componentRef.setInput('source', []);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('computes a pagination summary when page info is provided', () => {
    component.pageInfo = {
      pageNumber: 1,
      pageSize: 10,
      totalCount: 25,
      totalPages: 3,
    } as PageInfo;

    expect(component.paginationSummaryText).toContain('of 25');
  });

  it('auto-generates columns from source objects', () => {
    fixture.componentRef.setInput('source', [{ id: '1', name: 'Alpha' }]);
    fixture.detectChanges();

    expect(component.columns).toContain('id');
    expect(component.columns).toContain('name');
  });
});


import { FormSelectStyleConfig } from '../../shared/models/form-select.model';

export const tailwindSelectStyle: FormSelectStyleConfig = {
  containerClass: 'flex flex-col gap-1',
  labelClass: 'text-sm font-medium text-slate-700',
  selectWrapperClass: 'relative',
  selectClass:
    'flex w-full items-center justify-between gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm ' +
    'text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ' +
    'disabled:bg-slate-100 disabled:text-slate-400',
  optionClass: 'flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50',
  optionGroupLabelClass: 'font-semibold text-slate-600',
  optionSelectedClass: 'bg-blue-50 text-blue-700',
  dropdownPanelClass:
    'absolute z-10 mt-1 w-full rounded-md border border-slate-200 bg-white shadow-lg ' +
    'max-h-60 overflow-auto',
  placeholderClass: 'text-slate-400',
  clearButtonClass:
    'text-xs font-medium text-slate-500 hover:text-slate-700 focus:outline-none focus:ring-2 ' +
    'focus:ring-blue-500 disabled:text-slate-300',
  errorClass: 'mt-1 text-xs text-red-600',
  helperTextClass: 'mt-1 text-xs text-slate-500',
};

export const bootstrapSelectStyle: FormSelectStyleConfig = {
  containerClass: 'mb-3',
  labelClass: 'form-label',
  selectWrapperClass: '',
  selectClass: 'btn btn-outline-secondary w-100 d-flex justify-content-between align-items-center text-start',
  optionClass: 'dropdown-item d-flex justify-content-between align-items-center gap-2',
  optionGroupLabelClass: 'dropdown-header text-muted text-uppercase small',
  optionSelectedClass: 'active',
  dropdownPanelClass: 'dropdown-menu show w-100 shadow-sm border',
  placeholderClass: 'text-muted',
  clearButtonClass: 'btn btn-link p-0 text-decoration-none',
  errorClass: 'form-text text-danger',
  helperTextClass: 'form-text',
};

export type ColumnDisplay =
  | 'row-number'
  | 'checkbox'
  | 'radio'
  | 'forced-checkbox'
  | 'forced-radio'
  | 'slide-toggle'
  | 'value'
  | 'nested-value'
  | 'const'
  | 'percent'
  | 'formatted-num'
  | 'credit-card'
  | 'tag'
  | 'tag-array'
  | 'date'
  | 'currency'
  | 'stat'
  | 'check'
  | 'html'
  | 'uppercase'
  | 'lowercase'
  | 'pretty-json'
  | 'sum'
  | 'count'
  | 'integrity'
  | 'actions'
  | 'menu-actions'
  | 'status-pill';

export const ColumnDisplay: { readonly RowNumber: ColumnDisplay; readonly Checkbox: ColumnDisplay; readonly Radio: ColumnDisplay; readonly ForcedCheckbox: ColumnDisplay; readonly ForcedRadio: ColumnDisplay; readonly SlideToggle: ColumnDisplay; readonly Value: ColumnDisplay; readonly NestedValue: ColumnDisplay; readonly Const: ColumnDisplay; readonly Percent: ColumnDisplay; readonly FormattedNum: ColumnDisplay; readonly CreditCard: ColumnDisplay; readonly Tag: ColumnDisplay; readonly TagArray: ColumnDisplay; readonly Date: ColumnDisplay; readonly Currency: ColumnDisplay; readonly Stat: ColumnDisplay; readonly Check: ColumnDisplay; readonly Html: ColumnDisplay; readonly Uppercase: ColumnDisplay; readonly Lowercase: ColumnDisplay; readonly PrettyJson: ColumnDisplay; readonly Sum: ColumnDisplay; readonly Count: ColumnDisplay; readonly Integrity: ColumnDisplay; readonly Actions: ColumnDisplay; readonly MenuActions: ColumnDisplay; readonly StatusPill: ColumnDisplay; } = {
  RowNumber: 'row-number' as ColumnDisplay,
  Checkbox: 'checkbox' as ColumnDisplay,
  Radio: 'radio' as ColumnDisplay,
  ForcedCheckbox: 'forced-checkbox' as ColumnDisplay,
  ForcedRadio: 'forced-radio' as ColumnDisplay,
  SlideToggle: 'slide-toggle' as ColumnDisplay,

  Value: 'value' as ColumnDisplay,
  NestedValue: 'nested-value' as ColumnDisplay,
  Const: 'const' as ColumnDisplay,

  Percent: 'percent' as ColumnDisplay,
  FormattedNum: 'formatted-num' as ColumnDisplay,
  CreditCard: 'credit-card' as ColumnDisplay,

  Tag: 'tag' as ColumnDisplay,
  TagArray: 'tag-array' as ColumnDisplay,

  Date: 'date' as ColumnDisplay,
  Currency: 'currency' as ColumnDisplay,
  Stat: 'stat' as ColumnDisplay,

  Check: 'check' as ColumnDisplay,
  Html: 'html' as ColumnDisplay,

  Uppercase: 'uppercase' as ColumnDisplay,
  Lowercase: 'lowercase' as ColumnDisplay,

  PrettyJson: 'pretty-json' as ColumnDisplay,
  Sum: 'sum' as ColumnDisplay,
  Count: 'count' as ColumnDisplay,

  Integrity: 'integrity' as ColumnDisplay,

  Actions: 'actions' as ColumnDisplay,
  MenuActions: 'menu-actions' as ColumnDisplay,

  StatusPill: 'status-pill' as ColumnDisplay,
} as const;

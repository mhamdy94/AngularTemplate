import { InjectionToken, TemplateRef } from "@angular/core";

export type TooltipData = string | TemplateRef<void>;
export const TOOLTIP_DATA: InjectionToken<TooltipData> = new InjectionToken<TooltipData>('Data to display in tooltip');
export interface LayoutResolution {
    layoutName: string;
    templateFileName: string;
}
export declare function resolveLayoutForTemplate(templateId?: string): LayoutResolution;

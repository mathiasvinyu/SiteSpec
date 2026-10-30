export interface AcfJsonFieldGroup {
  key: string;                     // "group_sitespec_service"
  title: string;                   // "Service Fields"
  fields: AcfJsonField[];
  location: Array<Array<{
    param: string;
    operator: string;
    value: string;
  }>>;
  menu_order: number;
  position: string;
  style: string;
  label_placement: string;
  instruction_placement: string;
  hide_on_screen: string[];
  active: boolean;
  description: string;
  show_in_rest: boolean;
}

export interface AcfJsonField {
  key: string;                     // "field_service_title"
  label: string;
  name: string;
  type: string;
  instructions: string;
  required: number;                // 0 or 1
  conditional_logic: number;
  wrapper: {
    width: string;
    class: string;
    id: string;
  };
  default_value?: unknown;
  placeholder?: string;
  sub_fields?: AcfJsonField[];     // for repeater/group
  min?: number | string;
  max?: number | string;
  maxlength?: number | string;
  min_rows?: number;               // for repeater
  max_rows?: number;               // for repeater
  layout?: string;
  button_label?: string;
  post_type?: string[];            // for relationship/post_object
  multiple?: number;
  allow_null?: number;
  ui?: number;
  choices?: Record<string, string>;// for select
  return_format?: string;
  library?: string;
  mime_types?: string;
  display_format?: string;
  first_day?: number;
  rows?: number;
  tabs?: string;
  toolbar?: string;
  media_upload?: number;
  step?: number;
  [key: string]: unknown;
}

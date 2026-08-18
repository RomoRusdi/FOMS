// Draft shapes + factory helpers for the report editor. Kept in a plain module
// (no "use client") so server components can call emptySection()/emptyItem().

export interface ItemDraft {
  description: string;
  qty: string; // free text (e.g. "2")
  unit: string;
  unit_price: string; // digit buffer
  amount: string; // digit buffer
}

export interface SectionDraft {
  title: string;
  subtotal_label: string;
  items: ItemDraft[];
}

export interface EditorInitial {
  companyName: string;
  period: string;
  notes: string;
  sections: SectionDraft[];
}

export const emptyItem = (): ItemDraft => ({
  description: "",
  qty: "",
  unit: "",
  unit_price: "",
  amount: "",
});

export const emptySection = (): SectionDraft => ({
  title: "",
  subtotal_label: "",
  items: [emptyItem()],
});

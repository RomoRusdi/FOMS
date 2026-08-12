import { notFound } from "next/navigation";
import {
  RdFormEditor,
  type EditorInitial,
  type LineDraft,
} from "@/components/rd/rd-form-editor";
import { getRdFormById } from "@/lib/data/rd-forms";
import { toLocalDateTimeInput } from "@/lib/format";

export const metadata = { title: "Ubah Form R/D · FOMS" };

export default async function EditRdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const form = await getRdFormById(id);
  if (!form) notFound();

  const lines: LineDraft[] = (form.lines ?? []).map((l) => ({
    section: l.section,
    sort_order: l.sort_order,
    estimated_commence: l.estimated_commence
      ? toLocalDateTimeInput(l.estimated_commence)
      : "",
    actual_commence: l.actual_commence
      ? toLocalDateTimeInput(l.actual_commence)
      : "",
    cargo_owner: l.cargo_owner,
    party_in_charge: l.party_in_charge,
    contact_person: l.contact_person,
    contact_phone: l.contact_phone,
    contact_email: l.contact_email,
    qty: l.qty,
    qty_unit: l.qty_unit,
    driver_cbu: l.driver_cbu,
    operator_hh: l.operator_hh,
    yard_men: l.yard_men,
    mechanical_equipment: l.mechanical_equipment,
    std_hours: l.std_hours,
    realisation_hours: l.realisation_hours,
  }));

  const initial: EditorInitial = {
    formType: form.form_type,
    receivingInfoFrom: form.receiving_info_from,
    receivingInfoAt: form.receiving_info_at
      ? toLocalDateTimeInput(form.receiving_info_at)
      : "",
    deliveryInfoFrom: form.delivery_info_from,
    deliveryInfoAt: form.delivery_info_at
      ? toLocalDateTimeInput(form.delivery_info_at)
      : "",
    notes: form.notes,
    lines,
  };

  return (
    <RdFormEditor
      mode="edit"
      formId={id}
      initialNumber={form.form_number}
      initial={initial}
    />
  );
}

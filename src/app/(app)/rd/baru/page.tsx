import { RdFormEditor, type EditorInitial } from "@/components/rd/rd-form-editor";
import { getNextRdNumber } from "@/lib/data/rd-forms";

export const metadata = { title: "Buat Form R/D · FOMS" };

export default async function BuatRdPage() {
  const initialNumber = await getNextRdNumber(new Date());

  const initial: EditorInitial = {
    formType: "Receiving",
    receivingInfoFrom: "",
    receivingInfoAt: "",
    deliveryInfoFrom: "",
    deliveryInfoAt: "",
    notes: "",
    lines: [],
  };

  return (
    <RdFormEditor mode="create" initialNumber={initialNumber} initial={initial} />
  );
}

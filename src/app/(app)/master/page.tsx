import { Masthead } from "@/components/layout/masthead";
import { getCompanies, getVessels } from "@/lib/data/master";
import {
  createCompany,
  createVessel,
  deleteCompany,
  deleteVessel,
} from "./actions";
import { MasterManager } from "./master-manager";

export const metadata = { title: "Master Data · FOMS" };

export default async function MasterPage() {
  const [companies, vessels] = await Promise.all([
    getCompanies(),
    getVessels(),
  ]);

  return (
    <div className="flex flex-col">
      <Masthead eyebrow="PT KECAP · MASTER DATA" title="Master Data" />

      <div className="flex flex-col md:flex-row">
        <section className="border-b border-rule px-5 py-6 md:flex-1 md:border-b-0 md:border-r md:px-8">
          <MasterManager
            title={`Perusahaan (PT) · ${companies.length}`}
            addLabel="Tambah PT"
            emptyText="Belum ada perusahaan."
            items={companies.map((c) => ({
              id: c.id,
              primary: c.company_name,
              secondary: [c.pic, c.phone].filter(Boolean).join(" · "),
            }))}
            fields={[
              { key: "company_name", label: "NAMA PT", placeholder: "PT Samudra Biru" },
              { key: "address", label: "ALAMAT", placeholder: "Jl. …" },
              { key: "pic", label: "PIC", placeholder: "Nama kontak" },
              { key: "phone", label: "NO HP", placeholder: "0812-…" },
            ]}
            onCreate={createCompany}
            onDelete={deleteCompany}
          />
        </section>

        <section className="px-5 py-6 md:flex-1 md:px-8">
          <MasterManager
            title={`Kapal · ${vessels.length}`}
            addLabel="Tambah Kapal"
            emptyText="Belum ada kapal."
            items={vessels.map((v) => ({
              id: v.id,
              primary: v.vessel_name,
              secondary: [v.code, v.owner].filter(Boolean).join(" · "),
            }))}
            fields={[
              { key: "vessel_name", label: "NAMA KAPAL", placeholder: "MV Sinar Jaya" },
              { key: "code", label: "KODE", placeholder: "SJ-01" },
              { key: "owner", label: "PEMILIK", placeholder: "PT …" },
            ]}
            onCreate={createVessel}
            onDelete={deleteVessel}
          />
        </section>
      </div>
    </div>
  );
}

"use client";

export function PrintInvoiceButton() {
  return (
    <button
      type="button"
      className="print:hidden rounded-lg border border-slate-300 px-4 py-2.5 font-semibold hover:bg-slate-50"
      onClick={() => window.print()}
    >
      Cetak / simpan invoice
    </button>
  );
}

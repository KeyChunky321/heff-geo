// Eigene PDF-Erzeugung (ohne Browser-Druckdialog) aus Titel, Grafik, Tabellen und Textzeilen.
import { PdfDocument, PdfFlow, mm } from "./pdf-writer.js";
import { serializeSvg, markupToCanvas } from "./svg-raster.js";

export async function savePdf(name, { title, lines = [], svg, table, after = [] }) {
    const doc = new PdfDocument({ title });
    const flow = new PdfFlow(doc);
    flow.heading(1, title);
    lines.forEach(line => flow.paragraph(line));
    if (svg) {
        const { markup, width, height } = serializeSvg(svg, { width: 1600 });
        const canvas = await markupToCanvas(markup, width, height);
        flow.image(await doc.addCanvas(canvas), canvas.width, canvas.height, { maxHeight: mm(150), extraAfter: 8 });
    }
    if (table) {
        const [headers, ...rows] = [...table.rows].map(row => [...row.cells].map(cell => cell.textContent));
        const first = flow.width * (headers.length > 5 ? 0.25 : 0.4);
        const widths = headers.map((_, i) => i ? (flow.width - first) / (headers.length - 1) : first);
        flow.table(headers, rows, { widths, size: headers.length > 6 ? 7 : 9 });
    }
    after.forEach(line => flow.paragraph(line));
    flow.finish();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(await doc.save());
    link.download = name.replace(/[^\p{L}\p{N}_-]+/gu, "-") + ".pdf";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

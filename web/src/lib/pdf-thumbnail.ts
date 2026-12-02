"use client";

// Renders page 1 of a PDF to a PNG, entirely client-side, so an admin can
// upload it as the document's cover image at submit time. The worker script
// is a static copy of pdfjs-dist's own build (public/pdf.worker.min.mjs) —
// served as a plain static file rather than resolved through the bundler, so
// it works the same under webpack or Turbopack. Re-copy it from
// node_modules/pdfjs-dist/build/pdf.worker.min.mjs whenever pdfjs-dist is
// upgraded (versions must match or the worker refuses to load).
const TARGET_WIDTH_PX = 900;

export async function generatePdfThumbnail(file: File): Promise<Blob | null> {
  try {
    const pdfjsLib = await import("pdfjs-dist");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const page = await pdf.getPage(1);

    const baseViewport = page.getViewport({ scale: 1 });
    const scale = TARGET_WIDTH_PX / baseViewport.width;
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const context = canvas.getContext("2d");
    if (!context) return null;

    await page.render({ canvasContext: context, viewport, canvas }).promise;
    await loadingTask.destroy();

    return await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    });
  } catch {
    return null;
  }
}

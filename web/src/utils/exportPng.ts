import * as htmlToImage from "html-to-image";

/**
 * Converts a loaded <img> element (or URL) into an inline base64 PNG data URL
 * so Safari / iOS WebKit reliably paints every raster graphic inside html-to-image's
 * SVG <foreignObject> without dropping external assets.
 */
async function toInlineDataUrl(img: HTMLImageElement): Promise<string | null> {
  const src = img.currentSrc || img.src;
  if (!src || src.startsWith("data:")) return null;

  // Ensure image is fully decoded first
  if (!img.complete || img.naturalWidth === 0) {
    await new Promise<void>((resolve) => {
      const timeout = setTimeout(resolve, 2000);
      img.addEventListener(
        "load",
        () => {
          clearTimeout(timeout);
          resolve();
        },
        { once: true }
      );
      img.addEventListener(
        "error",
        () => {
          clearTimeout(timeout);
          resolve();
        },
        { once: true }
      );
    });
  }

  // Primary path: fetch raw bytes directly (preserves exact PNG alpha + avoids canvas taint)
  try {
    const res = await fetch(src, { cache: "force-cache" });
    if (res.ok) {
      const blob = await res.blob();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("FileReader failed"));
        reader.readAsDataURL(blob);
      });
      if (dataUrl.startsWith("data:")) return dataUrl;
    }
  } catch {
    // Fall through to canvas draw fallback
  }

  // Fallback path: draw decoded image onto an offscreen canvas
  try {
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        return canvas.toDataURL("image/png");
      }
    }
  } catch {
    // Ignore CORS-tainted canvas errors
  }

  return null;
}

export interface ExportPngOptions {
  pixelRatio?: number;
  backgroundColor?: string;
  width?: number;
  height?: number;
}

/**
 * Safari/WebKit-safe DOM-to-PNG blob exporter.
 * 1. Pre-inlines all <img> elements inside `node` as base64 data URLs.
 * 2. Skips SVG filter overlays marked `data-no-export="true"` (avoids `/#n` 404s).
 * 3. Runs a warm-up pass so iOS Safari decodes every embedded image & webfont before final capture.
 */
export async function exportNodeToPngBlob(
  node: HTMLElement,
  options: ExportPngOptions = {}
): Promise<Blob | null> {
  const imgs = Array.from(node.querySelectorAll("img"));
  const originals: Array<{ img: HTMLImageElement; src: string; srcset: string }> = [];

  try {
    // Inline all <img> assets in parallel
    await Promise.all(
      imgs.map(async (img) => {
        const origSrc = img.getAttribute("src") || "";
        const origSrcset = img.getAttribute("srcset") || "";
        const dataUrl = await toInlineDataUrl(img);
        if (dataUrl) {
          originals.push({ img, src: origSrc, srcset: origSrcset });
          img.removeAttribute("srcset");
          img.setAttribute("src", dataUrl);
        }
      })
    );

    // Wait 2 animation frames for DOM + image decode commit
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    const captureOpts = {
      pixelRatio: options.pixelRatio ?? 2,
      backgroundColor: options.backgroundColor ?? "#06060a",
      width: options.width,
      height: options.height,
      cacheBust: false,
      skipAutoScale: true,
      filter: (el: HTMLElement) => {
        if (el && el.dataset && el.dataset.noExport === "true") {
          return false;
        }
        return true;
      },
    };

    // Warm-up pass (essential for iOS Safari <foreignObject> image & font painting)
    await htmlToImage.toPng(node, captureOpts).catch(() => {});
    await new Promise((r) => setTimeout(r, 80));

    // Final crisp PNG blob capture
    return await htmlToImage.toBlob(node, captureOpts);
  } finally {
    // Restore original img attributes
    for (const { img, src, srcset } of originals) {
      if (src) img.setAttribute("src", src);
      if (srcset) img.setAttribute("srcset", srcset);
    }
  }
}

# File & Image Converter

Free, private, no-limit file and image tools that run **entirely in your browser** — nothing is uploaded, and there is no artificial size or page limit (only your device's memory).

**Live demo:** https://heijahid.github.io/file-image-converter/

## How it works

1. Choose **Image** or **File** (you can go back and change any time).
2. Pick a tool card.
3. Drop your file(s), choose options, download the result.

Dark/light mode and Bangla/English interface included.

## Image tools

- **Resize** by percent or pixels
- **Compress to a target size** — e.g. "under 200 KB" or "under 2 MB" (quality search, then gentle downscaling if needed)
- **Crop** by percent from each side
- **Rotate / flip**
- **Filters** — black & white, sepia, invert, brightness, contrast, saturation, blur
- **Watermark** text with position and opacity
- **Convert format** JPG ↔ PNG ↔ WebP
- **Batch** many images at once → ZIP
- **Image → Text (OCR)** for English and Bangla (Tesseract.js; language data downloads once, reading happens locally)

## File tools

- **CSV ↔ JSON**
- **Markdown → HTML**, HTML → plain text, text → HTML page, HTML → basic Markdown
- **JSON formatter** (pretty / minify)
- **Text → PDF** (TXT/MD/code; note: the simple built-in PDF font is Latin-only, so Bangla letters become `?`)
- **Images → PDF** (one image per page)
- **PDF → Images** (every page as PNG in a ZIP)
- **PDF → Text** (text layer; scanned PDFs need OCR instead)
- **Make ZIP** / **Open ZIP**
- **Code/text convert** — change extension (`.txt` → `.py`, `.html`, …) and line endings (LF/CRLF)

## Honest limits

- **Word/Excel → PDF and PDF → Word are not included** — they do not work reliably in a browser, and fake converters produce broken files.
- **Background removal is not included** — free in-browser models cut poorly.
- Very large files are bounded by device memory, not by any imposed limit.

## Tech

Vanilla HTML/CSS/JS. [pdf-lib](https://pdf-lib.js.org/) for PDF creation, [PDF.js](https://mozilla.github.io/pdf.js/) for reading PDFs, [JSZip](https://stuk.github.io/jszip/) for ZIP, [Tesseract.js](https://tesseract.projectnaptha.com/) for OCR — all via CDN. Pure conversion logic lives in `js/core.js` and is covered by Node tests:

```bash
node tests/test_core.js
```

## License

MIT

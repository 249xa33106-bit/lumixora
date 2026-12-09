"""
Lumixora Resource Academy — Secure Google Drive v3 & Document Extraction Engine
Supports:
  - Google Drive API v3 & Google Docs export retrieval (public, resourcekey, OAuth private)
  - Strict SSRF-protected URL parsing & size/MIME limits
  - SHA-256 checksum deduplication
  - PyMuPDF (fitz) + pdfplumber structured extraction:
      * Per-page accounting (no silent page drops)
      * Heading & reading-order preservation
      * Table extraction -> GFM Markdown
      * Embedded original image extraction + nearest caption detection
      * Scanned / handwritten page visual fallback & uncertainty flagging
  - Native DOCX extraction (headings, lists, tables, embedded media)
"""

import base64
import hashlib
import io
import os
import re
import zipfile
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import parse_qs, urlparse
import xml.etree.ElementTree as ET

import httpx
import pymupdf  # PyMuPDF

try:
    import pdfplumber
except Exception:
    pdfplumber = None

ALLOWED_DRIVE_HOSTS = {
    "drive.google.com",
    "docs.google.com",
    "drive.usercontent.google.com",
}

MAX_IMPORT_BYTES = 25 * 1024 * 1024  # 25 MB


def parse_google_drive_url(raw_url: str) -> Dict[str, Any]:
    """Validate URL strictly against Google Drive / Docs domains to prevent SSRF."""
    if not raw_url or not isinstance(raw_url, str):
        return {"error": "INVALID_URL", "message": "Please enter a valid Google Drive or Google Docs URL."}

    try:
        parsed = urlparse(raw_url.strip())
    except Exception:
        return {"error": "INVALID_URL", "message": "Malformed URL."}

    if parsed.scheme != "https":
        return {"error": "INVALID_URL", "message": "Only HTTPS Google Drive URLs are allowed."}

    host = (parsed.hostname or "").lower()
    if host not in ALLOWED_DRIVE_HOSTS:
        return {
            "error": "INVALID_URL",
            "message": f"Domain '{host}' is not permitted. Only Google Drive or Google Docs URLs are allowed.",
        }

    qs = parse_qs(parsed.query)
    resource_key = (qs.get("resourcekey") or [""])[0]
    if resource_key and not re.fullmatch(r"[A-Za-z0-9_-]{6,80}", resource_key):
        return {"error": "INVALID_URL", "message": "Invalid resourcekey format."}

    file_id = (qs.get("id") or [""])[0]
    if not file_id:
        m = re.search(r"/(?:file|document|spreadsheets|presentation)/d/([A-Za-z0-9_-]{10,120})", parsed.path)
        if m:
            file_id = m.group(1)

    if not file_id or not re.fullmatch(r"[A-Za-z0-9_-]{10,120}", file_id):
        return {
            "error": "INVALID_URL",
            "message": "Could not extract a valid Google Drive file ID from URL.",
        }

    is_google_doc = host == "docs.google.com" and "/document/" in parsed.path
    return {
        "file_id": file_id,
        "resource_key": resource_key,
        "is_google_doc": is_google_doc,
    }


async def fetch_drive_document(
    drive_url: str,
    oauth_token: Optional[str] = None,
    drive_api_key: Optional[str] = None,
) -> Dict[str, Any]:
    """Retrieve metadata and binary bytes from Google Drive v3 API securely."""
    parsed = parse_google_drive_url(drive_url)
    if "error" in parsed:
        return {"ok": False, "errorCode": parsed["error"], "message": parsed["message"]}

    file_id = parsed["file_id"]
    resource_key = parsed["resource_key"]
    is_google_doc = parsed["is_google_doc"]

    api_key = drive_api_key or os.getenv("GOOGLE_DRIVE_API_KEY") or os.getenv("VITE_GOOGLE_DRIVE_API_KEY") or ""
    headers: Dict[str, str] = {"User-Agent": "Lumixora-ResourceAcademy/2.0"}
    if oauth_token:
        headers["Authorization"] = f"Bearer {oauth_token.strip()}"
    if resource_key:
        headers["X-Goog-Drive-Resource-Keys"] = f"{file_id}/{resource_key}"

    metadata: Dict[str, Any] = {
        "id": file_id,
        "name": f"Google_Doc_{file_id[:8]}.pdf" if is_google_doc else f"Drive_Document_{file_id[:8]}.pdf",
        "mimeType": "application/vnd.google-apps.document" if is_google_doc else "application/pdf",
        "size": 0,
        "modifiedTime": None,
        "md5Checksum": None,
        "webViewLink": drive_url,
    }

    async with httpx.AsyncClient(timeout=45.0, follow_redirects=True) as client:
        if api_key or oauth_token:
            meta_params: Dict[str, str] = {
                "fields": "id,name,mimeType,size,modifiedTime,md5Checksum,webViewLink",
                "supportsAllDrives": "true",
            }
            if not oauth_token and api_key:
                meta_params["key"] = api_key

            meta_res = await client.get(
                f"https://www.googleapis.com/drive/v3/files/{file_id}",
                params=meta_params,
                headers=headers,
            )
            if meta_res.status_code == 401:
                return {
                    "ok": False,
                    "errorCode": "TOKEN_EXPIRED",
                    "message": "Google OAuth token expired or invalid. Re-authenticate and try again.",
                }
            if meta_res.status_code == 403:
                return {
                    "ok": False,
                    "errorCode": "RESTRICTED_ACCESS",
                    "message": "Google Drive denied access. Enable 'Anyone with the link (Viewer)' or supply a valid OAuth token.",
                }
            if meta_res.status_code == 404:
                return {
                    "ok": False,
                    "errorCode": "NOT_FOUND",
                    "message": "Drive file not found. Verify the link or file ID.",
                }
            if meta_res.status_code == 200:
                mj = meta_res.json()
                metadata.update({
                    "id": mj.get("id", file_id),
                    "name": mj.get("name", metadata["name"]),
                    "mimeType": mj.get("mimeType", metadata["mimeType"]),
                    "size": int(mj.get("size") or 0),
                    "modifiedTime": mj.get("modifiedTime"),
                    "md5Checksum": mj.get("md5Checksum"),
                    "webViewLink": mj.get("webViewLink", drive_url),
                })

        if metadata["size"] > MAX_IMPORT_BYTES:
            return {
                "ok": False,
                "errorCode": "TOO_LARGE",
                "message": f"Document exceeds 25 MB limit ({metadata['size'] / (1024*1024):.1f} MB).",
                "metadata": metadata,
            }

        # Download binary stream
        if api_key or oauth_token:
            dl_params: Dict[str, str] = {"supportsAllDrives": "true"}
            if not oauth_token and api_key:
                dl_params["key"] = api_key
            if metadata["mimeType"] == "application/vnd.google-apps.document":
                dl_params["mimeType"] = "application/pdf"
                dl_url = f"https://www.googleapis.com/drive/v3/files/{file_id}/export"
            else:
                dl_params["alt"] = "media"
                dl_url = f"https://www.googleapis.com/drive/v3/files/{file_id}"
            file_res = await client.get(dl_url, params=dl_params, headers=headers)
        else:
            if is_google_doc:
                dl_url = f"https://docs.google.com/document/d/{file_id}/export?format=pdf"
            else:
                dl_url = f"https://drive.google.com/uc?export=download&id={file_id}"
                if resource_key:
                    dl_url += f"&resourcekey={resource_key}"
            file_res = await client.get(dl_url, headers=headers)

        if file_res.status_code in (401, 403):
            return {
                "ok": False,
                "errorCode": "RESTRICTED_ACCESS",
                "message": "Drive link is restricted. Share as 'Anyone with the link' or provide an OAuth token.",
                "metadata": metadata,
            }
        if file_res.status_code == 404:
            return {
                "ok": False,
                "errorCode": "NOT_FOUND",
                "message": "Google Drive file was not found.",
                "metadata": metadata,
            }
        if file_res.status_code != 200:
            return {
                "ok": False,
                "errorCode": "FETCH_FAILED",
                "message": f"Google Drive returned HTTP {file_res.status_code}.",
                "metadata": metadata,
            }

        raw_bytes = file_res.content
        if len(raw_bytes) > MAX_IMPORT_BYTES:
            return {
                "ok": False,
                "errorCode": "TOO_LARGE",
                "message": "Downloaded file exceeds 25 MB limit.",
                "metadata": metadata,
            }

        ctype = (file_res.headers.get("content-type") or "").lower()
        if "text/html" in ctype:
            snippet = raw_bytes[:2000].decode("utf-8", errors="ignore").lower()
            if "accounts.google.com" in snippet or "request access" in snippet or "sign in" in snippet:
                return {
                    "ok": False,
                    "errorCode": "RESTRICTED_ACCESS",
                    "message": "Drive returned a sign-in gate because the file is private.",
                    "metadata": metadata,
                }

        cd = file_res.headers.get("content-disposition") or ""
        m_fn = re.search(r"filename\*?=(?:UTF-8'')?[\"']?([^\"';]+)[\"']?", cd, re.IGNORECASE)
        if m_fn:
            metadata["name"] = m_fn.group(1).strip()

        metadata["mimeType"] = ctype.split(";")[0].strip() or metadata["mimeType"]
        metadata["size"] = len(raw_bytes)
        metadata["sha256"] = hashlib.sha256(raw_bytes).hexdigest()

        return {"ok": True, "metadata": metadata, "raw_bytes": raw_bytes}


def _table_rows_to_markdown(rows: List[List[Any]]) -> str:
    if not rows:
        return ""
    cleaned_rows: List[List[str]] = []
    for row in rows:
        cleaned_rows.append([
            re.sub(r"\s+", " ", str(cell or "")).strip().replace("|", "\\|")
            for cell in row
        ])
    col_count = max((len(r) for r in cleaned_rows), default=0)
    if col_count == 0:
        return ""
    norm = [r + [""] * (col_count - len(r)) for r in cleaned_rows]
    header = "| " + " | ".join(norm[0]) + " |"
    sep = "| " + " | ".join(["---"] * col_count) + " |"
    body = ["| " + " | ".join(r) + " |" for r in norm[1:]]
    return "\n".join([header, sep] + body)


def _normalize_academic_line(line: str) -> str:
    """Clean extraction artifacts without altering academic meaning or numeric values."""
    s = line.rstrip()
    # Clean ligatures while keeping exact symbols
    s = s.replace("\ufb01", "fi").replace("\ufb02", "fl").replace("\u00a0", " ")
    return s


def extract_pdf_document(raw_bytes: bytes, filename: str = "document.pdf") -> Dict[str, Any]:
    """
    Page-by-page PyMuPDF + pdfplumber extraction preserving reading order, headings,
    tables, embedded original figures, captions, and uncertainty flags.
    """
    doc = pymupdf.open(stream=raw_bytes, filetype="pdf")
    plumber_doc = None
    if pdfplumber is not None:
        try:
            plumber_doc = pdfplumber.open(io.BytesIO(raw_bytes))
        except Exception:
            plumber_doc = None

    pages_data: List[Dict[str, Any]] = []
    extracted_images: List[Dict[str, Any]] = []
    warnings: List[Dict[str, Any]] = []
    markdown_sections: List[str] = []
    all_headings: List[str] = []

    seen_xrefs = set()

    try:
        for page_idx in range(len(doc)):
            page_num = page_idx + 1
            page = doc[page_idx]

            # 1. Extract font statistics to infer heading thresholds accurately
            page_dict = page.get_text("dict", sort=True)
            font_sizes: List[float] = []
            for blk in page_dict.get("blocks", []):
                if blk.get("type") != 0:
                    continue
                for line in blk.get("lines", []):
                    for span in line.get("spans", []):
                        txt = (span.get("text") or "").strip()
                        if txt:
                            font_sizes.append(float(span.get("size", 11.0)))

            sorted_sizes = sorted(font_sizes)
            median_size = sorted_sizes[len(sorted_sizes) // 2] if sorted_sizes else 11.0

            # 2. Preserve reading order across text blocks
            page_lines: List[str] = []
            page_captions: List[str] = []
            blocks = sorted(
                page_dict.get("blocks", []),
                key=lambda b: (round(b.get("bbox", [0, 0, 0, 0])[1], 1), round(b.get("bbox", [0, 0, 0, 0])[0], 1)),
            )

            for blk in blocks:
                if blk.get("type") != 0:
                    continue
                blk_lines: List[str] = []
                for line in blk.get("lines", []):
                    spans = line.get("spans", [])
                    line_text = "".join(sp.get("text", "") for sp in spans).strip()
                    if not line_text:
                        continue
                    line_text = _normalize_academic_line(line_text)
                    avg_size = sum(float(sp.get("size", 11.0)) for sp in spans) / max(len(spans), 1)
                    is_bold = any((sp.get("flags", 0) & 16) != 0 or "bold" in (sp.get("font") or "").lower() for sp in spans)

                    if re.match(r"^(?:fig(?:ure)?|diagram|table)\s*\.?\s*\d+", line_text, re.IGNORECASE):
                        page_captions.append(line_text)

                    # Heading detection: numbered syllabus headings or larger bold lines
                    if (
                        (avg_size >= median_size + 2.2 or (is_bold and re.match(r"^\d+(?:\.\d+)*[\.\s]+[A-Z]", line_text)))
                        and len(line_text) < 120
                    ):
                        level = "##" if (avg_size >= median_size + 3.5 or re.match(r"^\d+\.\s+", line_text)) else "###"
                        blk_lines.append(f"\n{level} {line_text}\n")
                        all_headings.append(line_text)
                    else:
                        blk_lines.append(line_text)
                if blk_lines:
                    page_lines.append("\n".join(blk_lines))

            raw_page_text = "\n\n".join(page_lines).strip()

            # 3. Extract Tables via pdfplumber (or fallback to PyMuPDF find_tables)
            page_tables_md: List[str] = []
            if plumber_doc and page_idx < len(plumber_doc.pages):
                try:
                    raw_tables = plumber_doc.pages[page_idx].extract_tables() or []
                    for tbl in raw_tables:
                        md_tbl = _table_rows_to_markdown(tbl)
                        if md_tbl:
                            page_tables_md.append(md_tbl)
                except Exception:
                    pass

            if not page_tables_md and hasattr(page, "find_tables"):
                try:
                    tabs = page.find_tables()
                    for t in tabs.tables:
                        md_tbl = _table_rows_to_markdown(t.extract())
                        if md_tbl:
                            page_tables_md.append(md_tbl)
                except Exception:
                    pass

            # 4. Extract Original Embedded Images at native resolution
            page_image_refs: List[Dict[str, Any]] = []
            for img_idx, img_info in enumerate(page.get_images(full=True)):
                xref = img_info[0]
                if xref in seen_xrefs:
                    continue
                try:
                    base_img = doc.extract_image(xref)
                    w = int(base_img.get("width", 0))
                    h = int(base_img.get("height", 0))
                    # Skip tiny bullet icons/lines (< 48px)
                    if w < 48 or h < 48:
                        continue
                    seen_xrefs.add(xref)
                    ext = base_img.get("ext", "png")
                    img_b64 = base64.b64encode(base_img["image"]).decode("ascii")
                    caption = page_captions[img_idx] if img_idx < len(page_captions) else f"Original Figure — Page {page_num} (#{len(extracted_images)+1})"
                    img_entry = {
                        "id": f"fig-p{page_num}-{len(extracted_images)+1}",
                        "page": page_num,
                        "width": w,
                        "height": h,
                        "mimeType": f"image/{'jpeg' if ext == 'jpg' else ext}",
                        "caption": caption,
                        "dataUrl": f"data:image/{'jpeg' if ext == 'jpg' else ext};base64,{img_b64}",
                        "isPageFallback": False,
                    }
                    extracted_images.append(img_entry)
                    page_image_refs.append({
                        "id": img_entry["id"],
                        "caption": caption,
                        "page": page_num,
                    })
                except Exception:
                    warnings.append({
                        "page": page_num,
                        "severity": "warning",
                        "message": f"Embedded image xref {xref} on page {page_num} could not be decoded cleanly.",
                    })

            # 5. Scanned / Low-Text / Handwritten Visual Fallback
            # Never silently discard difficult pages — render page snapshot as visual fallback
            is_low_text = len(re.sub(r"\s+", "", raw_page_text)) < 45
            has_suspicious_math = bool(re.search(r"[\ufffd]{2,}|(?:\?\?\?)", raw_page_text))
            confidence = "high"

            if is_low_text or has_suspicious_math:
                confidence = "low" if is_low_text else "medium"
                try:
                    pix = page.get_pixmap(dpi=150)
                    fallback_b64 = base64.b64encode(pix.tobytes("png")).decode("ascii")
                    fb_id = f"page-fallback-p{page_num}"
                    fb_caption = f"Original Scanned / Visual Page {page_num} (Preserved Reference)"
                    fb_entry = {
                        "id": fb_id,
                        "page": page_num,
                        "width": pix.width,
                        "height": pix.height,
                        "mimeType": "image/png",
                        "caption": fb_caption,
                        "dataUrl": f"data:image/png;base64,{fallback_b64}",
                        "isPageFallback": True,
                    }
                    extracted_images.append(fb_entry)
                    page_image_refs.append({"id": fb_id, "caption": fb_caption, "page": page_num})
                except Exception:
                    pass

                warnings.append({
                    "page": page_num,
                    "severity": "review_required",
                    "message": (
                        f"Page {page_num} has sparse extractable text (likely scanned/handwritten/formula scan). Original page image preserved for visual fallback and manual review."
                        if is_low_text
                        else f"Page {page_num} contains encoding glyphs that may indicate complex equations. Verify against original page {page_num}."
                    ),
                })

            page_md_parts = [f"<!-- source-page:{page_num} -->"]
            if raw_page_text:
                page_md_parts.append(raw_page_text)
            for tbl in page_tables_md:
                page_md_parts.append(tbl)
            for ref in page_image_refs:
                page_md_parts.append(f"\n![{ref['caption']}](academy-fig://{ref['id']})\n*{ref['caption']} (Source: Page {page_num})*\n")

            if not raw_page_text and not page_tables_md and not page_image_refs:
                warnings.append({
                    "page": page_num,
                    "severity": "warning",
                    "message": f"Page {page_num} appeared blank during extraction.",
                })

            markdown_sections.append("\n\n".join(page_md_parts))
            pages_data.append({
                "page": page_num,
                "text": raw_page_text,
                "tables": page_tables_md,
                "images": page_image_refs,
                "confidence": confidence,
                "needsOcr": is_low_text,
            })
    finally:
        if plumber_doc is not None:
            try:
                plumber_doc.close()
            except Exception:
                pass
        doc.close()

    return {
        "ok": True,
        "filename": filename,
        "fileType": "pdf",
        "sha256": hashlib.sha256(raw_bytes).hexdigest(),
        "pageCount": len(pages_data),
        "pages": pages_data,
        "headings": all_headings[:100],
        "extractedImages": extracted_images,
        "markdown": "\n\n---\n\n".join(markdown_sections),
        "warnings": warnings,
    }


def extract_docx_document(raw_bytes: bytes, filename: str = "document.docx") -> Dict[str, Any]:
    """Native XML/ZIP DOCX extractor preserving headings, paragraphs, tables, and media."""
    extracted_images: List[Dict[str, Any]] = []
    warnings: List[Dict[str, Any]] = []
    md_blocks: List[str] = []
    headings: List[str] = []

    with zipfile.ZipFile(io.BytesIO(raw_bytes)) as zf:
        # 1. Extract embedded images from word/media/
        for name in sorted(zf.namelist()):
            if name.startswith("word/media/"):
                ext = name.rsplit(".", 1)[-1].lower()
                if ext in ("png", "jpg", "jpeg", "gif", "webp"):
                    img_bytes = zf.read(name)
                    if len(img_bytes) >= 512:
                        mime = f"image/{'jpeg' if ext == 'jpg' else ext}"
                        img_id = f"docx-fig-{len(extracted_images)+1}"
                        extracted_images.append({
                            "id": img_id,
                            "page": 1,
                            "width": 0,
                            "height": 0,
                            "mimeType": mime,
                            "caption": f"Embedded Figure {len(extracted_images)+1} ({os.path.basename(name)})",
                            "dataUrl": f"data:{mime};base64,{base64.b64encode(img_bytes).decode('ascii')}",
                            "isPageFallback": False,
                        })

        if "word/document.xml" not in zf.namelist():
            return {
                "ok": False,
                "errorCode": "INVALID_DOCX",
                "message": "The uploaded DOCX archive is missing word/document.xml.",
            }

        xml_bytes = zf.read("word/document.xml")
        root = ET.fromstring(xml_bytes)
        ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
        body = root.find("w:body", ns)
        if body is not None:
            for child in body:
                tag = child.tag.split("}")[-1]
                if tag == "p":
                    p_style_el = child.find("w:pPr/w:pStyle", ns)
                    p_style = p_style_el.attrib.get(f"{{{ns['w']}}}val", "") if p_style_el is not None else ""
                    texts = [t.text or "" for t in child.findall(".//w:t", ns)]
                    line = "".join(texts).strip()
                    if not line:
                        continue
                    if "Heading1" in p_style or "Title" in p_style:
                        md_blocks.append(f"## {line}")
                        headings.append(line)
                    elif "Heading2" in p_style or "Heading3" in p_style:
                        md_blocks.append(f"### {line}")
                        headings.append(line)
                    else:
                        md_blocks.append(line)
                elif tag == "tbl":
                    rows: List[List[str]] = []
                    for tr in child.findall("w:tr", ns):
                        row_cells: List[str] = []
                        for tc in tr.findall("w:tc", ns):
                            cell_txt = " ".join(
                                (t.text or "") for t in tc.findall(".//w:t", ns)
                            ).strip()
                            row_cells.append(cell_txt)
                        if row_cells:
                            rows.append(row_cells)
                    tbl_md = _table_rows_to_markdown(rows)
                    if tbl_md:
                        md_blocks.append(tbl_md)

    for img in extracted_images:
        md_blocks.append(f"\n![{img['caption']}](academy-fig://{img['id']})\n*{img['caption']}*\n")

    markdown_text = "\n\n".join(md_blocks)
    return {
        "ok": True,
        "filename": filename,
        "fileType": "docx",
        "sha256": hashlib.sha256(raw_bytes).hexdigest(),
        "pageCount": max(1, len(md_blocks) // 25),
        "pages": [{"page": 1, "text": markdown_text, "tables": [], "images": [{"id": i["id"], "caption": i["caption"], "page": 1} for i in extracted_images], "confidence": "high", "needsOcr": False}],
        "headings": headings[:100],
        "extractedImages": extracted_images,
        "markdown": markdown_text,
        "warnings": warnings,
    }

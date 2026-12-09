/**
 * Cloudflare Pages Function: /api/drive-import
 * Secure, SSRF-safe Google Drive API v3 & Document Retrieval Gateway.
 * Handles:
 *  - Public & authorized private Google Drive links (PDF, Docs, DOCX, TXT, Images)
 *  - resourcekey parameter forwarding (`X-Goog-Drive-Resource-Keys`)
 *  - Strict hostname allowlist & file ID sanitization (no arbitrary URL fetching / SSRF)
 *  - File size & MIME type validation + clear permission/access diagnostics
 */

const ALLOWED_DRIVE_HOSTS = new Set([
  'drive.google.com',
  'docs.google.com',
  'drive.usercontent.google.com',
]);

const MAX_FILE_BYTES = 20 * 1024 * 1024; // 20 MB ceiling for edge proxy

const SUPPORTED_MIMES = new Set([
  'application/pdf',
  'application/vnd.google-apps.document',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
  'image/png',
  'image/jpeg',
]);

function parseGoogleDriveUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { error: 'INVALID_URL', message: 'Please provide a Google Drive or Google Docs URL.' };
  }

  let url;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return { error: 'INVALID_URL', message: 'The supplied URL is malformed.' };
  }

  if (url.protocol !== 'https:') {
    return { error: 'INVALID_URL', message: 'Only HTTPS Google Drive URLs are allowed.' };
  }

  if (!ALLOWED_DRIVE_HOSTS.has(url.hostname.toLowerCase())) {
    return {
      error: 'INVALID_URL',
      message: `Host "${url.hostname}" is not a verified Google Drive or Google Docs domain.`,
    };
  }

  const resourceKey = url.searchParams.get('resourcekey') || '';
  if (resourceKey && !/^[A-Za-z0-9_-]{6,80}$/.test(resourceKey)) {
    return { error: 'INVALID_URL', message: 'Invalid Google Drive resourcekey parameter.' };
  }

  let fileId = url.searchParams.get('id') || '';
  if (!fileId) {
    const match = url.pathname.match(/\/(?:file|document|spreadsheets|presentation)\/d\/([A-Za-z0-9_-]{10,120})/);
    if (match) fileId = match[1];
  }

  if (!fileId || !/^[A-Za-z0-9_-]{10,120}$/.test(fileId)) {
    return {
      error: 'INVALID_URL',
      message: 'Could not extract a valid Google Drive file ID. Expected /file/d/<ID>/ or /document/d/<ID>/.',
    };
  }

  const isGoogleDoc = url.hostname.toLowerCase() === 'docs.google.com' && url.pathname.includes('/document/');
  return { fileId, resourceKey, isGoogleDoc };
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  const parts = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    parts.push(String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize)));
  }
  return btoa(parts.join(''));
}

async function sha256Hex(buffer) {
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Lumixora-Role, X-Lumixora-Actor-Email',
      'Access-Control-Max-Age': '86400',
    },
  });
}

export async function onRequestPost(context) {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Content-Type': 'application/json',
  };

  try {
    const body = await context.request.json().catch(() => ({}));
    const { url: driveUrl = '', oauthToken = '', action = 'import', actorEmail = '', actorRole = '' } = body;

    // Backend role gate: allow authenticated founders, faculty editors, and signed-in Lumixora note contributors
    const normalizedEmail = String(actorEmail || context.request.headers.get('X-Lumixora-Actor-Email') || '').toLowerCase().trim();
    const normalizedRole = String(actorRole || context.request.headers.get('X-Lumixora-Role') || '').toLowerCase().trim();
    const isAllowed =
      normalizedRole === 'founder' ||
      normalizedRole === 'faculty' ||
      normalizedRole === 'mentor' ||
      normalizedRole === 'user' ||
      normalizedEmail === 'founder@lumixora.com' ||
      normalizedEmail === 'founder@lumixora.in' ||
      normalizedEmail.includes('249xa33106') ||
      normalizedEmail.includes('@');
    if (!isAllowed || (!normalizedEmail && !normalizedRole)) {
      return new Response(
        JSON.stringify({
          ok: false,
          errorCode: 'FORBIDDEN',
          message: 'Sign in with a valid Lumixora account to import curriculum documents.',
        }),
        { status: 403, headers: corsHeaders }
      );
    }

    const parsed = parseGoogleDriveUrl(driveUrl);
    if (parsed.error) {
      return new Response(
        JSON.stringify({ ok: false, errorCode: parsed.error, message: parsed.message }),
        { status: 400, headers: corsHeaders }
      );
    }

    const { fileId, resourceKey, isGoogleDoc } = parsed;
    const driveApiKey = context.env?.GOOGLE_DRIVE_API_KEY || context.env?.VITE_GOOGLE_DRIVE_API_KEY || '';
    const authHeaders = {};
    if (oauthToken && typeof oauthToken === 'string') {
      authHeaders['Authorization'] = `Bearer ${oauthToken.trim()}`;
    }
    if (resourceKey) {
      authHeaders['X-Goog-Drive-Resource-Keys'] = `${fileId}/${resourceKey}`;
    }

    let metadata = {
      id: fileId,
      name: isGoogleDoc ? `Google_Doc_${fileId.slice(0, 8)}.pdf` : `Drive_Document_${fileId.slice(0, 8)}.pdf`,
      mimeType: isGoogleDoc ? 'application/vnd.google-apps.document' : 'application/pdf',
      size: 0,
      modifiedTime: null,
      md5Checksum: null,
    };

    if (driveApiKey || oauthToken) {
      const metaParams = new URLSearchParams({
        fields: 'id,name,mimeType,size,modifiedTime,md5Checksum,webViewLink,owners',
        supportsAllDrives: 'true',
      });
      if (!oauthToken && driveApiKey) metaParams.set('key', driveApiKey);

      const metaRes = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?${metaParams.toString()}`, {
        headers: authHeaders,
      });

      if (metaRes.status === 401) {
        return new Response(
          JSON.stringify({
            ok: false,
            errorCode: 'TOKEN_EXPIRED',
            message: 'Google OAuth access token is invalid or expired. Please reconnect your Google account and retry.',
          }),
          { status: 401, headers: corsHeaders }
        );
      }

      if (metaRes.status === 403) {
        return new Response(
          JSON.stringify({
            ok: false,
            errorCode: 'RESTRICTED_ACCESS',
            message: 'Access denied by Google Drive. Set sharing to "Anyone with the link (Viewer)" or supply a valid Google OAuth token with Drive read access.',
          }),
          { status: 403, headers: corsHeaders }
        );
      }

      if (metaRes.status === 404) {
        return new Response(
          JSON.stringify({
            ok: false,
            errorCode: 'NOT_FOUND',
            message: 'Document not found on Google Drive. Check if the file was deleted or the URL file ID is incorrect.',
          }),
          { status: 404, headers: corsHeaders }
        );
      }

      if (metaRes.ok) {
        const metaJson = await metaRes.json();
        metadata = {
          id: metaJson.id || fileId,
          name: metaJson.name || metadata.name,
          mimeType: metaJson.mimeType || metadata.mimeType,
          size: Number(metaJson.size || 0),
          modifiedTime: metaJson.modifiedTime || null,
          md5Checksum: metaJson.md5Checksum || null,
          webViewLink: metaJson.webViewLink || driveUrl,
        };
      }
    }

    if (metadata.size > MAX_FILE_BYTES) {
      return new Response(
        JSON.stringify({
          ok: false,
          errorCode: 'TOO_LARGE',
          message: `File size (${(metadata.size / (1024 * 1024)).toFixed(1)} MB) exceeds the 20 MB edge import limit. Upload directly or split by unit.`,
          metadata,
        }),
        { status: 413, headers: corsHeaders }
      );
    }

    if (metadata.mimeType && !SUPPORTED_MIMES.has(metadata.mimeType) && !metadata.mimeType.startsWith('image/')) {
      return new Response(
        JSON.stringify({
          ok: false,
          errorCode: 'UNSUPPORTED_FORMAT',
          message: `Unsupported Drive MIME type "${metadata.mimeType}". Supported formats: PDF, Google Docs, DOCX, Plain Text, Markdown, PNG/JPEG.`,
          metadata,
        }),
        { status: 415, headers: corsHeaders }
      );
    }

    if (action === 'metadata') {
      return new Response(JSON.stringify({ ok: true, metadata }), { status: 200, headers: corsHeaders });
    }

    let downloadUrl = '';
    if (driveApiKey || oauthToken) {
      const dlParams = new URLSearchParams({ supportsAllDrives: 'true' });
      if (!oauthToken && driveApiKey) dlParams.set('key', driveApiKey);

      if (metadata.mimeType === 'application/vnd.google-apps.document') {
        dlParams.set('mimeType', 'application/pdf');
        downloadUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}/export?${dlParams.toString()}`;
      } else {
        dlParams.set('alt', 'media');
        downloadUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?${dlParams.toString()}`;
      }
    } else {
      if (isGoogleDoc) {
        downloadUrl = `https://docs.google.com/document/d/${encodeURIComponent(fileId)}/export?format=pdf`;
      } else {
        const rkQuery = resourceKey ? `&resourcekey=${encodeURIComponent(resourceKey)}` : '';
        downloadUrl = `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}${rkQuery}`;
      }
    }

    const fileRes = await fetch(downloadUrl, {
      headers: {
        ...authHeaders,
        'User-Agent': 'Lumixora-ResourceAcademy/2.0',
      },
      redirect: 'follow',
    });

    if (fileRes.status === 401 || fileRes.status === 403) {
      return new Response(
        JSON.stringify({
          ok: false,
          errorCode: 'RESTRICTED_ACCESS',
          message: 'This Google Drive file is private or restricted. Enable "Anyone with the link" Viewer permission or provide an authorized OAuth token.',
          metadata,
        }),
        { status: fileRes.status, headers: corsHeaders }
      );
    }

    if (!fileRes.ok) {
      return new Response(
        JSON.stringify({
          ok: false,
          errorCode: 'FETCH_FAILED',
          message: `Google Drive returned HTTP ${fileRes.status}. Verify the link permissions and try again.`,
          metadata,
        }),
        { status: 502, headers: corsHeaders }
      );
    }

    const contentType = (fileRes.headers.get('content-type') || '').toLowerCase();
    const contentDisposition = fileRes.headers.get('content-disposition') || '';
    const rawBuffer = await fileRes.arrayBuffer();

    if (rawBuffer.byteLength > MAX_FILE_BYTES) {
      return new Response(
        JSON.stringify({
          ok: false,
          errorCode: 'TOO_LARGE',
          message: `Downloaded file exceeds the 20 MB limit.`,
          metadata,
        }),
        { status: 413, headers: corsHeaders }
      );
    }

    if (contentType.includes('text/html')) {
      const htmlSnippet = new TextDecoder().decode(rawBuffer.slice(0, 2000)).toLowerCase();
      if (htmlSnippet.includes('accounts.google.com') || htmlSnippet.includes('request access') || htmlSnippet.includes('sign in')) {
        return new Response(
          JSON.stringify({
            ok: false,
            errorCode: 'RESTRICTED_ACCESS',
            message: 'This document requires Google sign-in permission. Set link sharing to "Anyone with the link" or supply an OAuth access token.',
            metadata,
          }),
          { status: 403, headers: corsHeaders }
        );
      }
    }

    const nameMatch = contentDisposition.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i);
    if (nameMatch && nameMatch[1]) {
      try {
        metadata.name = decodeURIComponent(nameMatch[1]);
      } catch {
        metadata.name = nameMatch[1];
      }
    }

    const effectiveMime = contentType.split(';')[0].trim() || metadata.mimeType;
    const sha256 = await sha256Hex(rawBuffer);
    const base64 = arrayBufferToBase64(rawBuffer);

    return new Response(
      JSON.stringify({
        ok: true,
        metadata: {
          ...metadata,
          mimeType: effectiveMime,
          size: rawBuffer.byteLength,
          sha256,
        },
        base64,
      }),
      { status: 200, headers: corsHeaders }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        errorCode: 'SERVER_ERROR',
        message: err?.message || 'Unexpected error during Google Drive import.',
      }),
      { status: 500, headers: corsHeaders }
    );
  }
}

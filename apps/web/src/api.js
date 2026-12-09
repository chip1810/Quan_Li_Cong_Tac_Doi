export async function api(path, options = {}) { const { body, ...rest } = options; const raw = body instanceof Blob; const response = await fetch('/api' + path, { credentials: 'same-origin', ...rest, headers: { ...(body !== undefined ? { 'Content-Type': raw ? (body.type || 'application/octet-stream') : 'application/json' } : {}), ...rest.headers }, ...(body !== undefined ? { body: raw ? body : JSON.stringify(body) } : {}) }); if (!response.ok) {
    let message = 'Không thể thực hiện yêu cầu (' + response.status + ')';
    try {
        message = (await response.json()).message || message;
    }
    catch { }
    const e = new Error(message);
    e.status = response.status;
    throw e;
} return response.headers.get('content-type')?.includes('application/json') ? response.json() : response.blob(); }
export function download(blob, name) { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
export function csv(rows) { const quote = v => '"' + String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""') + '"'; return new Blob(['\ufeff' + rows.map(r => r.map(quote).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }); }

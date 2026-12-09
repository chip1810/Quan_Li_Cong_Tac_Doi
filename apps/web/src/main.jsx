import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { resources, roles, attachable, taskStatuses } from '../../../shared/config.mjs';
import { api, download, csv } from './api';
import './style.css';
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const dateText = s => s ? String(s).slice(0, 10).split('-').reverse().join('/') : '—';
const timeText = s => s ? new Date(s).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) : '—';
const num = n => Number(n || 0).toLocaleString('vi-VN');
const school = 'Trường PTDTBT TH & THCS Sơn Tây Hạ';
const groups = ['Danh mục', 'Điều hành', 'Hoạt động', 'Hồ sơ'];
const Icon = ({ name }) => <span className="icon" aria-hidden="true">{({ dashboard: '▥', reports: '▥', accounts: '♙', audit: '◷', notifications: '♢', settings: '⚙', menu: '☰', close: '×', plus: '+', search: '⌕', logout: '↪', download: '↓', edit: '✎', file: '▱' })[name] || resources[name]?.icon || '•'}</span>;
function Button({ children, variant = 'primary', ...props }) { return <button type="button" className={'btn ' + variant} {...props}>{children}</button>; }
;
function Empty({ text = 'Chưa có dữ liệu phù hợp.' }) { return <div className="empty"><span>▱</span><p>{text}</p></div>; }
;
function Alert({ message }) { return message ? <div role="alert" className="error">{message}</div> : null; }
function Modal({ title, children, onClose }) { const ref = useRef(); useEffect(() => { ref.current?.focus(); const fn = e => { if (e.key === 'Escape')
    onClose(); }; document.addEventListener('keydown', fn); const prev = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.removeEventListener('keydown', fn); document.body.style.overflow = prev; }; }, [onClose]); return <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget)
    onClose(); }}><section ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="modal"><header><h2>{title}</h2><Button variant="ghost" aria-label="Đóng" onClick={onClose}>×</Button></header>{children}</section></div>; }
function Login({ onLogin }) { const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false); async function submit(e) { e.preventDefault(); setBusy(true); setError(''); try {
    onLogin(await api('/login', { method: 'POST', body: { email, password } }));
}
catch (e) {
    setError(e.message);
}
finally {
    setBusy(false);
} } return <main className="login"><div className="login-hero"><img src="/icon.svg" alt=""/><div className="eyebrow">SƠN TÂY HẠ · LIÊN ĐỘI</div><h1>Kết nối 3 phân hiệu.<br />Một hệ thống điều hành.</h1><p>Quản lý kế hoạch, nhiệm vụ, học sinh và hoạt động Đội trên cùng một nền tảng.</p><div className="hero-foot">{school}</div></div><div className="login-panel"><form className="login-form" onSubmit={submit}><img className="mobile-logo" src="/icon.svg" alt=""/><div className="eyebrow">QUẢN LÝ CÔNG TÁC ĐỘI</div><h2>Đăng nhập</h2><p className="muted">Sử dụng tài khoản do nhà trường cấp.</p><Alert message={error}/><label>Email<input type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} placeholder="email@school.local"/></label><label>Mật khẩu<input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Nhập mật khẩu"/></label><button className="btn primary wide" disabled={busy}>{busy ? 'Đang đăng nhập…' : 'Đăng nhập'}</button><p className="muted small">Liên hệ quản trị viên nếu quên mật khẩu.</p></form></div></main>; }
function Password({ user, onDone, onLogout }) { const [current, setCurrent] = useState(''), [password, setPassword] = useState(''), [confirm, setConfirm] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false); return <main className="center-page"><form className="panel password" onSubmit={async (e) => { e.preventDefault(); setError(''); if (password !== confirm)
    return setError('Mật khẩu xác nhận không khớp'); setBusy(true); try {
    await api('/password', { method: 'POST', body: { current, password } });
    onDone();
}
catch (e) {
    setError(e.message);
}
finally {
    setBusy(false);
} }}><h2>{user.mustChange ? 'Đổi mật khẩu lần đầu' : 'Đổi mật khẩu'}</h2><p className="muted">Tối thiểu 12 ký tự. Không dùng lại mật khẩu cũ.</p><Alert message={error}/>{[['Mật khẩu hiện tại', current, setCurrent, 'current-password'], ['Mật khẩu mới', password, setPassword, 'new-password'], ['Nhập lại mật khẩu mới', confirm, setConfirm, 'new-password']].map(([l, v, s, a]) => <label key={l}>{l}<input type="password" autoComplete={a} value={v} onChange={e => s(e.target.value)} required/></label>)}<button className="btn primary wide" disabled={busy}>Lưu mật khẩu</button><Button variant="ghost" onClick={onLogout}>{user.mustChange ? 'Đăng xuất' : 'Quay lại'}</Button></form></main>; }
function valueText(f, r, data) { const v = r[f.key]; if (v === undefined || v === null || v === '')
    return '—'; if (f.type === 'ref')
    return data[f.resource]?.find(x => x.id === v)?.name || '—'; if (f.type === 'date')
    return dateText(v); if (f.type === 'number')
    return num(v); return String(v); }
function statusClass(s) { return s === 'Hoàn thành' ? 'green' : s === 'Chờ duyệt' ? 'amber' : s === 'Đang thực hiện' ? 'blue' : s === 'Yêu cầu bổ sung' ? 'red' : 'gray'; }
function Status({ value }) { return <span className={'status ' + statusClass(value)}>{value}</span>; }
function canEdit(user, kind, r, data) { if (kind === 'enrollments')
    return false; if (user.role === 'ADMIN')
    return true; if (user.role === 'CAMPUS')
    return !['years', 'campuses', 'teachers', 'classes'].includes(kind) && (!r || r.campusId === user.campusId); if (user.role === 'TEACHER')
    return ['students', 'activities', 'social', 'rewards', 'violations', 'members'].includes(kind) && (!r || data.classes.some(c => c.id === r.classId && c.teacherId === user.teacherId)); return false; }
function initial(kind, data, user, filters, record) { if (record)
    return { ...record }; const cfg = resources[kind]; const obj = {}; for (const f of cfg.fields) {
    if (f.type === 'select')
        obj[f.key] = f.options[0];
    if (f.type === 'date' && f.required)
        obj[f.key] = today();
    if (f.type === 'number' && f.required)
        obj[f.key] = f.min || 0;
    if (f.key === 'yearId')
        obj[f.key] = filters.yearId || data.years[0]?.id || '';
    if (f.key === 'campusId')
        obj[f.key] = user.campusId || filters.campusId || data.campuses[0]?.id || '';
} if (user.role === 'TEACHER' && cfg.fields.some(f => f.key === 'classId'))
    obj.classId = data.classes.find(c => c.yearId === obj.yearId && c.campusId === obj.campusId)?.id || ''; return obj; }
function RecordForm({ kind, record, data, user, filters, onSaved, onClose }) { const cfg = resources[kind], [form, setForm] = useState(() => initial(kind, data, user, filters, record)), [error, setError] = useState(''), [busy, setBusy] = useState(false); const fields = cfg.fields.filter(f => !(kind === 'tasks' && ['result', 'review'].includes(f.key))); function change(key, value) { setForm(old => { const n = { ...old, [key]: value }; if (['campusId', 'yearId', 'classId'].includes(key)) {
    for (const f of fields.filter(f => f.type === 'ref' && !['campusId', 'yearId'].includes(f.key))) {
        const r = data[f.resource]?.find(x => x.id === n[f.key]);
        if (r && ((r.campusId && n.campusId && r.campusId !== n.campusId) || (r.yearId && n.yearId && r.yearId !== n.yearId) || (r.classId && n.classId && r.classId !== n.classId)))
            n[f.key] = '';
    }
} return n; }); } async function save(e) { e.preventDefault(); setBusy(true); setError(''); try {
    await api('/records/' + kind + (record ? '/' + record.id : ''), { method: record ? 'PUT' : 'POST', body: form });
    await onSaved();
    onClose();
}
catch (e) {
    setError(e.message);
}
finally {
    setBusy(false);
} } return <Modal title={(record ? 'Chỉnh sửa ' : 'Thêm ') + cfg.label.toLowerCase()} onClose={onClose}><form onSubmit={save} className="modal-body"><Alert message={error}/><div className="form-grid">{fields.map(f => { const val = form[f.key] ?? '', opts = f.type === 'ref' ? (data[f.resource] || []).filter(r => !(r.campusId && form.campusId && r.campusId !== form.campusId) && !(r.yearId && form.yearId && r.yearId !== form.yearId) && !(r.classId && form.classId && r.classId !== form.classId)) : []; return <label key={f.key} className={f.type === 'textarea' ? 'span2' : ''}>{f.label}{f.required && <span className="required"> *</span>}{f.type === 'textarea' ? <textarea rows={4} required={f.required} value={val} onChange={e => change(f.key, e.target.value)}/> : ['select', 'ref'].includes(f.type) ? <select required={f.required} value={val} onChange={e => change(f.key, e.target.value)}><option value="">— Chọn —</option>{f.type === 'select' ? f.options.map(o => <option key={o}>{o}</option>) : opts.map(r => <option value={r.id} key={r.id}>{r.name || r.id}</option>)}</select> : <input type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'email' ? 'email' : 'text'} min={f.type === 'number' ? f.min ?? 0 : undefined} max={f.max} step={f.type === 'number' ? '1' : undefined} required={f.required} value={val} onChange={e => change(f.key, e.target.value)}/>}</label>; })}</div><div className="modal-actions"><Button variant="secondary" onClick={onClose}>Hủy</Button><button className="btn primary" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu dữ liệu'}</button></div></form></Modal>; }
function Attachments({ kind, r, user, editable }) { const [files, setFiles] = useState([]), [err, setErr] = useState(''), [busy, setBusy] = useState(false); const path = '/files?kind=' + kind + '&id=' + r.id; const refresh = () => api(path).then(setFiles).catch(e => setErr(e.message)); useEffect(() => { refresh(); }, [r.id]); const upload = async (e) => { const f = e.target.files?.[0]; if (!f)
    return; setBusy(true); setErr(''); try {
    await api(path + '&name=' + encodeURIComponent(f.name), { method: 'POST', body: f });
    await refresh();
}
catch (e) {
    setErr(e.message);
}
finally {
    setBusy(false);
    e.target.value = '';
} }; return <section className="attachment"><h3>Minh chứng và tệp đính kèm</h3><Alert message={err}/>{files.length === 0 && <p className="muted small">Chưa có minh chứng.</p>}{files.map(f => <div className="file-row" key={f.id}><span>▱ {f.name} <small>({Math.ceil(f.size / 1024)} KB)</small></span><a className="btn secondary" href={'/api/files/' + f.id}>Tải xuống</a>{(user.role === 'ADMIN' || (editable && f.created_by === user.id)) && <Button variant="danger" onClick={async () => { if (confirm('Xóa minh chứng này?'))
    try {
        await api('/files/' + f.id, { method: 'DELETE' });
        refresh();
    }
    catch (e) {
        setErr(e.message);
    } }}>Xóa</Button>}</div>)}{editable && <label className="upload">{busy ? 'Đang tải lên…' : '＋ Chọn tệp minh chứng (tối đa 20 MB)'}<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf,.docx,.xlsx,video/mp4" disabled={busy} onChange={upload}/></label>}</section>; }
function Detail({ kind, r, data, user, onClose, onSaved, onEdit }) { const [error, setError] = useState(''), [note, setNote] = useState(''), [busy, setBusy] = useState(false); const own = r.assigneeId === user.id, reviewer = user.role === 'ADMIN' || (user.role === 'CAMPUS' && r.campusId === user.campusId && !own), editable = canEdit(user, kind, r, data) && !(kind === 'tasks' && r.status === 'Hoàn thành'); async function task(action) { setBusy(true); setError(''); try {
    await api('/task-action/' + r.id, { method: 'POST', body: { action, result: note, review: note } });
    setNote('');
    await onSaved();
}
catch (e) {
    setError(e.message);
}
finally {
    setBusy(false);
} } return <Modal title={r.name || resources[kind].label} onClose={onClose}><div className="modal-body"><Alert message={error}/>{kind === 'tasks' && <div className="detail-status"><Status value={r.status}/>{r.dueDate < today() && !['Hoàn thành', 'Chờ duyệt'].includes(r.status) && <span className="status red">Quá hạn</span>}</div>}<dl className="detail-grid">{resources[kind].fields.filter(f => r[f.key] !== undefined && r[f.key] !== '').map(f => <div key={f.key}><dt>{f.label}</dt><dd>{valueText(f, r, data)}</dd></div>)}{kind === 'competitions' && <div><dt>Tổng điểm</dt><dd>{r.total}/100</dd></div>}</dl>{attachable.includes(kind) && <Attachments kind={kind} r={r} user={user} editable={(editable || kind === 'tasks' && own && ['Chưa thực hiện', 'Đang thực hiện', 'Yêu cầu bổ sung'].includes(r.status)) && !(kind === 'tasks' && r.status === 'Hoàn thành')}/>} {kind === 'tasks' && <section className="task-actions"><h3>Xử lý nhiệm vụ</h3>{own && ['Chưa thực hiện', 'Yêu cầu bổ sung'].includes(r.status) && <Button disabled={busy} onClick={() => task('start')}>Bắt đầu thực hiện</Button>}{((own && ['Đang thực hiện', 'Yêu cầu bổ sung'].includes(r.status)) || (reviewer && r.status === 'Chờ duyệt')) && <><label>{r.status === 'Chờ duyệt' ? 'Nhận xét duyệt' : 'Kết quả thực hiện'}<textarea value={note} onChange={e => setNote(e.target.value)} rows={4}/></label><div className="actions">{r.status === 'Chờ duyệt' ? <><Button disabled={busy} onClick={() => task('approve')}>Phê duyệt</Button><Button variant="secondary" disabled={busy || !note.trim()} onClick={() => task('return')}>Yêu cầu bổ sung</Button></> : <Button disabled={busy || !note.trim()} onClick={() => task('submit')}>Gửi kết quả duyệt</Button>}</div></>}</section>}<div className="modal-actions"><Button variant="secondary" onClick={onClose}>Đóng</Button>{editable && <Button onClick={onEdit}>Chỉnh sửa</Button>}</div></div></Modal>; }
function Importer({ kind, data, filters, user, onClose, onSaved }) { const [rows, setRows] = useState([]), [error, setError] = useState(''), [result, setResult] = useState(null), [busy, setBusy] = useState(false); const fields = resources[kind].fields; async function read(e) { const f = e.target.files?.[0]; if (!f)
    return; setBusy(true); setError(''); setResult(null); try {
    const parsed = await api('/parse-excel', { method: 'POST', body: f });
    const mapped = parsed.rows.map(r => Object.fromEntries(fields.map(field => { let v = r[field.key] ?? r[field.label] ?? ''; if (field.type === 'ref') {
        if (!v && field.key === 'yearId')
            v = filters.yearId;
        if (!v && field.key === 'campusId')
            v = user.campusId || filters.campusId;
        const matches = (data[field.resource] || []).filter(x => x.id === v || x.name === v || x.code === v);
        if (matches.length === 1)
            v = matches[0].id;
    } return [field.key, v]; })));
    setRows(mapped);
}
catch (e) {
    setError(e.message);
}
finally {
    setBusy(false);
} } return <Modal title={'Nhập Excel · ' + resources[kind].label} onClose={onClose}><div className="modal-body"><Alert message={error}/><p>File .xlsx, sheet đầu tiên, tối đa 500 dòng. Tiêu đề cột dùng tên trường hoặc nhãn tiếng Việt. Phân hiệu, lớp và năm học có thể dùng ID hoặc tên duy nhất. Nên tải mẫu, mở bằng Excel rồi lưu dưới dạng .xlsx.</p><Button variant="secondary" onClick={() => download(csv([fields.map(f => f.label)]), 'mau-' + kind + '.csv')}>Tải mẫu tiêu đề CSV</Button><label>Chọn file Excel<input type="file" accept=".xlsx" onChange={read} disabled={busy}/></label>{rows.length > 0 && <><p>{rows.length} dòng được đọc.</p><div className="table-wrap"><table><thead><tr>{fields.slice(0, 5).map(f => <th key={f.key}>{f.label}</th>)}</tr></thead><tbody>{rows.slice(0, 5).map((r, i) => <tr key={i}>{fields.slice(0, 5).map(f => <td key={f.key}>{String(r[f.key] || '')}</td>)}</tr>)}</tbody></table></div><Button disabled={busy || !!result} onClick={async () => { setBusy(true); setError(''); try {
    setResult(await api('/import/' + kind, { method: 'POST', body: { rows } }));
    await onSaved();
}
catch (e) {
    setError(e.message);
}
finally {
    setBusy(false);
} }}>Nhập {rows.length} dòng</Button></>}{result && <div><strong>Đã thêm {result.added} dòng, lỗi {result.errors.length} dòng.</strong>{result.errors.map(e => <p className="small" key={e.row}>Dòng {e.row}: {e.message}</p>)}</div>}</div></Modal>; }
function filterRows(rows, filters) { return rows.filter(r => (!filters.yearId || !r.yearId || r.yearId === filters.yearId) && (!filters.campusId || !r.campusId || r.campusId === filters.campusId)); }
function ResourcePage({ kind, data, user, filters, onSaved, toast, selectedTask, onClearTask }) { const [query, setQuery] = useState(''), [status, setStatus] = useState(''), [page, setPage] = useState(1), [modal, setModal] = useState(null), [busy, setBusy] = useState(false); const cfg = resources[kind]; const rows = filterRows(data[kind] || [], filters).filter(r => kind !== 'campuses' || !filters.campusId || r.id === filters.campusId).filter(r => (!status || r.status === status || (status === 'Quá hạn' && r.dueDate < today() && !['Hoàn thành', 'Chờ duyệt'].includes(r.status))) && (!query || [r.name, ...cfg.fields.map(f => valueText(f, r, data))].join(' ').toLocaleLowerCase('vi').includes(query.toLocaleLowerCase('vi')))); const columns = cfg.fields.filter(f => !['textarea'].includes(f.type) && !['guardian', 'phone', 'birthDate', 'ethnicity'].includes(f.key)).slice(0, 5); const pageCount = Math.max(1, Math.ceil(rows.length / 12)); useEffect(() => { setPage(p => Math.min(p, pageCount)); }, [pageCount]); const current = modal?.id ? data[kind].find(r => r.id === modal.id) : null; useEffect(() => { setPage(1); }, [query, status, filters]); useEffect(() => { if (kind === 'tasks' && selectedTask) {
    if (data.tasks.some(r => r.id === selectedTask))
        setModal({ type: 'detail', id: selectedTask });
    onClearTask();
} }, [selectedTask]); const exportExcel = async () => { setBusy(true); try {
    download(await api('/excel/' + kind, { method: 'POST', body: filters }), kind + '.xlsx');
}
catch (e) {
    toast(e.message, true);
}
finally {
    setBusy(false);
} }; return <><div className="page-heading"><div><div className="eyebrow">{cfg.group}</div><h1>{cfg.label}</h1><p className="muted">Quản lý và tra cứu dữ liệu trong phạm vi được phân quyền.</p></div><div className="actions">{['students', 'teachers'].includes(kind) && canEdit(user, kind, null, data) && <Button variant="secondary" onClick={() => setModal({ type: 'import' })}>↑ Nhập Excel</Button>}<Button variant="secondary" disabled={busy} onClick={exportExcel}>↓ Excel</Button>{canEdit(user, kind, null, data) && <Button onClick={() => setModal({ type: 'edit' })}>＋ Thêm mới</Button>}</div></div><section className="panel"><div className="toolbar"><div className="search"><Icon name="search"/><input aria-label="Tìm kiếm" placeholder={'Tìm ' + cfg.label.toLowerCase() + '…'} value={query} onChange={e => setQuery(e.target.value)}/></div>{kind === 'tasks' && <select aria-label="Trạng thái" value={status} onChange={e => setStatus(e.target.value)}><option value="">Mọi trạng thái</option>{[...taskStatuses, 'Quá hạn'].map(s => <option key={s}>{s}</option>)}</select>}<span className="muted small">{rows.length} bản ghi</span></div>{rows.length ? <div className="table-wrap responsive-table"><table><thead><tr>{columns.map(f => <th key={f.key}>{f.label}</th>)}{kind === 'tasks' && <><th>Hạn hoàn thành</th><th>Trạng thái</th></>}{kind === 'competitions' && <th>Tổng điểm</th>}<th>Thao tác</th></tr></thead><tbody>{rows.slice((page - 1) * 12, page * 12).map(r => <tr key={r.id}>{columns.map((f, i) => <td data-label={f.label} key={f.key} className={i === 0 ? 'first-cell' : ''}>{i === 0 ? <button className="text-link" onClick={() => setModal({ type: 'detail', id: r.id })}>{valueText(f, r, data)}</button> : valueText(f, r, data)}</td>)}{kind === 'tasks' && <><td data-label="Hạn hoàn thành">{dateText(r.dueDate)}</td><td data-label="Trạng thái"><Status value={r.status}/>{r.dueDate < today() && !['Hoàn thành', 'Chờ duyệt'].includes(r.status) && <span className="status red">Quá hạn</span>}</td></>}{kind === 'competitions' && <td data-label="Tổng điểm">{r.total}/100</td>}<td data-label="Thao tác"><div className="row-actions"><Button variant="ghost" onClick={() => setModal({ type: 'detail', id: r.id })}>Xem</Button>{canEdit(user, kind, r, data) && r.status !== 'Hoàn thành' && <Button variant="ghost" onClick={() => setModal({ type: 'edit', id: r.id })}>Sửa</Button>}{user.role === 'ADMIN' && kind !== 'enrollments' && <Button variant="danger" onClick={async () => { if (!confirm('Xóa bản ghi này?'))
    return; try {
    await api('/records/' + kind + '/' + r.id, { method: 'DELETE' });
    await onSaved();
    toast('Đã xóa bản ghi');
}
catch (e) {
    toast(e.message, true);
} }}>Xóa</Button>}</div></td></tr>)}</tbody></table></div> : <Empty />}<div className="pagination"><span className="muted small">Trang {Math.min(page, Math.max(1, Math.ceil(rows.length / 12)))} / {Math.max(1, Math.ceil(rows.length / 12))}</span><Button variant="secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>‹ Trước</Button><Button variant="secondary" disabled={page * 12 >= rows.length} onClick={() => setPage(p => p + 1)}>Sau ›</Button></div></section>{modal?.type === 'edit' && <RecordForm kind={kind} record={current} data={data} user={user} filters={filters} onSaved={async () => { await onSaved(); toast('Đã lưu dữ liệu'); }} onClose={() => setModal(null)}/>} {modal?.type === 'detail' && current && <Detail kind={kind} r={current} data={data} user={user} onClose={() => setModal(null)} onEdit={() => setModal({ type: 'edit', id: current.id })} onSaved={onSaved}/>} {modal?.type === 'import' && <Importer kind={kind} data={data} filters={filters} user={user} onClose={() => setModal(null)} onSaved={onSaved}/>}</>; }
function stats(data, filters) { const d = Object.fromEntries(Object.keys(resources).map(k => [k, filterRows(data[k] || [], filters)])); const tasks = d.tasks, done = tasks.filter(t => t.status === 'Hoàn thành').length, overdue = tasks.filter(t => !['Hoàn thành', 'Chờ duyệt'].includes(t.status) && t.dueDate < today()).length; return { d, tasks, done, overdue, percent: tasks.length ? Math.round(done / tasks.length * 100) : 0 }; }
function Dashboard({ data, filters, user, onNavigate }) { const { d, tasks, done, overdue, percent } = stats(data, filters); const metrics = [['students', 'Học sinh', d.students.length, '#2563eb'], ['teachers', 'Giáo viên', d.teachers.length, '#0f766e'], ['campuses', 'Phân hiệu', filters.campusId ? d.campuses.filter(c => c.id === filters.campusId).length : d.campuses.length, '#7c3aed'], ['tasks', 'Nhiệm vụ', tasks.length, '#b45309']]; const waiting = tasks.filter(t => t.status === 'Chờ duyệt').length; return <><div className="page-heading"><div><div className="eyebrow">BẢNG ĐIỀU HÀNH</div><h1>Xin chào, {user.name}</h1><p className="muted">Tổng quan công tác Đội · {dateText(today())}</p></div><Button onClick={() => onNavigate('tasks')}>Xem công việc →</Button></div><section className="welcome"><div><span>LIÊN ĐỘI SƠN TÂY HẠ</span><h2>Mỗi nhiệm vụ, một kết quả.</h2><p>Theo dõi hoạt động và kết nối các phân hiệu trên cùng hệ thống.</p></div><img src="/icon.svg" alt=""/></section><div className="metrics">{metrics.map(([k, l, n, c]) => <button className="metric panel" key={k} onClick={() => onNavigate(k)}><span className="metric-icon" style={{ color: c, background: c + '13' }}><Icon name={k}/></span><span className="muted">{l}</span><strong>{num(n)}</strong><span className="small muted">Trong phạm vi của bạn</span></button>)}</div><div className="dash-grid"><section className="panel block"><div className="section-heading"><h2>Tiến độ nhiệm vụ</h2><span className="muted small">{tasks.length} công việc</span></div><div className="progress-layout"><div className="donut" style={{ background: `conic-gradient(#0f8b69 ${percent}%, var(--line) 0)` }}><div><strong>{percent}%</strong><span>Hoàn thành</span></div></div><div className="legend">{[['Hoàn thành', done, '#0f8b69'], ['Chờ duyệt', waiting, '#ca8a04'], ['Quá hạn', overdue, '#dc2626'], ['Còn lại', Math.max(0, tasks.length - done - waiting - overdue), '#2563eb']].map(([l, n, c]) => <div key={l}><i style={{ background: c }}/><span>{l}</span><b>{n}</b></div>)}</div></div></section><section className="panel block"><div className="section-heading"><h2>Hoạt động đã ghi nhận</h2></div>{[['Hoạt động Đội', d.activities.length], ['Hoạt động xã hội', d.social.length], ['Khen thưởng', d.rewards.length], ['Kế hoạch', d.plans.length]].map(([l, n]) => <div className="bar-row" key={l}><div><span>{l}</span><b>{n}</b></div><div className="bar"><i style={{ width: `${n / Math.max(1, d.activities.length, d.social.length, d.rewards.length, d.plans.length) * 100}%` }}/></div></div>)}</section></div><section className="panel block"><div className="section-heading"><h2>Nhiệm vụ gần đây</h2><Button variant="ghost" onClick={() => onNavigate('tasks')}>Xem tất cả</Button></div>{tasks.length ? tasks.slice(0, 6).map(t => <button className="task-row" key={t.id} onClick={() => onNavigate('tasks', t.id)}><span className="task-icon">✓</span><span className="task-name"><b>{t.name}</b><small>Hạn: {dateText(t.dueDate)} · {data.campuses.find(c => c.id === t.campusId)?.name}</small></span><Status value={t.status}/></button>) : <Empty text="Chưa có nhiệm vụ."/>}</section></>; }
function Reports({ data, filters, toast }) { const [from, setFrom] = useState(''), [to, setTo] = useState(''); const selected = { ...data }; for (const k of ['tasks', 'plans', 'activities', 'social', 'rewards', 'violations', 'competitions', 'documents'])
    selected[k] = data[k].filter(r => { const d = r.date || r.startDate; return (!from || d >= from) && (!to || d <= to); }); const { d, tasks, done, overdue, percent } = stats(selected, filters); const rows = [['Học sinh', d.students.length], ['Đội viên', d.students.filter(s => s.membership === 'Đội viên').length], ['Nhi đồng', d.students.filter(s => s.membership === 'Nhi đồng').length], ['Lớp học', d.classes.length], ['Giáo viên', d.teachers.length], ['Kế hoạch', d.plans.length], ['Nhiệm vụ', tasks.length], ['Hoàn thành', done], ['Quá hạn', overdue], ['Tỷ lệ hoàn thành (%)', percent], ['Hoạt động Đội', d.activities.length], ['Hoạt động xã hội', d.social.length], ['Kinh phí hoạt động Đội (VNĐ)', d.activities.reduce((a, r) => a + Number(r.cost || 0), 0)], ['Tiền vận động (VNĐ)', d.social.reduce((a, r) => a + Number(r.amount || 0), 0)], ['Khen thưởng', d.rewards.length]]; const ranking = Object.values(d.competitions.reduce((a, r) => { const c = a[r.classId] || { id: r.classId, total: 0, n: 0 }; c.total += r.total; c.n++; a[r.classId] = c; return a; }, {})).sort((a, b) => b.total / b.n - a.total / a.n); return <><div className="page-heading"><div><div className="eyebrow">THỐNG KÊ</div><h1>Báo cáo tổng hợp</h1><p className="muted">Thống kê trong phạm vi được phân quyền. Hồ sơ nền không lọc theo ngày hoạt động.</p></div><div className="actions"><Button variant="secondary" onClick={async () => { try {
    download(await api('/report-excel', { method: 'POST', body: { ...filters, from, to } }), 'bao-cao.xlsx');
}
catch (e) {
    toast(e.message, true);
} }}>↓ Excel</Button><Button variant="ghost" onClick={() => download(csv([['Chỉ tiêu', 'Giá trị'], ...rows]), 'bao-cao.csv')}>CSV</Button><Button onClick={() => window.print()}>In / Lưu PDF</Button></div></div><section className="panel block no-print"><div className="form-grid"><label>Từ ngày<input type="date" value={from} onChange={e => setFrom(e.target.value)}/></label><label>Đến ngày<input type="date" min={from || undefined} value={to} onChange={e => setTo(e.target.value)}/></label></div></section><section className="panel block print-panel"><div className="report-title"><h2>{school}</h2><h2>BÁO CÁO CÔNG TÁC ĐỘI</h2><p>{data.years.find(y => y.id === filters.yearId)?.name || 'Tất cả năm học'} · {data.campuses.find(c => c.id === filters.campusId)?.name || 'Tất cả phân hiệu được phép'}</p><p>{from ? dateText(from) : 'Đầu kỳ'} – {to ? dateText(to) : 'Cuối kỳ'}</p></div><table><thead><tr><th>Chỉ tiêu</th><th>Giá trị</th></tr></thead><tbody>{rows.map(([l, n]) => <tr key={l}><td>{l}</td><td>{num(n)}</td></tr>)}</tbody></table><h3>Thi đua tập thể · điểm trung bình</h3><table><thead><tr><th>Hạng</th><th>Lớp</th><th>Số lần chấm</th><th>Điểm TB /100</th></tr></thead><tbody>{ranking.map((r, i) => <tr key={r.id}><td>{i + 1}</td><td>{data.classes.find(c => c.id === r.id)?.name || '—'}</td><td>{r.n}</td><td>{(r.total / r.n).toFixed(1)}</td></tr>)}</tbody></table>{!ranking.length && <Empty />}<p className="muted small">Ngày xuất: {dateText(today())}. Dữ liệu chỉ trong phạm vi tài khoản hiện tại.</p></section></>; }
function Accounts({ data, toast, onSaved }) { const [rows, setRows] = useState([]), [form, setForm] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false); const load = () => api('/accounts').then(setRows).catch(e => setError(e.message)); useEffect(() => { load(); }, []); return <><div className="page-heading"><div><h1>Quản lý tài khoản</h1><p className="muted">Cấp quyền theo vai trò, phân hiệu và hồ sơ giáo viên.</p></div><Button onClick={() => { setError(''); setForm({ role: 'TEACHER', active: true }); }}>＋ Tạo tài khoản</Button></div><Alert message={!form && error}/><section className="panel table-wrap responsive-table"><table><thead><tr><th>Họ tên</th><th>Email</th><th>Vai trò</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{rows.map(r => <tr key={r.id}><td data-label="Họ tên" className="first-cell">{r.name}</td><td data-label="Email">{r.email}</td><td data-label="Vai trò">{roles[r.role]}</td><td data-label="Trạng thái">{r.active ? 'Hoạt động' : 'Đã khóa'}</td><td data-label="Thao tác"><Button variant="ghost" onClick={() => { setError(''); setForm({ ...r, password: '' }); }}>Chỉnh sửa</Button></td></tr>)}</tbody></table></section>{form && <Modal title={form.id ? 'Chỉnh sửa tài khoản' : 'Tạo tài khoản'} onClose={() => setForm(null)}><form className="modal-body" onSubmit={async (e) => { e.preventDefault(); setBusy(true); setError(''); try {
    await api('/accounts' + (form.id ? '/' + form.id : ''), { method: form.id ? 'PUT' : 'POST', body: form });
    setForm(null);
    await load();
    await onSaved();
    toast('Đã lưu tài khoản');
}
catch (e) {
    setError(e.message);
}
finally {
    setBusy(false);
} }}><Alert message={error}/><div className="form-grid">{[['name', 'Họ tên', 'text'], ['email', 'Email', 'email'], ['password', form.id ? 'Mật khẩu mới (để trống nếu giữ nguyên)' : 'Mật khẩu tạm', 'password']].map(([k, l, t]) => <label key={k}>{l}<input type={t} required={k !== 'password' || !form.id} value={form[k] || ''} onChange={e => setForm({ ...form, [k]: e.target.value })}/></label>)}<label>Vai trò<select value={form.role} onChange={e => setForm({ ...form, role: e.target.value, teacherId: '', campusId: '' })}>{Object.entries(roles).map(([k, l]) => <option value={k} key={k}>{l}</option>)}</select></label>{!['ADMIN', 'MANAGER'].includes(form.role) && <label>Phân hiệu<select required value={form.campusId || ''} onChange={e => setForm({ ...form, campusId: e.target.value, teacherId: '' })}><option value="">— Chọn —</option>{data.campuses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}{form.role === 'TEACHER' && <label>Hồ sơ giáo viên<select required value={form.teacherId || ''} onChange={e => setForm({ ...form, teacherId: e.target.value })}><option value="">— Chọn —</option>{data.teachers.filter(t => t.campusId === form.campusId).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>}<label className="check"><input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })}/>Tài khoản hoạt động</label></div><p className="muted small">Người dùng phải đổi mật khẩu tạm ở lần đăng nhập tiếp theo.</p><div className="modal-actions"><Button variant="secondary" onClick={() => setForm(null)}>Hủy</Button><button className="btn primary" disabled={busy}>Lưu tài khoản</button></div></form></Modal>}</>; }
function Audit() { const [rows, setRows] = useState([]), [error, setError] = useState(''); useEffect(() => { api('/audit').then(setRows).catch(e => setError(e.message)); }, []); return <><div className="page-heading"><div><h1>Nhật ký hệ thống</h1><p className="muted">500 thao tác gần nhất, chỉ quản trị viên có quyền xem.</p></div></div><Alert message={error}/><div className="panel table-wrap responsive-table"><table><thead><tr><th>Thời gian</th><th>Người thực hiện</th><th>Thao tác</th><th>Danh mục</th><th>Đối tượng</th></tr></thead><tbody>{rows.map(r => <tr key={r.id}><td data-label="Thời gian">{timeText(r.at)}</td><td data-label="Người thực hiện">{r.actor_name || r.actor}</td><td data-label="Thao tác">{r.action}</td><td data-label="Danh mục">{resources[r.kind]?.label || r.kind}</td><td data-label="Đối tượng" className="small">{r.target}</td></tr>)}</tbody></table></div></>; }
function Notifications({ items, onRefresh, onNavigate, toast }) { return <><div className="page-heading"><div><h1>Thông báo</h1><p className="muted">Nhiệm vụ mới, nhắc hạn và kết quả phê duyệt.</p></div><Button variant="secondary" onClick={onRefresh}>↻ Làm mới</Button></div><div className="panel block">{items.length ? items.map(n => <button className={'notification ' + (!n.read_at ? 'unread' : '')} key={n.id} onClick={async () => { try {
    await api('/notifications/' + n.id, { method: 'POST' });
    await onRefresh();
    if (n.task_id)
        onNavigate('tasks', n.task_id);
}
catch (e) {
    toast(e.message, true);
} }}><span className="task-icon">♢</span><span className="task-name"><b>{n.title}</b><span>{n.message}</span><small>{timeText(n.created_at)}</small></span>{!n.read_at && <i className="unread-dot"/>}</button>) : <Empty text="Không có thông báo."/>}</div></>; }
function Shell({ user, onLogout, onUser }) { const [data, setData] = useState(null), [page, setPage] = useState('dashboard'), [selectedTask, setSelectedTask] = useState(null), [drawer, setDrawer] = useState(false), [filters, setFilters] = useState({ yearId: '', campusId: user.campusId || '' }), [notes, setNotes] = useState([]), [error, setError] = useState(''), [message, setMessage] = useState(null), [online, setOnline] = useState(navigator.onLine), [password, setPassword] = useState(false); const msgTimer = useRef(); function toast(text, error = false) { clearTimeout(msgTimer.current); setMessage({ text, error }); msgTimer.current = setTimeout(() => setMessage(null), 5000); } const refresh = async () => { try {
    const b = await api('/bootstrap');
    setData(b.data);
    setError('');
}
catch (e) {
    setError(e.message);
    if (e.status === 401)
        onLogout(false);
    else
        throw e;
} }; const refreshNotes = () => api('/notifications').then(setNotes).catch(() => { }); useEffect(() => { refresh().catch(() => { }); refreshNotes(); const poll = setInterval(() => { if (navigator.onLine)
    refreshNotes(); }, 60000); const sync = () => { setOnline(navigator.onLine); if (navigator.onLine) {
    refresh().catch(() => { });
    refreshNotes();
} }; window.addEventListener('online', sync); window.addEventListener('offline', sync); return () => { clearInterval(poll); clearTimeout(msgTimer.current); window.removeEventListener('online', sync); window.removeEventListener('offline', sync); }; }, []); function navigate(k, id = null) { setPage(k); setSelectedTask(id); setDrawer(false); window.scrollTo({ top: 0 }); } const nav = (k, l) => <button key={k} className={'nav-link ' + (page === k ? 'active' : '')} onClick={() => navigate(k)}><Icon name={k}/><span>{l}</span>{k === 'notifications' && notes.some(n => !n.read_at) && <span className="nav-count">{notes.filter(n => !n.read_at).length}</span>}</button>; if (password)
    return <Password user={user} onDone={async () => { onUser(await api('/me')); setPassword(false); }} onLogout={() => setPassword(false)}/>; if (!data)
    return <main className="center-page"><div className="panel block"><h2>Đang tải dữ liệu</h2><Alert message={error}/>{error && <Button onClick={() => refresh().catch(() => { })}>Thử lại</Button>}<Button variant="secondary" onClick={() => onLogout()}>Đăng xuất</Button></div></main>; return <div className="shell"><aside className={'sidebar ' + (drawer ? 'open' : '')}><div className="brand"><img src="/icon.svg" alt=""/><div><b>SƠN TÂY HẠ</b><small>Quản lý công tác Đội</small></div><button className="mobile-close" onClick={() => setDrawer(false)} aria-label="Đóng menu">×</button></div><nav>{nav('dashboard', 'Tổng quan')}{groups.map(g => <div className="nav-group" key={g}><div className="nav-heading">{g}</div>{Object.entries(resources).filter(([k, r]) => r.group === g && !(user.role === 'MANAGER' && ['violations', 'enrollments'].includes(k)) && !(user.role === 'MEMBER' && !['years', 'campuses', 'plans', 'tasks', 'activities', 'social', 'documents'].includes(k))).map(([k, r]) => nav(k, r.label))}</div>)}<div className="nav-heading">Hệ thống</div>{nav('reports', 'Báo cáo – thống kê')}{nav('notifications', 'Thông báo')}{user.role === 'ADMIN' && <>{nav('accounts', 'Tài khoản')}{nav('audit', 'Nhật ký')}</>}</nav><div className="sidebar-footer">Liên đội Sơn Tây Hạ · v1.0</div></aside>{drawer && <div className="scrim" onClick={() => setDrawer(false)}/>}<div className="workspace"><header className="topbar"><button className="menu-toggle" aria-label="Mở menu" onClick={() => setDrawer(true)}>☰</button><div className="top-title"><b>Quản lý công tác Đội</b><small>{school}</small></div><div className="top-actions"><button className="bell" aria-label="Thông báo" onClick={() => navigate('notifications')}>♢{notes.some(n => !n.read_at) && <i />}</button><details className="profile"><summary><span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span><span className="profile-label"><b>{user.name}</b><small>{roles[user.role]}</small></span><span>⌄</span></summary><div className="profile-menu"><Button variant="ghost" onClick={() => setPassword(true)}>Đổi mật khẩu</Button><Button variant="ghost" onClick={() => onLogout()}>Đăng xuất</Button></div></details></div></header><main className="content"><div className="filterbar"><label>Năm học<select value={filters.yearId} onChange={e => setFilters({ ...filters, yearId: e.target.value })}><option value="">Tất cả năm học</option>{data.years.map(y => <option value={y.id} key={y.id}>{y.name}</option>)}</select></label><label>Phân hiệu<select value={filters.campusId} disabled={!!user.campusId} onChange={e => setFilters({ ...filters, campusId: e.target.value })}><option value="">Tất cả phân hiệu</option>{data.campuses.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}</select></label><span className={'connection ' + (!online ? 'offline' : '')}><i />{online ? 'Đang kết nối' : 'Mất kết nối'}</span></div>{!online && <div className="offline-alert">Đang ngoại tuyến. Có thể xem dữ liệu đã tải trong phiên này; lưu dữ liệu cần kết nối mạng. Không đóng trang nếu đang nhập liệu.</div>}<Alert message={error}/>{page === 'dashboard' ? <Dashboard data={data} filters={filters} user={user} onNavigate={navigate}/> : resources[page] ? <ResourcePage key={page} kind={page} data={data} user={user} filters={filters} onSaved={refresh} toast={toast} selectedTask={selectedTask} onClearTask={() => setSelectedTask(null)}/> : page === 'reports' ? <Reports data={data} filters={filters} toast={toast}/> : page === 'accounts' ? <Accounts data={data} toast={toast} onSaved={refresh}/> : page === 'audit' ? <Audit /> : <Notifications items={notes} onRefresh={refreshNotes} onNavigate={navigate} toast={toast}/>}<footer className="content-footer">{school} · Hệ thống nội bộ</footer></main></div><nav className="bottom-nav">{[['dashboard', 'Tổng quan'], ['tasks', 'Công việc'], ['notifications', 'Thông báo'], ['reports', 'Báo cáo']].map(([k, l]) => <button key={k} className={page === k ? 'active' : ''} onClick={() => navigate(k)}><Icon name={k}/><span>{l}</span></button>)}<button onClick={() => setDrawer(true)}><Icon name="menu"/><span>Menu</span></button></nav>{message && <div role="status" className={'toast ' + (message.error ? 'bad' : '')}>{message.text}<button onClick={() => setMessage(null)}>×</button></div>}</div>; }
function App() { const [user, setUser] = useState(null), [loading, setLoading] = useState(true), [error, setError] = useState(''); async function check() { setLoading(true); setError(''); try {
    setUser(await api('/me'));
}
catch (e) {
    if (e.status !== 401)
        setError('Không kết nối được máy chủ. Kiểm tra kết nối rồi thử lại.');
}
finally {
    setLoading(false);
} } useEffect(() => { check(); }, []); async function logout(remote = true) { try {
    if (remote)
        await api('/logout', { method: 'POST' });
}
catch (e) {
    setError(e.message);
    return;
} setUser(null); } if (loading)
    return <main className="center-page"><p>Đang kết nối…</p></main>; if (error && !user)
    return <main className="center-page"><div className="panel block"><Alert message={error}/><Button onClick={check}>Thử lại</Button></div></main>; if (!user)
    return <Login onLogin={setUser}/>; if (user.mustChange)
    return <Password user={user} onDone={async () => setUser(await api('/me'))} onLogout={() => logout()}/>; return <Shell key={user.id} user={user} onLogout={logout} onUser={setUser}/>; }
createRoot(document.getElementById('root')).render(<App />);
if (import.meta.env.PROD && 'serviceWorker' in navigator)
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(console.warn));

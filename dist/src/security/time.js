"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SYSTEM_TIMEZONE = void 0;
exports.formatColomboDateTime = formatColomboDateTime;
exports.nowColomboIso = nowColomboIso;
// Enforce Asia/Colombo (UTC+05:30) across all /system UI views, device logs, and audit trails.
exports.SYSTEM_TIMEZONE = 'Asia/Colombo';
/**
 * Format a Date (or ISO string) in Asia/Colombo wall-clock time for SSR tables and audit logs.
 */
function formatColomboDateTime(input) {
    if (!input)
        return '—';
    const date = input instanceof Date ? input : new Date(input);
    if (Number.isNaN(date.getTime()))
        return '—';
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: exports.SYSTEM_TIMEZONE,
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    }).formatToParts(date);
    const get = (type) => parts.find((p) => p.type === type)?.value || '';
    return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}:${get('second')} IST`;
}
/**
 * Return an ISO-like timestamp string explicitly anchored to +05:30 for JSON API metadata.
 */
function nowColomboIso(date = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: exports.SYSTEM_TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    }).formatToParts(date);
    const get = (type) => parts.find((p) => p.type === type)?.value || '';
    return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}:${get('second')}+05:30`;
}

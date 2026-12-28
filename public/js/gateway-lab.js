(function () {
  const logList = document.getElementById('gw-log-list');
  const downTours = document.getElementById('sim-down-tours');
  const remapTours = document.getElementById('sim-remap-tours');
  const simLatency = document.getElementById('sim-latency');

  async function runTest(endpoint) {
    const headers = {};
    if (downTours?.checked) headers['x-gw-sim-down'] = 'tours';
    if (remapTours?.checked) headers['x-gw-sim-remap'] = 'tours=tours-v2-relocated';
    if (simLatency?.checked) headers['x-gw-sim-latency'] = '180';

    const res = await fetch(endpoint, { headers });
    const json = await res.json();

    const row = document.createElement('div');
    row.className = 'surface-elevated rounded-xl p-3.5 space-y-1';
    const ok = res.ok && json.success;
    row.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="${ok ? 'text-emerald-400' : 'text-red-400'} font-semibold">${res.status} ${endpoint}</span>
        <span class="text-muted-theme">${json.meta?.gatewayLatencyMs ?? '-'}ms</span>
      </div>
      <div class="text-muted-theme">
        requestId: ${json.meta?.requestId || '-'} · source: ${json.meta?.source || '-'} · instance: ${json.meta?.gatewayInstanceId || '-'}
      </div>
      ${json.meta?.routedTarget ? `<div class="text-[#d4b26a]">routedTarget: ${json.meta.routedTarget}</div>` : ''}
      ${json.error ? `<div class="text-red-300">error: ${json.error}</div>` : ''}
    `;

    if (logList) {
      if (logList.querySelector('p')) logList.innerHTML = '';
      logList.prepend(row);
    }
  }

  document.querySelectorAll('.gw-test-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      runTest(btn.getAttribute('data-gw-test'));
    });
  });

  document.getElementById('gw-clear-log')?.addEventListener('click', () => {
    if (logList) logList.innerHTML = '<p class="text-muted-theme">Log cleared.</p>';
  });
})();

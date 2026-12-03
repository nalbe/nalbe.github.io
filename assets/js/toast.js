export function showToast(text, ms = 2600) {
    let host = document.querySelector('.toast');
    if (!host) {
        host = document.createElement('div');
        host.className = 'toast';
        host.setAttribute('role', 'status');
        document.body.appendChild(host);
    }
    host.textContent = text;
    host.dataset.on = '1';
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => { host.dataset.on = '0'; }, ms);
}

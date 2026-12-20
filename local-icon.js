(() => {
  if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) {
    location.replace('./');
    return;
  }
  const png = Uint8Array.from(atob(document.currentScript.dataset.png), c => c.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([png], { type: 'image/png' }));
  for (const rel of ['apple-touch-icon','icon']) {
    const link = document.createElement('link');
    link.rel = rel;
    link.type = 'image/png';
    link.setAttribute('sizes','180x180');
    link.href = url;
    document.head.append(link);
  }
  document.addEventListener('DOMContentLoaded', () => {
    const icon = document.querySelector('#brick');
    const status = document.querySelector('#status');
    icon.onload = () => status.textContent = '本机图标已生成';
    icon.onerror = () => status.textContent = '图标加载失败，请退出';
    icon.src = url;
  });
})();
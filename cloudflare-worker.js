addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request));
});

async function handleRequest(request) {
  const url = new URL(request.url);
  const path = url.pathname;

  // Map ieeepsbdc.org/member/ to GitHub Pages
  const members = ['tabil', 'nasrin', 'shirin', 'moynul'];

  for (const member of members) {
    if (path === '/' + member || path === '/' + member + '/') {
      const ghUrl = 'https://tabil11.github.io/ieeepsbdc-members/' + member + '/index.html';
      const response = await fetch(ghUrl);
      const html = await response.text();
      return new Response(html, {
        headers: {
          'content-type': 'text/html;charset=UTF-8',
          'cache-control': 'public, max-age=3600'
        }
      });
    }
  }

  // Serve shared assets (CSS, JS)
  if (path === '/style.css' || path === '/profile.js') {
    const ghUrl = 'https://tabil11.github.io/ieeepsbdc-members' + path;
    const response = await fetch(ghUrl);
    const body = await response.text();
    const ct = path.endsWith('.css') ? 'text/css' : 'application/javascript';
    return new Response(body, {
      headers: { 'content-type': ct + ';charset=UTF-8', 'cache-control': 'public, max-age=3600' }
    });
  }

  // Fallback: pass through to origin (WordPress)
  return fetch(request);
}

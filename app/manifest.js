// The install manifest: name, colours and icons when the site is added to a phone's home screen.
export default function manifest() {
  return {
    name: 'Showcaseme for Business',
    short_name: 'Showcaseme for Business',
    description: "A website for a local shop, made on one phone call, in the owner's own language.",
    start_url: '/',
    display: 'standalone',
    background_color: '#f5f4f0',
    theme_color: '#5a3fd1',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}

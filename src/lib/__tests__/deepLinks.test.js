import pkg from '../../../package.json';

// The build writes asset addresses as `${homepage}/static/...`. A relative homepage makes the
// browser look for them next to the page, so any address with two parts loads HTML as a script.
test.each(['/', '/tests', '/tests/ft_abc', '/edit/12'])('%s loads its scripts from the site root', (path) => {
  const asset = `${pkg.homepage.replace(/\/$/, '')}/static/js/main.js`;
  expect(new URL(asset, `https://app.example${path}`).pathname).toBe('/static/js/main.js');
});

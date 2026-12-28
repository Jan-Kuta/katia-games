// Adresy odkazů. Dokud je některá prázdná, její odkaz se na stránce neukáže.
const LINKS = {
  github: '', // https://github.com/<uživatel>/<repozitář>
  coffee: '', // https://buymeacoffee.com/<uživatel>
};

for (const [id, url] of Object.entries(LINKS)) {
  if (!url) continue;
  const link = document.querySelector(`[data-link="${id}"]`);
  link.href = url;
  link.hidden = false;
  const section = document.querySelector(`[data-needs="${id}"]`);
  if (section) section.hidden = false;
}

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const homepageRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const examples = [
  ['thumbnails', [['thumbnailsHtml', 'thumbnails-page.html'], ['thumbnailsTs', 'thumbnails-page.ts']]],
  ['main-view-layout', [['mainViewLayoutHtml', 'main-view-layout-page.html'], ['mainViewLayoutTs', 'main-view-layout-page.ts']]],
  ['patient-appointments', [['patientAppointmentsHtml', 'patient-appointments-page.html'], ['patientAppointmentsTs', 'patient-appointments-page.ts']]],
  ['table-workspace', [['tableWorkspaceHtml', 'table-workspace-page.html'], ['tableWorkspaceTs', 'table-workspace-page.ts']]],
  ['patient-records', [['patientRecordsHtml', 'patient-records-page.html'], ['patientRecordsTs', 'patient-records-page.ts']]],
  ['settings', [['settingsHtml', 'settings-page.html'], ['settingsTs', 'settings-page.ts']]],
  ['user-registration', [
    ['userRegistrationPageHtml', 'user-registration-page.html'],
    ['userRegistrationPageTs', 'user-registration-page.ts'],
    ['userRegistrationFormHtml', 'user-registration-form.html'],
    ['userRegistrationFormTs', 'user-registration-form.ts'],
  ]],
  ['notifications', [
    ['notificationsHtml', 'notifications-page.html'],
    ['notificationsTs', 'notifications-page.ts'],
  ]],
  ['pdf-reader', [
    ['pdfReaderHtml', 'pdf-reader-page.html'],
    ['pdfReaderTs', 'pdf-reader-page.ts'],
  ]],
  ['calendar-workspace', [
    ['calendarWorkspaceHtml', 'calendar-workspace-page.html'],
    ['calendarWorkspaceTs', 'calendar-workspace-page.ts'],
  ]],
  ['mail-workspace', [
    ['mailWorkspaceHtml', 'mail-workspace-page.html'],
    ['mailWorkspaceTs', 'mail-workspace-page.ts'],
  ]],
  ['case-studies/vpshoster', [
    ['vpsServersHtml', 'servers-page.html'],
    ['vpsServersTs', 'servers-page.ts'],
    ['vpsCreateHtml', 'create-server-page.html'],
    ['vpsCreateTs', 'create-server-page.ts'],
    ['vpsStoreTs', 'vps-store.ts'],
  ]],
  ['case-studies/cloudhoster', [
    ['cloudHomeHtml', 'home-page.html'],
    ['cloudHomeTs', 'home-page.ts'],
    ['cloudDatabasesHtml', 'databases-page.html'],
    ['cloudDatabasesTs', 'databases-page.ts'],
    ['cloudCreateHtml', 'create-database-page.html'],
    ['cloudCreateTs', 'create-database-page.ts'],
    ['cloudDetailHtml', 'database-detail-page.html'],
    ['cloudDetailTs', 'database-detail-page.ts'],
    ['cloudBillingHtml', 'billing-page.html'],
    ['cloudBillingTs', 'billing-page.ts'],
    ['cloudStoreTs', 'cloudhoster-store.ts'],
  ]],
  ['error-pages', [
    ['errorPagesExampleHtml', 'error-pages-example-page.html'],
    ['errorPagesExampleTs', 'error-pages-example-page.ts'],
    ['notFoundHtml', 'not-found-page.html'],
    ['notFoundTs', 'not-found-page.ts'],
    ['serverErrorHtml', 'server-error-page.html'],
    ['serverErrorTs', 'server-error-page.ts'],
  ]],
];

for (const [directory, files] of examples) {
  const exampleDir = join(homepageRoot, 'src/app/examples', directory);
  const output = '// Generated from the editable example files. Run npm run examples:sync after changing them.\n' +
    files.map(([name, filename]) =>
      `export const ${name} = ${JSON.stringify(readFileSync(join(exampleDir, filename), 'utf8'))};\n`
    ).join('');
  const outputPath = join(exampleDir, 'source-code.generated.ts');
  const current = (() => { try { return readFileSync(outputPath, 'utf8'); } catch { return ''; } })();
  if (process.argv.includes('--check')) {
    if (current !== output) {
      console.error(`Example source blocks are stale in ${directory}. Run npm run examples:sync in homepage/.`);
      process.exitCode = 1;
    } else {
      console.log(`Example source blocks match the editable files in ${directory}.`);
    }
  } else if (current !== output) {
    writeFileSync(outputPath, output);
    console.log(`Updated example source blocks in ${directory}.`);
  }
}

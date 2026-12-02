import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const map = JSON.parse(readFileSync(resolve(root, 'design/component-map.json'), 'utf8'));
const buttonVariants = JSON.parse(readFileSync(resolve(root, 'design/button-variants.json'), 'utf8'));
const switchVariants = JSON.parse(readFileSync(resolve(root, 'design/switch-variants.json'), 'utf8'));
const inputVariants = JSON.parse(readFileSync(resolve(root, 'design/input-variants.json'), 'utf8'));
const numberInputVariants = JSON.parse(readFileSync(resolve(root, 'design/number-input-variants.json'), 'utf8'));
const textareaVariants = JSON.parse(readFileSync(resolve(root, 'design/textarea-variants.json'), 'utf8'));
const rangeSliderVariants = JSON.parse(readFileSync(resolve(root, 'design/range-slider-variants.json'), 'utf8'));
const dateInputVariants = JSON.parse(readFileSync(resolve(root, 'design/date-input-variants.json'), 'utf8'));
const imageInputVariants = JSON.parse(readFileSync(resolve(root, 'design/image-input-variants.json'), 'utf8'));
const dropdownVariants = JSON.parse(readFileSync(resolve(root, 'design/dropdown-variants.json'), 'utf8'));
const breadcrumbsVariants = JSON.parse(readFileSync(resolve(root, 'design/breadcrumbs-variants.json'), 'utf8'));
const badgeVariants = JSON.parse(readFileSync(resolve(root, 'design/badge-variants.json'), 'utf8'));
const checkboxVariants = JSON.parse(readFileSync(resolve(root, 'design/checkbox-variants.json'), 'utf8'));
const radioGroupVariants = JSON.parse(readFileSync(resolve(root, 'design/radio-group-variants.json'), 'utf8'));
const ratingVariants = JSON.parse(readFileSync(resolve(root, 'design/rating-variants.json'), 'utf8'));
const tableVariants = JSON.parse(readFileSync(resolve(root, 'design/table-variants.json'), 'utf8'));
const selectVariants = JSON.parse(readFileSync(resolve(root, 'design/select-variants.json'), 'utf8'));
const listboxContract = JSON.parse(readFileSync(resolve(root, 'design/listbox-contract.json'), 'utf8'));
const tabsContract = JSON.parse(readFileSync(resolve(root, 'design/tabs-contract.json'), 'utf8'));
const statusIconVariants = JSON.parse(readFileSync(resolve(root, 'design/status-icon-variants.json'), 'utf8'));
const expandableContract = JSON.parse(readFileSync(resolve(root, 'design/expandable-contract.json'), 'utf8'));
const monthCalendarContract = JSON.parse(readFileSync(resolve(root, 'design/month-calendar-contract.json'), 'utf8'));
const phoneVariants = JSON.parse(readFileSync(resolve(root, 'design/input-phone-variants.json'), 'utf8'));
const alertContract = JSON.parse(readFileSync(resolve(root, 'design/alert-contract.json'), 'utf8'));
const notificationHostContract = JSON.parse(readFileSync(resolve(root, 'design/notification-host-contract.json'), 'utf8'));
const linkVariants = JSON.parse(readFileSync(resolve(root, 'design/link-variants.json'), 'utf8'));
const cardVariants = JSON.parse(readFileSync(resolve(root, 'design/card-variants.json'), 'utf8'));
const codeBlockVariants = JSON.parse(readFileSync(resolve(root, 'design/code-block-variants.json'), 'utf8'));
const modalVariants = JSON.parse(readFileSync(resolve(root, 'design/modal-variants.json'), 'utf8'));
const actionGroupVariants = JSON.parse(readFileSync(resolve(root, 'design/action-group-variants.json'), 'utf8'));
const progressVariants = JSON.parse(readFileSync(resolve(root, 'design/progress-variants.json'), 'utf8'));
const errorPageVariants = JSON.parse(readFileSync(resolve(root, 'design/error-page-variants.json'), 'utf8'));
const typographyComponents = JSON.parse(readFileSync(resolve(root, 'design/typography-components.json'), 'utf8'));
const variantSelectors = new Set((map.variantSelectorMappings ?? []).map(entry => entry.angularSelector.slice(5)));
const source = resolve(root, 'angular/projects/goodui/src/lib');
const selectors = new Set(readdirSync(source).filter(name => name.endsWith('.ts'))
  .flatMap(name => [...readFileSync(resolve(source, name), 'utf8').matchAll(/selector:\s*'good-([a-z0-9-]+)'/g)].map(match => match[1])));
if (numberInputVariants.family !== 'goodui.number-input' || numberInputVariants.selector !== 'good-number-input' ||
    numberInputVariants.page !== '27 Number Inputs' || !/^[0-9a-f-]{36}$/.test(numberInputVariants.containerId)) {
  throw new Error('Invalid Number Input registry.');
}
const numberKeys = new Set();
const numberIds = new Set();
for (const entry of numberInputVariants.variants) {
  const key = ['size', 'status', 'icon'].map(axis => {
    if (!numberInputVariants.axes[axis].includes(entry[axis])) throw new Error(`Unknown Number Input ${axis}: ${entry[axis]}`);
    return entry[axis];
  }).join('/');
  if (numberKeys.has(key) || numberIds.has(entry.id) || !/^[0-9a-f-]{36}$/.test(entry.id)) throw new Error(`Invalid Number Input variant: ${key}`);
  numberKeys.add(key); numberIds.add(entry.id);
}
for (const size of numberInputVariants.axes.size) for (const status of numberInputVariants.axes.status) for (const icon of numberInputVariants.axes.icon) {
  if (!numberKeys.has(`${size}/${status}/${icon}`)) throw new Error(`Missing Number Input variant: ${size}/${status}/${icon}`);
}
if (map.componentMappings.find(entry => entry.penpotName === 'goodui.number-input')?.penpotId !==
    numberInputVariants.variants.find(entry => entry.size === 'default' && entry.status === 'default' && entry.icon === 'no')?.id) {
  throw new Error('Number Input mapping does not point to its default variant.');
}
if (textareaVariants.family !== 'goodui.textarea' || textareaVariants.selector !== 'good-textarea' ||
    textareaVariants.page !== '34 Textareas' || !/^[0-9a-f-]{36}$/.test(textareaVariants.containerId)) {
  throw new Error('Invalid Textarea registry.');
}
const textareaKeys = new Set();
const textareaIds = new Set();
for (const entry of textareaVariants.variants) {
  const key = ['size', 'status'].map(axis => {
    if (!textareaVariants.axes[axis].includes(entry[axis])) throw new Error(`Unknown Textarea ${axis}: ${entry[axis]}`);
    return entry[axis];
  }).join('/');
  if (textareaKeys.has(key) || textareaIds.has(entry.id) || !/^[0-9a-f-]{36}$/.test(entry.id)) throw new Error(`Invalid Textarea variant: ${key}`);
  textareaKeys.add(key); textareaIds.add(entry.id);
}
for (const size of textareaVariants.axes.size) for (const status of textareaVariants.axes.status) {
  if (!textareaKeys.has(`${size}/${status}`)) throw new Error(`Missing Textarea variant: ${size}/${status}`);
}
if (map.componentMappings.find(entry => entry.penpotName === 'goodui.textarea')?.penpotId !==
    textareaVariants.variants.find(entry => entry.size === 'default' && entry.status === 'default')?.id) {
  throw new Error('Textarea mapping does not point to its default variant.');
}
if (rangeSliderVariants.family !== 'goodui.range-slider' || rangeSliderVariants.selector !== 'good-range-slider' ||
    rangeSliderVariants.page !== '33 Range Sliders' || !/^[0-9a-f-]{36}$/.test(rangeSliderVariants.containerId)) {
  throw new Error('Invalid Range Slider registry.');
}
const rangeKeys = new Set();
const rangeIds = new Set();
for (const entry of rangeSliderVariants.variants) {
  const key = ['mode', 'size', 'status'].map(axis => {
    if (!rangeSliderVariants.axes[axis].includes(entry[axis])) throw new Error(`Unknown Range Slider ${axis}: ${entry[axis]}`);
    return entry[axis];
  }).join('/');
  if (rangeKeys.has(key) || rangeIds.has(entry.id) || !/^[0-9a-f-]{36}$/.test(entry.id)) throw new Error(`Invalid Range Slider variant: ${key}`);
  rangeKeys.add(key); rangeIds.add(entry.id);
}
for (const mode of rangeSliderVariants.axes.mode) for (const size of rangeSliderVariants.axes.size) for (const status of rangeSliderVariants.axes.status) {
  if (!rangeKeys.has(`${mode}/${size}/${status}`)) throw new Error(`Missing Range Slider variant: ${mode}/${size}/${status}`);
}
if (map.componentMappings.find(entry => entry.penpotName === 'goodui.range-slider')?.penpotId !==
    rangeSliderVariants.variants.find(entry => entry.mode === 'single' && entry.size === 'default' && entry.status === 'default')?.id) {
  throw new Error('Range Slider mapping does not point to its default variant.');
}
if (errorPageVariants.family !== 'goodui.error-page' || errorPageVariants.selector !== 'good-error-page' ||
    errorPageVariants.page !== '26 Error Pages' || !/^[0-9a-f-]{36}$/.test(errorPageVariants.containerId) ||
    errorPageVariants.variants.length !== 2 ||
    new Set(errorPageVariants.variants.map(entry => entry.status)).size !== 2 ||
    errorPageVariants.variants.some(entry => !errorPageVariants.axes.status.includes(entry.status) ||
      !/^[0-9a-f-]{36}$/.test(entry.id) ||
      map.componentMappings.find(mapping => mapping.penpotName === `goodui.error-page.${entry.status}`)?.penpotId !== entry.id)) {
  throw new Error('Invalid Error Page variant mapping.');
}
if (readFileSync(resolve(source, 'form.ts'), 'utf8').includes("selector: 'form[goodForm]'")) selectors.add('form');
for (const [contract, family, selector, page, axes] of [
  [alertContract, 'goodui.alert', 'good-alert', '21 Alerts', ['tone', 'appearance', 'size']],
  [notificationHostContract, 'goodui.notification-host', 'good-notification-host', '21 Alerts', ['placement', 'state']],
]) {
  if (contract.family !== family || contract.selector !== selector || contract.page !== page || contract.penpotStatus !== 'published' ||
      !/^[0-9a-f-]{36}$/.test(contract.variantContainerId ?? '')) throw new Error(`Invalid published ${family} contract.`);
  const keys = new Set(); const ids = new Set();
  for (const entry of contract.variants) {
    const key = axes.map(axis => {
      if (!contract.axes[axis].includes(entry[axis])) throw new Error(`Unknown ${family} ${axis}: ${entry[axis]}`);
      return entry[axis];
    }).join('/');
    if (keys.has(key) || ids.has(entry.id) || !/^[0-9a-f-]{36}$/.test(entry.id)) throw new Error(`Invalid ${family} variant: ${key}`);
    keys.add(key); ids.add(entry.id);
  }
  const expected = axes.reduce((n, axis) => n * contract.axes[axis].length, 1);
  if (keys.size !== expected) throw new Error(`Incomplete ${family} variant matrix.`);
  if (!map.componentMappings.some(entry => entry.penpotName === family && ids.has(entry.penpotId) && entry.angularSelector === selector))
    throw new Error(`Missing ${family} direct mapping.`);
}
if (alertContract.composition?.id !== map.componentMappings.find(entry => entry.penpotName === 'goodui.alert-composition.actions-dismissible')?.penpotId ||
    alertContract.composition.owner !== 'good-alert') throw new Error('Alert action composition is not mapped.');
if (progressVariants.family !== 'goodui.progress' || progressVariants.selector !== 'good-progress' || progressVariants.page !== '24 Progress' ||
    !/^[0-9a-f-]{36}$/.test(progressVariants.containerId ?? '')) throw new Error('Invalid Progress registry.');
const progressKeys = new Set();
const progressIds = new Set();
for (const entry of progressVariants.variants) {
  const key = ['mode', 'appearance', 'size'].map(axis => {
    if (!progressVariants.axes[axis].includes(entry[axis])) throw new Error(`Unknown Progress ${axis}: ${entry[axis]}`);
    return entry[axis];
  }).join('/');
  if (progressKeys.has(key) || progressIds.has(entry.id) || !/^[0-9a-f-]{36}$/.test(entry.id)) throw new Error(`Invalid Progress variant: ${key}`);
  progressKeys.add(key); progressIds.add(entry.id);
}
if (progressKeys.size !== 18) throw new Error('Incomplete Progress variant matrix.');
const progressDefault = progressVariants.variants.find(entry => entry.mode === 'determinate' && entry.appearance === 'solid' && entry.size === 'default');
if (map.componentMappings.find(entry => entry.penpotName === 'goodui.progress')?.penpotId !== progressDefault?.id ||
    map.componentMappings.find(entry => entry.penpotName === 'goodui.alert-composition.progress')?.penpotId !== progressVariants.alertComposition.id)
  throw new Error('Progress Penpot mapping does not match the published default and Alert composition.');
if (selectVariants.family !== 'goodui.select' || selectVariants.selector !== 'good-select' || selectVariants.page !== '17 Selects' || !selectVariants.containerId) throw new Error('Invalid Select registry.');
if (selectVariants.country?.family !== 'goodui.select-country' || selectVariants.country?.selector !== 'good-select-country' || !selectVariants.country.containerId) throw new Error('Invalid Country Select registry.');
const checkSelectVariants = (entries, sizes, states, name) => {
  const keys = new Set();
  const ids = new Set();
  for (const entry of entries) {
    const key = `${entry.size}/${entry.state}`;
    if (!/^[0-9a-f-]{36}$/.test(entry.id) || ids.has(entry.id) || !sizes.includes(entry.size) || !states.includes(entry.state) || keys.has(key)) throw new Error(`Invalid ${name} variant: ${key}`);
    ids.add(entry.id); keys.add(key);
  }
  for (const size of sizes) for (const state of states) if (!keys.has(`${size}/${state}`)) throw new Error(`Missing ${name} variant: ${size}/${state}`);
};
checkSelectVariants(selectVariants.variants, selectVariants.axes.size, selectVariants.axes.state, 'Select');
checkSelectVariants(selectVariants.country.variants, selectVariants.country.axes.size, selectVariants.country.axes.state, 'Country Select');
if (phoneVariants.family !== 'goodui.input-phone' || phoneVariants.selector !== 'good-input-phone' || phoneVariants.page !== '18 Phone Inputs' || !phoneVariants.containerId) throw new Error('Invalid Phone Input registry.');
checkSelectVariants(phoneVariants.variants, phoneVariants.axes.size, phoneVariants.axes.state, 'Phone Input');
const phoneCountryPart = phoneVariants.parts.find(part => part.family === 'goodui.phone-country');
if (!phoneCountryPart?.containerId || phoneCountryPart.owner !== 'good-input-phone' || phoneCountryPart.variants.length !== 3 ||
  new Set(phoneCountryPart.variants.map(entry => entry.size)).size !== 3 ||
  phoneCountryPart.variants.some(entry => !phoneCountryPart.axes.size.includes(entry.size) || !/^[0-9a-f-]{36}$/.test(entry.id))) throw new Error('Invalid Phone country selector variants.');
if (!map.componentMappings.some(entry => entry.penpotName === 'goodui.input-phone' && entry.penpotId === phoneVariants.variants.find(v => v.size === 'default' && v.state === 'empty')?.id) ||
  !map.componentMappings.some(entry => entry.penpotName === 'goodui.phone-country' && entry.penpotId === phoneCountryPart.variants.find(v => v.size === 'default')?.id)) throw new Error('Phone Input family mapping points to the wrong Penpot variants.');
const selectOption = selectVariants.parts.find(part => part.family === 'goodui.select-option');
const selectPanel = selectVariants.parts.find(part => part.family === 'goodui.select-panel');
if (!selectOption?.containerId || !selectPanel?.componentId || selectOption.owner !== 'good-select' || selectPanel.owner !== 'good-select') throw new Error('Missing Select visual parts.');
if (new Set(selectOption.variants.map(entry => entry.state)).size !== selectOption.axes.state.length || selectOption.variants.some(entry => !selectOption.axes.state.includes(entry.state) || !/^[0-9a-f-]{36}$/.test(entry.id))) throw new Error('Invalid Select option states.');
if (listboxContract.family !== 'goodui.listbox' || listboxContract.selector !== 'good-listbox' || listboxContract.page !== '28 Listboxes' ||
    !/^[0-9a-f-]{36}$/.test(listboxContract.pageId) || listboxContract.publishedStates.length !== 4 ||
    new Set(listboxContract.publishedStates.map(entry => entry.id)).size !== 4 ||
    new Set(listboxContract.publishedStates.map(entry => entry.name)).size !== 4 ||
    listboxContract.publishedStates.some(entry =>
      !/^[0-9a-f-]{36}$/.test(entry.id) || !['none', 'single', 'multiple'].includes(entry.selectionMode) ||
      !['highlight', 'checkbox'].includes(entry.appearance) ||
      map.componentMappings.find(mapping => mapping.penpotName === entry.name)?.penpotId !== entry.id)) {
  throw new Error('Invalid Listbox design contract or Penpot mapping.');
}
if (tabsContract.page !== '29 Tabs' || !/^[0-9a-f-]{36}$/.test(tabsContract.pageId) ||
    tabsContract.families.length !== 8 || new Set(tabsContract.families.map(entry => entry.id)).size !== 8 ||
    tabsContract.families.some(entry => !/^[0-9a-f-]{36}$/.test(entry.id) ||
      map.componentMappings.find(mapping => mapping.penpotName === entry.name)?.penpotId !== entry.id ||
      map.componentMappings.find(mapping => mapping.penpotName === entry.name)?.angularSelector !== entry.selector)) {
  throw new Error('Invalid Tabs design contract or Penpot mapping.');
}
if (statusIconVariants.page !== '30 Status Icons' || statusIconVariants.family !== 'goodui.status-icon' ||
    statusIconVariants.selector !== 'good-status-icon' || statusIconVariants.penpotStatus !== 'published' ||
    !/^[0-9a-f-]{36}$/.test(statusIconVariants.pageId) ||
    !/^[0-9a-f-]{36}$/.test(statusIconVariants.variantContainerId) ||
    !/^[0-9a-f-]{36}$/.test(statusIconVariants.sizeSpecimenBoardId)) throw new Error('Invalid StatusIcon design contract.');
const statusKeys = new Set(), statusIds = new Set();
for (const variant of statusIconVariants.variants) {
  const key = `${variant.status}/${variant.appearance}`;
  if (!statusIconVariants.axes.status.includes(variant.status) ||
      !statusIconVariants.axes.appearance.includes(variant.appearance) ||
      statusKeys.has(key) || statusIds.has(variant.id) || !/^[0-9a-f-]{36}$/.test(variant.id) ||
      !map.componentMappings.some(entry => entry.penpotName === `goodui.status-icon.${variant.status}.${variant.appearance}` &&
        entry.penpotId === variant.id && entry.angularSelector === 'good-status-icon' && entry.state === `${variant.status}.${variant.appearance}`)) {
    throw new Error(`Invalid StatusIcon variant: ${key}`);
  }
  statusKeys.add(key); statusIds.add(variant.id);
}
for (const status of statusIconVariants.axes.status) for (const appearance of statusIconVariants.axes.appearance) {
  if (!statusKeys.has(`${status}/${appearance}`)) throw new Error(`Missing StatusIcon variant: ${status}/${appearance}`);
}
if (expandableContract.page !== '31 Expandables' || expandableContract.family !== 'goodui.expandable' ||
    expandableContract.selector !== 'good-expandable' || !/^[0-9a-f-]{36}$/.test(expandableContract.pageId) ||
    !/^[0-9a-f-]{36}$/.test(expandableContract.containerId) ||
    !/^[0-9a-f-]{36}$/.test(expandableContract.disabledSpecimenId)) throw new Error('Invalid Expandable design contract.');
const expandableKeys = new Set(), expandableIds = new Set();
for (const variant of expandableContract.variants) {
  const key = `${variant.icon}/${variant.state}`;
  if (!expandableContract.axes.icon.includes(variant.icon) || !expandableContract.axes.state.includes(variant.state) ||
      expandableKeys.has(key) || expandableIds.has(variant.id) || !/^[0-9a-f-]{36}$/.test(variant.id) ||
      !map.componentMappings.some(entry => entry.penpotName === `goodui.expandable.${variant.icon}.${variant.state}` &&
        entry.penpotId === variant.id && entry.angularSelector === 'good-expandable' && entry.state === `${variant.icon}.${variant.state}`)) {
    throw new Error(`Invalid Expandable variant: ${key}`);
  }
  expandableKeys.add(key); expandableIds.add(variant.id);
}
for (const icon of expandableContract.axes.icon) for (const state of expandableContract.axes.state) {
  if (!expandableKeys.has(`${icon}/${state}`)) throw new Error(`Missing Expandable variant: ${icon}/${state}`);
}
const direct = new Set(map.directFamilies);
const selectorOverrides = map.angularSelectorOverrides ?? {};
const selectorForFamily = family => selectorOverrides[family] ?? `good-${family}`;
for (const [family, selector] of Object.entries(selectorOverrides)) {
  if (!direct.has(family) || !/^good-[a-z0-9-]+$/.test(selector) || !selectors.has(selector.slice(5))) throw new Error(`Invalid selector override for ${family}`);
}
if (new Set([...direct].map(selectorForFamily)).size !== direct.size) throw new Error('Duplicate direct Angular selector mapping.');

if (monthCalendarContract.family !== 'goodui.month-calendar' || monthCalendarContract.selector !== 'good-month-calendar' ||
    monthCalendarContract.page !== '32 Month Calendars' || monthCalendarContract.penpotStatus !== 'published' ||
    !/^[0-9a-f-]{36}$/.test(monthCalendarContract.pageId) ||
    !/^[0-9a-f-]{36}$/.test(monthCalendarContract.variantContainerId) ||
    monthCalendarContract.axes.selection.join('/') !== 'day/week' || monthCalendarContract.variants.length !== 2 ||
    monthCalendarContract.variants.some(entry => !monthCalendarContract.axes.selection.includes(entry.selection) ||
      !/^[0-9a-f-]{36}$/.test(entry.id) || !/^[0-9a-f-]{36}$/.test(entry.mainShapeId) ||
      map.componentMappings.find(mapping => mapping.penpotName === `goodui.month-calendar.${entry.selection}`)?.penpotId !== entry.id) ||
    new Set(monthCalendarContract.variants.map(entry => entry.id)).size !== 2) {
  throw new Error('Invalid Month Calendar design contract or Penpot mapping.');
}
const internal = Object.keys(map.internalParts);
const pending = new Set(map.pendingPenpotFamilies ?? []);
const pendingContracts = map.pendingContracts ?? {};
for (const family of pending) {
  const path = pendingContracts[family];
  if (!path?.startsWith('design/') || !path.endsWith('.json')) throw new Error(`Missing pending design contract: ${family}`);
  const contract = JSON.parse(readFileSync(resolve(root, path), 'utf8'));
  if (contract.family !== `goodui.${family}` || contract.selector !== `good-${family}` ||
      !['pending-plugin-connection', 'pending-variant-publication'].includes(contract.penpotStatus) || contract.publishedIds?.length) {
    throw new Error(`Invalid pending design contract: ${family}`);
  }
}
for (const family of Object.keys(pendingContracts)) if (!pending.has(family)) throw new Error(`Unexpected pending design contract: ${family}`);
const names = [...direct, ...internal, ...pending];
if (new Set(names).size !== names.length) throw new Error('A Penpot family is mapped twice.');
if (!/^[0-9a-f-]{36}$/.test(map.penpotFileId ?? '')) throw new Error('Missing Penpot file ID in component map.');
if (!Array.isArray(map.componentMappings) || !map.componentMappings.length) throw new Error('Missing concrete Penpot to Angular mappings.');
if (ratingVariants.family !== 'goodui.rating' || ratingVariants.selector !== 'good-rating' || ratingVariants.page !== '15 Ratings' || !/^[0-9a-f-]{36}$/.test(ratingVariants.containerId)) throw new Error('Invalid Rating registry.');
const ratingIds = new Set();
const ratingKeys = new Set();
for (const entry of ratingVariants.variants) {
  if (!/^[0-9a-f-]{36}$/.test(entry.id) || ratingIds.has(entry.id)) throw new Error('Duplicate or missing Rating Penpot ID.');
  ratingIds.add(entry.id);
  const key = ['icon', 'size', 'value', 'status'].map(axis => {
    if (!ratingVariants.axes[axis].includes(entry[axis])) throw new Error(`Unknown Rating ${axis}: ${entry[axis]}`);
    return entry[axis];
  }).join('/');
  if (ratingKeys.has(key)) throw new Error(`Duplicate Rating variant: ${key}`);
  ratingKeys.add(key);
}
for (const icon of ratingVariants.axes.icon) for (const size of ratingVariants.axes.size) for (const value of ratingVariants.axes.value) for (const status of ratingVariants.axes.status) {
  if (!ratingKeys.has(`${icon}/${size}/${value}/${status}`)) throw new Error(`Missing Rating variant: ${icon}/${size}/${value}/${status}`);
}
if (tableVariants.family !== 'goodui.table' || tableVariants.selector !== 'good-table' || tableVariants.page !== '16 Tables' || !/^[0-9a-f-]{36}$/.test(tableVariants.containerId)) throw new Error('Invalid Table registry.');
const tableIds = new Set();
const tableKeys = new Set();
for (const entry of tableVariants.variants) {
  if (!/^[0-9a-f-]{36}$/.test(entry.id) || tableIds.has(entry.id)) throw new Error('Duplicate or missing Table Penpot ID.');
  tableIds.add(entry.id);
  if (!tableVariants.axes.style.includes(entry.style) || !tableVariants.axes.state.includes(entry.state)) throw new Error(`Unknown Table variant: ${entry.style}/${entry.state}`);
  const key = `${entry.style}/${entry.state}`;
  if (tableKeys.has(key)) throw new Error(`Duplicate Table variant: ${key}`);
  tableKeys.add(key);
}
for (const style of tableVariants.axes.style) for (const state of tableVariants.axes.state) {
  if (!tableKeys.has(`${style}/${state}`)) throw new Error(`Missing Table variant: ${style}/${state}`);
}
if (!map.componentMappings.some(entry => entry.penpotName === 'goodui.table' && entry.penpotId === tableVariants.variants.find(v => v.style === 'default' && v.state === 'populated')?.id)) throw new Error('Table family mapping does not point to the default populated variant.');
const mappedNames = new Set();
const mappedIds = new Set();
for (const entry of map.componentMappings) {
  if (!entry.penpotName?.startsWith('goodui.') || !/^[0-9a-f-]{36}$/.test(entry.penpotId ?? '')) throw new Error(`Invalid Penpot component mapping: ${entry.penpotName}`);
  if (mappedNames.has(entry.penpotName) || mappedIds.has(entry.penpotId)) throw new Error(`Duplicate Penpot component mapping: ${entry.penpotName}`);
  mappedNames.add(entry.penpotName);
  mappedIds.add(entry.penpotId);
  const family = names.filter(name => entry.penpotName === `goodui.${name}` || entry.penpotName.startsWith(`goodui.${name}.`))
    .sort((left, right) => right.length - left.length)[0];
  if (!family) throw new Error(`Unmapped Penpot family: ${entry.penpotName}`);
  const owner = map.internalParts[family];
  if (entry.angularSelector !== (family === 'form' ? 'form[goodForm]' : selectorForFamily(owner ?? family)) || entry.kind !== (owner ? 'internal-part' : 'component') ||
      (owner ? entry.owner !== `goodui.${owner}` : 'owner' in entry)) throw new Error(`Invalid Angular mapping for ${entry.penpotName}`);
  const state = entry.penpotName === `goodui.${family}` ? null : entry.penpotName.slice(`goodui.${family}.`.length);
  if (entry.state !== state) throw new Error(`Invalid state mapping for ${entry.penpotName}`);
}
for (const family of [...direct, ...internal]) {
  if (![...mappedNames].some(name => name === `goodui.${family}` || name.startsWith(`goodui.${family}.`))) throw new Error(`No concrete Penpot component for goodui.${family}`);
}
for (const path of map.variantManifests ?? []) {
  if (!path.startsWith('design/') || !path.endsWith('.json')) throw new Error(`Invalid variant manifest path: ${path}`);
  JSON.parse(readFileSync(resolve(root, path), 'utf8'));
}
for (const name of direct) if (!selectors.has(selectorForFamily(name).slice(5))) throw new Error(`Missing Angular selector for goodui.${name}`);
for (const name of pending) if (!selectors.has(name)) throw new Error(`Missing Angular selector for pending goodui.${name}`);
for (const [name, owner] of Object.entries(map.internalParts)) {
  if (selectors.has(name)) throw new Error(`goodui.${name} now has a selector; move it to directFamilies.`);
  if (!direct.has(owner)) throw new Error(`Unknown Angular owner for goodui.${name}: ${owner}`);
}
for (const name of selectors) if (name !== 'icon' && ![...direct].some(family => selectorForFamily(family) === `good-${name}`) && !pending.has(name) && !variantSelectors.has(name)) throw new Error(`Unmapped Angular selector: good-${name}`);
if (buttonVariants.family !== 'goodui.button' || buttonVariants.selector !== 'good-button') throw new Error('Button variant family does not map to good-button.');
const combinations = new Set();
const ids = new Set();
for (const entry of buttonVariants.variants) {
  if (!entry.id || ids.has(entry.id)) throw new Error(`Duplicate or missing Button Penpot ID: ${entry.id}`);
  ids.add(entry.id);
  const key = ['variant', 'size', 'content'].map(axis => {
    if (!buttonVariants.axes[axis]?.includes(entry[axis])) throw new Error(`Unknown Button ${axis}: ${entry[axis]}`);
    return entry[axis];
  }).join('/');
  if (combinations.has(key)) throw new Error(`Duplicate Button variant: ${key}`);
  combinations.add(key);
}
for (const variant of buttonVariants.axes.variant) for (const size of buttonVariants.axes.size) for (const content of buttonVariants.axes.content) {
  const key = `${variant}/${size}/${content}`;
  if (!combinations.has(key)) throw new Error(`Missing Button variant: ${key}`);
}
if (!selectors.has('button')) throw new Error('Missing good-button selector.');
if (switchVariants.family !== 'goodui.switch' || switchVariants.selector !== 'good-switch') throw new Error('Switch variant family must map to good-switch.');
const switchCombinations = new Set();
const switchIds = new Set();
for (const entry of switchVariants.variants) {
  if (!entry.id || switchIds.has(entry.id)) throw new Error(`Duplicate or missing Switch Penpot ID: ${entry.id}`);
  switchIds.add(entry.id);
  const key = ['state', 'size', 'status', 'appearance'].map(axis => {
    if (!switchVariants.axes[axis]?.includes(entry[axis])) throw new Error(`Unknown Switch ${axis}: ${entry[axis]}`);
    return entry[axis];
  }).join('/');
  if (switchCombinations.has(key)) throw new Error(`Duplicate Switch variant: ${key}`);
  switchCombinations.add(key);
}
for (const state of switchVariants.axes.state) for (const size of switchVariants.axes.size) for (const status of switchVariants.axes.status) for (const appearance of switchVariants.axes.appearance) {
  const key = `${state}/${size}/${status}/${appearance}`;
  if (!switchCombinations.has(key)) throw new Error(`Missing Switch variant: ${key}`);
}
if (!selectors.has('switch')) throw new Error('Missing good-switch selector.');
if (inputVariants.family !== 'goodui.input' || inputVariants.selector !== 'good-input' || !inputVariants.containerId) throw new Error('Input variant family must map to good-input.');
if (imageInputVariants.family !== 'goodui.image-input' || imageInputVariants.selector !== 'good-image-input' || !imageInputVariants.containerId || imageInputVariants.page !== '13 Images') throw new Error('Image Input variants must map to good-image-input on 13 Images.');
if (imageInputVariants.preview.family !== 'goodui.image-preview' || imageInputVariants.preview.selector !== 'good-image-preview' || !imageInputVariants.preview.componentId) throw new Error('Image Preview must map to good-image-preview.');
const imageInputKeys = new Set();
const imageInputIds = new Set();
for (const entry of imageInputVariants.variants) {
  const key = `${entry.shape}/${entry.state}`;
  if (!imageInputVariants.axes.shape.includes(entry.shape) || !imageInputVariants.axes.state.includes(entry.state) || imageInputKeys.has(key) || !entry.id || imageInputIds.has(entry.id)) throw new Error(`Invalid Image Input variant: ${key}`);
  imageInputKeys.add(key);
  imageInputIds.add(entry.id);
}
for (const shape of imageInputVariants.axes.shape) for (const state of imageInputVariants.axes.state) if (!imageInputKeys.has(`${shape}/${state}`)) throw new Error(`Missing Image Input variant: ${shape}/${state}`);
if (inputVariants.addon.family !== 'goodui.input-addon' || inputVariants.addon.owner !== 'good-input' || !inputVariants.addon.containerId) throw new Error('Input addon family must belong to good-input.');
const inputIds = new Set();
const checkMatrix = (entries, axes, expected, label, ids = inputIds) => {
  const seen = new Set();
  for (const entry of entries) {
    if (!entry.id || ids.has(entry.id)) throw new Error(`Duplicate or missing ${label} Penpot ID: ${entry.id}`);
    ids.add(entry.id);
    const key = axes.map(([axis, values]) => {
      if (!values.includes(entry[axis])) throw new Error(`Unknown ${label} ${axis}: ${entry[axis]}`);
      return entry[axis];
    }).join('/');
    if (seen.has(key)) throw new Error(`Duplicate ${label} variant: ${key}`);
    seen.add(key);
  }
  for (const key of expected) if (!seen.has(key)) throw new Error(`Missing ${label} variant: ${key}`);
  if (seen.size !== expected.length) throw new Error(`Unexpected ${label} variant count: ${seen.size}`);
};
if (dateInputVariants.family !== 'goodui.date-input' || dateInputVariants.selector !== 'good-date-input' || dateInputVariants.page !== '14 Date Inputs' || !dateInputVariants.containerId) throw new Error('Date input variants must map to good-date-input on 14 Date Inputs.');
if (dateInputVariants.mobileOverlay?.family !== 'goodui.date-calendar-overlay' || dateInputVariants.mobileOverlay.owner !== 'good-date-input' || dateInputVariants.mobileOverlay.linkedCalendar !== 'goodui.date-calendar' || dateInputVariants.mobileOverlay.linkedHeader !== 'goodui.modal-header' || dateInputVariants.mobileOverlay.linkedCloseButton !== 'goodui.button' || !dateInputVariants.mobileOverlay.componentId || !map.componentMappings.some(entry => entry.penpotName === 'goodui.date-calendar-overlay' && entry.penpotId === dateInputVariants.mobileOverlay.componentId)) throw new Error('Date input mobile overlay must map to good-date-input.');
const dateInputIds = new Set();
const dateInputExpected = [];
for (const mode of ['date', 'range', 'multiple', 'month', 'year']) for (const size of ['small', 'default', 'large']) for (const status of ['default', 'disabled']) dateInputExpected.push(`${mode}/${size}/${status}`);
checkMatrix(dateInputVariants.variants, [['mode', dateInputVariants.axes.mode], ['size', dateInputVariants.axes.size], ['status', dateInputVariants.axes.status]], dateInputExpected, 'Date input', dateInputIds);
for (const [family, axis, values] of [['goodui.date-input-addon', 'size', ['small', 'default', 'large']], ['goodui.date-day', 'state', ['default', 'disabled', 'selected', 'in-range', 'today']], ['goodui.date-calendar', 'view', ['days', 'range', 'multiple', 'months', 'years', 'time']]]) {
  const part = dateInputVariants.parts.find(item => item.family === family);
  if (!part || part.owner !== 'good-date-input' || !part.containerId) throw new Error(`Missing Date input part: ${family}`);
  checkMatrix(part.variants, [[axis, values]], values, family, dateInputIds);
}
if (checkboxVariants.family !== 'goodui.checkbox' || checkboxVariants.selector !== 'good-checkbox' || !checkboxVariants.containerId || checkboxVariants.page !== '06 Checkboxes') throw new Error('Checkbox variants must map to good-checkbox on 06 Checkboxes.');
const checkboxExpected = [];
for (const appearance of ['brand', 'mono']) for (const state of ['unchecked', 'checked', 'indeterminate']) for (const size of ['small', 'default', 'large']) for (const status of ['default', 'disabled']) checkboxExpected.push(`${appearance}/${state}/${size}/${status}`);
checkMatrix(checkboxVariants.variants, [
  ['appearance', ['brand', 'mono']], ['state', ['unchecked', 'checked', 'indeterminate']],
  ['size', ['small', 'default', 'large']], ['status', ['default', 'disabled']],
], checkboxExpected, 'Checkbox', new Set());
if (radioGroupVariants.family !== 'goodui.radio-group' || radioGroupVariants.selector !== 'good-radio-group' || !radioGroupVariants.containerId || radioGroupVariants.page !== '07 Radio Groups') throw new Error('Radio group variants must map to good-radio-group on 07 Radio Groups.');
const radioExpected = [];
for (const appearance of ['brand', 'mono']) for (const size of ['small', 'default', 'large']) for (const selection of ['none', 'selected']) for (const status of ['default', 'disabled']) radioExpected.push(`${appearance}/${size}/${selection}/${status}`);
checkMatrix(radioGroupVariants.variants, [
  ['appearance', ['brand', 'mono']], ['size', ['small', 'default', 'large']],
  ['selection', ['none', 'selected']], ['status', ['default', 'disabled']],
], radioExpected, 'Radio group', new Set());
if (linkVariants.family !== 'goodui.link' || linkVariants.selector !== 'good-link' || !linkVariants.containerId || linkVariants.page !== '08 Cards and Links') throw new Error('Link variants must map to good-link on 08 Cards and Links.');
const linkExpected = [];
for (const appearance of ['brand', 'mono']) for (const underline of ['hover', 'always']) for (const decoration of ['solid', 'dashed', 'dotted']) for (const status of ['default', 'disabled']) linkExpected.push(`${appearance}/${underline}/${decoration}/${status}`);
checkMatrix(linkVariants.variants, [
  ['appearance', ['brand', 'mono']], ['underline', ['hover', 'always']],
  ['decoration', ['solid', 'dashed', 'dotted']], ['status', ['default', 'disabled']],
], linkExpected, 'Link', new Set());
if (cardVariants.family !== 'goodui.card' || cardVariants.selector !== 'good-card' || !cardVariants.containerId || cardVariants.page !== '08 Cards and Links') throw new Error('Card variants must map to good-card on 08 Cards and Links.');
if (cardVariants.header.family !== 'goodui.card-header' || cardVariants.header.selector !== 'good-card-header' || !cardVariants.header.containerId) throw new Error('Card header variants must map to good-card-header.');
if (cardVariants.footer.family !== 'goodui.card-footer' || cardVariants.footer.selector !== 'good-card-footer' || !cardVariants.footer.containerId) throw new Error('Card footer variants must map to good-card-footer.');
const cardIds = new Set();
const cardExpected = [];
for (const header of ['none', 'default', 'secondary', 'image']) for (const footer of ['none', 'text', 'link', 'buttons', 'mixed']) cardExpected.push(`${header}/${footer}`);
checkMatrix(cardVariants.variants, [['header', ['none', 'default', 'secondary', 'image']], ['footer', ['none', 'text', 'link', 'buttons', 'mixed']]], cardExpected, 'Card', cardIds);
const headerExpected = [];
for (const tone of ['default', 'secondary', 'image']) for (const actions of ['none', 'buttons']) headerExpected.push(`${tone}/${actions}`);
checkMatrix(cardVariants.header.variants, [['tone', ['default', 'secondary', 'image']], ['actions', ['none', 'buttons']]], headerExpected, 'Card header', cardIds);
checkMatrix(cardVariants.footer.variants, [['content', ['text', 'link', 'buttons', 'mixed']]], ['text', 'link', 'buttons', 'mixed'], 'Card footer', cardIds);
if (!cardVariants.variants.some(v => v.id === cardVariants.headerActionsExample?.cardVariantId && v.header === 'default' && v.footer === 'mixed') ||
    !cardVariants.header.variants.some(v => v.id === cardVariants.headerActionsExample?.headerVariantId && v.tone === 'default' && v.actions === 'buttons')) throw new Error('Card header action composition does not match published variants.');
if (!cardVariants.variants.some(v => v.id === cardVariants.plainHeaderExample?.cardVariantId && v.header === 'default' && v.footer === 'none') ||
    !cardVariants.header.variants.some(v => v.id === cardVariants.plainHeaderExample?.headerVariantId && v.tone === 'default' && v.actions === 'none')) throw new Error('Plain Card header composition does not match published variants.');
if (codeBlockVariants.family !== 'goodui.code-block' || codeBlockVariants.selector !== 'good-code-block' || !codeBlockVariants.containerId || codeBlockVariants.page !== '09 Code') throw new Error('Code block variants must map to good-code-block on 09 Code.');
const codeExpected = ['block/off/full', 'block/on/full', 'block/off/collapsed', 'block/on/collapsed', 'inline/off/full'];
checkMatrix(codeBlockVariants.variants, [
  ['display', ['block', 'inline']], ['lineNumbers', ['off', 'on']], ['preview', ['full', 'collapsed']],
], codeExpected, 'Code block', new Set());
if (modalVariants.family !== 'goodui.modal' || modalVariants.selector !== 'good-modal' || modalVariants.page !== '10 Modals' || !modalVariants.containerId) throw new Error('Modal variants must map to good-modal on 10 Modals.');
const modalExpected = [];
for (const presentation of ['dialog', 'fullwidth', 'overlay']) for (const size of ['small', 'default', 'large']) for (const footer of ['off', 'on']) modalExpected.push(`${presentation}/${size}/${footer}`);
const modalIds = new Set();
checkMatrix(modalVariants.variants, [['presentation', ['dialog', 'fullwidth', 'overlay']], ['size', ['small', 'default', 'large']], ['footer', ['off', 'on']]], modalExpected, 'Modal', modalIds);
if (modalVariants.header.family !== 'goodui.modal-header' || modalVariants.header.selector !== 'good-modal-header' || !modalVariants.header.containerId) throw new Error('Modal header variants must map to good-modal-header.');
checkMatrix(modalVariants.header.variants, [['description', ['off', 'on']]], ['off', 'on'], 'Modal header', modalIds);
if (modalVariants.footerPart.family !== 'goodui.modal-footer' || modalVariants.footerPart.selector !== 'good-modal-footer' || !modalVariants.footerPart.containerId) throw new Error('Modal footer variants must map to good-modal-footer.');
checkMatrix(modalVariants.footerPart.variants, [['actions', ['one', 'two']]], ['one', 'two'], 'Modal footer', modalIds);
if (actionGroupVariants.family !== 'goodui.action-group' || actionGroupVariants.selector !== 'good-action-group' || actionGroupVariants.page !== '11 Action Groups' || !actionGroupVariants.containerId) throw new Error('Action group variants must map to good-action-group on 11 Action Groups.');
const actionGroupExpected = [];
for (const orientation of ['horizontal', 'vertical']) for (const spacing of ['small', 'default', 'large']) actionGroupExpected.push(`${orientation}/${spacing}`);
checkMatrix(actionGroupVariants.variants, [['orientation', ['horizontal', 'vertical']], ['spacing', ['small', 'default', 'large']]], actionGroupExpected, 'Action group', new Set());
const inputExpected = [];
for (const kind of ['text', 'file']) for (const size of ['small', 'default', 'large']) for (const status of (kind === 'text' ? ['default', 'readonly', 'disabled', 'error'] : ['default', 'disabled', 'error'])) inputExpected.push(`${kind}/${size}/${status}`);
checkMatrix(inputVariants.variants, [['kind', ['text', 'file']], ['size', ['small', 'default', 'large']], ['status', ['default', 'readonly', 'disabled', 'error']]], inputExpected, 'Input');
const addonExpected = [];
for (const side of ['start', 'end']) for (const content of ['icon', 'text']) for (const tone of ['inline', 'contrast']) for (const size of ['small', 'default', 'large']) addonExpected.push(`${side}/${content}/${tone}/${size}`);
checkMatrix(inputVariants.addon.variants, [['side', ['start', 'end']], ['content', ['icon', 'text']], ['tone', ['inline', 'contrast']], ['size', ['small', 'default', 'large']]], addonExpected, 'Input addon');
for (const composition of inputVariants.compositions) {
  if (!composition.componentId || inputIds.has(composition.componentId) || composition.selector !== 'good-input') throw new Error(`Invalid Input composition: ${composition.family}`);
  inputIds.add(composition.componentId);
}
if (inputVariants.compositions.length !== 2) throw new Error('Expected text and file Input compositions.');
if (dropdownVariants.family !== 'goodui.dropdown' || dropdownVariants.selector !== 'good-dropdown' || !dropdownVariants.containerId) throw new Error('Dropdown variants must map to good-dropdown.');
if (dropdownVariants.panel.family !== 'goodui.dropdown-panel' || dropdownVariants.panel.owner !== 'good-dropdown' || !dropdownVariants.panel.containerId) throw new Error('Dropdown panel must belong to good-dropdown.');
if (dropdownVariants.item.family !== 'goodui.dropdown-item' || dropdownVariants.item.owner !== 'good-dropdown' || !dropdownVariants.item.containerId) throw new Error('Dropdown item must belong to good-dropdown.');
const dropdownIds = new Set();
const dropdownExpected = [];
for (const placement of dropdownVariants.axes.placement) for (const chevron of dropdownVariants.axes.chevron) for (const state of dropdownVariants.axes.state) dropdownExpected.push(`${placement}/${chevron}/${state}`);
checkMatrix(dropdownVariants.variants, [['placement', ['top-start', 'bottom-start', 'left-start', 'right-start']], ['chevron', ['hidden', 'shown']], ['state', ['closed', 'open']]], dropdownExpected, 'Dropdown', dropdownIds);
const panelExpected = [];
for (const sections of ['items-only', 'full']) for (const scroll of ['off', 'on']) panelExpected.push(`${sections}/${scroll}`);
checkMatrix(dropdownVariants.panel.variants, [['sections', ['items-only', 'full']], ['scroll', ['off', 'on']]], panelExpected, 'Dropdown panel', dropdownIds);
const itemExpected = [];
for (const content of ['text', 'icon', 'text-badge', 'icon-badge', 'text-submenu', 'icon-submenu']) for (const state of ['default', 'disabled']) itemExpected.push(`${content}/${state}`);
checkMatrix(dropdownVariants.item.variants, [['content', ['text', 'icon', 'text-badge', 'icon-badge', 'text-submenu', 'icon-submenu']], ['state', ['default', 'disabled']]], itemExpected, 'Dropdown item', dropdownIds);
for (const composition of dropdownVariants.compositions) {
  if (!composition.componentId || dropdownIds.has(composition.componentId) || composition.selector !== 'good-dropdown') throw new Error(`Invalid Dropdown composition: ${composition.family}`);
  dropdownIds.add(composition.componentId);
}
if (dropdownVariants.compositions.length !== 1) throw new Error('Expected a Dropdown submenu composition.');
if (breadcrumbsVariants.family !== 'goodui.breadcrumbs' || breadcrumbsVariants.selector !== 'good-breadcrumbs' || !breadcrumbsVariants.containerId) throw new Error('Breadcrumb variants must map to good-breadcrumbs.');
const breadcrumbExpected = [];
for (const style of ['plain', 'card']) for (const start of ['text', 'icon']) for (const path of ['full', 'collapsed']) for (const separator of ['chevron', 'slash']) breadcrumbExpected.push(`${style}/${start}/${path}/${separator}`);
checkMatrix(breadcrumbsVariants.variants, [
  ['style', ['plain', 'card']], ['start', ['text', 'icon']], ['path', ['full', 'collapsed']], ['separator', ['chevron', 'slash']],
], breadcrumbExpected, 'Breadcrumbs', new Set());
if (badgeVariants.family !== 'goodui.badge' || badgeVariants.selector !== 'good-badge' || !badgeVariants.containerId || badgeVariants.page !== '05 Badges') throw new Error('Badge variants must map to good-badge on 05 Badges.');
const badgeExpected = [];
for (const color of ['primary', 'secondary', 'destructive', 'warning', 'success', 'info', 'text']) for (const variant of ['solid', 'outline', 'light']) for (const shape of ['pill', 'square']) for (const size of ['small', 'default', 'large']) badgeExpected.push(`${color}/${variant}/${shape}/${size}`);
checkMatrix(badgeVariants.variants, [
  ['color', ['primary', 'secondary', 'destructive', 'warning', 'success', 'info', 'text']],
  ['variant', ['solid', 'outline', 'light']],
  ['shape', ['pill', 'square']],
  ['size', ['small', 'default', 'large']],
], badgeExpected, 'Badge', new Set());
if (badgeVariants.examples.length !== 4 || new Set(badgeVariants.examples.map(example => example.name)).size !== 4) throw new Error('Badge content examples are incomplete.');
const typographyExpected = new Map([
  ['heading-group', null], ['eyebrow', ['brand', 'mono']], ['heading', ['1', '2']], ['summary', null],
  ['section', ['default', 'content']], ['prose', null], ['detail-list', null], ['columns', ['2', '3', '4']], ['column', null], ['paragraph', null], ['subheading', ['3', '4', '5', '6', '7']], ['citation', null],
  ['separator', ['dots', 'line']], ['inline-image', ['center', 'left', 'right']],
  ['form-field', ['default', 'error']], ['field-label', ['false', 'true']],
  ['hint', null], ['error-text', null],
]);
if (typographyComponents.page !== '12 Typography' || typographyComponents.families.length !== typographyExpected.size) throw new Error('Typography family registry is incomplete.');
const typographyIds = new Set();
for (const entry of typographyComponents.families) {
  if (!typographyExpected.has(entry.family) || !direct.has(entry.family) || entry.selector !== selectorForFamily(entry.family)) throw new Error(`Invalid Typography family: ${entry.family}`);
  const expected = typographyExpected.get(entry.family);
  if (expected) {
    if (!entry.containerId || !entry.variants || expected.some(value => !entry.variants[value]) || Object.keys(entry.variants).length !== expected.length) throw new Error(`Incomplete Typography variants: ${entry.family}`);
    if (entry.family === 'columns' && expected.some(value => !map.componentMappings.some(mapping =>
      mapping.penpotName === `goodui.columns.${value}` && mapping.penpotId === entry.variants[value] &&
      mapping.angularSelector === 'good-columns' && mapping.state === value))) throw new Error('Columns variants are not mapped to Angular.');
  } else if (!entry.componentId || entry.variants) throw new Error(`Invalid Typography component: ${entry.family}`);
  for (const id of [entry.componentId, entry.containerId, ...Object.values(entry.variants ?? {})].filter(Boolean)) {
    if (typographyIds.has(id)) throw new Error(`Duplicate Typography Penpot ID: ${id}`);
    typographyIds.add(id);
  }
  typographyExpected.delete(entry.family);
}
if (typographyExpected.size) throw new Error(`Missing Typography families: ${[...typographyExpected.keys()].join(', ')}`);
const headingStyles = typographyComponents.headingStyles;
if (headingStyles?.length !== 7 || map.variantSelectorMappings?.length !== 7) throw new Error('Seven explicit heading styles are required.');
for (const [index, style] of headingStyles.entries()) {
  const selector = `good-heading-${index + 1}`;
  const html = index < 6 ? `h${index + 1}` : null;
  const match = map.variantSelectorMappings.find(entry => entry.angularSelector === selector);
  if (style.selector !== selector || style.htmlElement !== html || !selectors.has(selector.slice(5)) ||
      match?.penpotId !== style.componentId || match?.variant.level !== String(index + 1) ||
      style.fontSize !== [26, 24, 22, 20, 18, 16, 14][index] || style.fontWeight !== 600 || style.lineHeight !== [32, 30, 28, 26, 24, 22, 20][index] ||
      (index === 6 && (style.role !== 'heading' || style.ariaLevel !== 7))) throw new Error(`Invalid fixed heading style: ${selector}`);
}
const formLayouts = typographyComponents.formLayouts?.variants;
if (typographyComponents.formLayouts?.selector !== 'form[goodForm]' || typographyComponents.formLayouts?.input !== 'layout' || !formLayouts || Object.keys(formLayouts).sort().join(',') !== 'left,right,vertical') throw new Error('Incomplete Form layout manifest.');
for (const [layout, id] of Object.entries(formLayouts)) if (!map.componentMappings.some(entry => entry.penpotName === `goodui.form.${layout}` && entry.penpotId === id && entry.angularSelector === 'form[goodForm]')) throw new Error(`Invalid Form layout mapping: ${layout}`);
const formFieldSelections = typographyComponents.families.find(entry => entry.family === 'form-field')?.selectionExamples;
if (!formFieldSelections || Object.keys(formFieldSelections).sort().join(',') !== ['checkbox-required', 'radio-required'].sort().join(',')) throw new Error('Incomplete FormField selection examples.');
for (const [selection, id] of Object.entries(formFieldSelections)) {
  if (typographyIds.has(id) || !map.componentMappings.some(entry => entry.penpotName === `goodui.form-field.${selection}` && entry.penpotId === id && entry.angularSelector === 'good-form-field')) throw new Error(`Invalid FormField selection mapping: ${selection}`);
  typographyIds.add(id);
}
if (typographyComponents.internalParts.length !== 1 || typographyComponents.internalParts[0].family !== 'image-caption' || typographyComponents.internalParts[0].owner !== 'inline-image' || !typographyComponents.internalParts[0].componentId || map.internalParts['image-caption'] !== 'inline-image') throw new Error('Image caption must be an internal part of good-inline-image.');
if (typographyIds.has(typographyComponents.internalParts[0].componentId)) throw new Error('Duplicate image caption Penpot ID.');

const headerSearch = JSON.parse(readFileSync(resolve(root, 'design/header-search-variants.json'), 'utf8'));
if (headerSearch.family !== 'goodui.search' || headerSearch.selector !== 'good-header-search' ||
    headerSearch.page !== '01 Components' || headerSearch.variants.length !== 2 ||
    JSON.stringify(headerSearch.axes) !== JSON.stringify({ hotkey: ['false', 'true'] }) ||
    new Set(headerSearch.variants.map(entry => entry.id)).size !== 2 ||
    !headerSearch.variants.every(entry => /^[0-9a-f-]{36}$/.test(entry.id) && /^[0-9a-f-]{36}$/.test(entry.mainInstanceId)) ||
    !['false', 'true'].every(value => headerSearch.variants.some(entry => entry.hotkey === value))) {
  throw new Error('Header search requires both native hotkey variants with distinct stable IDs.');
}
const compactSearchId = '521fe58c-da62-80e2-8008-d33f6563524e';
if (headerSearch.variants.find(entry => entry.hotkey === 'false')?.id !== compactSearchId ||
    !map.componentMappings.some(entry => entry.penpotName === headerSearch.family && entry.penpotId === compactSearchId && entry.angularSelector === headerSearch.selector) ||
    !map.componentMappings.some(entry => entry.penpotName === headerSearch.composition.family && entry.penpotId === headerSearch.composition.id && entry.angularSelector === 'good-header-actions') ||
    !map.componentMappings.some(entry => entry.penpotName === headerSearch.dialog.family && entry.penpotId === headerSearch.dialog.id && entry.angularSelector === headerSearch.selector)) {
  throw new Error('Header search variants, shared dialog, and HeaderActions composition must match the registry.');
}
if (!/readonly hotkey = input\(false\)/.test(readFileSync(resolve(source, 'actions.ts'), 'utf8'))) {
  throw new Error('Header search hotkey must remain an opt-in boolean input.');
}

const sectionContract = typographyComponents.families.find(entry => entry.family === 'section');
if (sectionContract.input !== 'spacing' || sectionContract.variants.default !== 'c0c3286f-e4bf-804c-8008-d59bac524010' ||
    !map.componentMappings.some(entry => entry.penpotName === 'goodui.section' && entry.penpotId === sectionContract.variants.default) ||
    !/readonly spacing = input<'default' \| 'content'>\('default'\)/.test(readFileSync(resolve(source, 'typography.ts'), 'utf8'))) {
  throw new Error('Section spacing must preserve its original default ID and opt-in content mode.');
}
const recordLayout = JSON.parse(readFileSync(resolve(root, 'design/record-layout-contract.json'), 'utf8'));
const recordIds = new Set();
for (const entry of recordLayout.components) {
  const mapping = map.componentMappings.find(item => item.penpotName === entry.name);
  if (!mapping || mapping.penpotId !== entry.id || mapping.angularSelector !== entry.selector ||
      recordIds.has(entry.id) || !/^[0-9a-f-]{36}$/.test(entry.mainInstanceId)) {
    throw new Error(`Record layout mapping differs from its published component: ${entry.name}`);
  }
  recordIds.add(entry.id);
}

const currencyInput = JSON.parse(readFileSync(resolve(root, 'design/currency-input-contract.json'), 'utf8'));
if (currencyInput.family !== 'goodui.currency-input' || currencyInput.selector !== 'good-currency-input' ||
    currencyInput.page !== '47 Currency Inputs' || !/^[0-9a-f-]{36}$/.test(currencyInput.containerId)) throw new Error('Invalid Currency Input contract.');
const currencyKeys = new Set();
const currencyIds = new Set();
for (const entry of currencyInput.variants) {
  const key = `${entry.size}/${entry.status}`;
  if (!currencyInput.axes.size.includes(entry.size) || !currencyInput.axes.status.includes(entry.status) ||
      currencyKeys.has(key) || currencyIds.has(entry.id) || !/^[0-9a-f-]{36}$/.test(entry.id) || !/^[0-9a-f-]{36}$/.test(entry.mainInstanceId)) throw new Error(`Invalid Currency Input variant: ${key}`);
  currencyKeys.add(key); currencyIds.add(entry.id);
}
if (currencyKeys.size !== currencyInput.axes.size.length * currencyInput.axes.status.length ||
    map.componentMappings.find(entry => entry.penpotName === currencyInput.family)?.penpotId !== currencyInput.variants.find(entry => entry.size === 'default' && entry.status === 'empty')?.id) throw new Error('Incomplete Currency Input matrix or default mapping.');

const sidebarFooterContract = JSON.parse(readFileSync(resolve(root, 'design/sidebar-footer-contract.json'), 'utf8'));
for (const entry of sidebarFooterContract.components) {
  const mapping = map.componentMappings.find(item => item.penpotName === entry.penpotName);
  if (!mapping || mapping.penpotId !== entry.penpotId || mapping.angularSelector !== entry.angularSelector || !/^[0-9a-f-]{36}$/.test(entry.mainInstanceId)) throw new Error(`Sidebar Footer mapping differs from its published component: ${entry.penpotName}`);
}
if (!JSON.parse(readFileSync(resolve(root, 'design/app-shell-contract.json'), 'utf8')).regions.find(region => region.selector === 'good-sidebar').slots.includes('good-sidebar-footer')) throw new Error('Missing Sidebar Footer projection contract.');

const emailInput = JSON.parse(readFileSync(resolve(root, 'design/input-email-contract.json'), 'utf8'));
if (emailInput.family !== 'goodui.input-email' || emailInput.selector !== 'good-input-email' ||
    emailInput.page !== '48 Email Inputs' || !/^[0-9a-f-]{36}$/.test(emailInput.containerId)) throw new Error('Invalid Email Input contract.');
const emailKeys = new Set(), emailIds = new Set();
for (const entry of emailInput.variants) {
  const key = `${entry.size}/${entry.status}`;
  if (!['small', 'default', 'large'].includes(entry.size) || !['empty', 'filled', 'error', 'disabled', 'readonly'].includes(entry.status) ||
      emailKeys.has(key) || emailIds.has(entry.id) || !/^[0-9a-f-]{36}$/.test(entry.id) || !/^[0-9a-f-]{36}$/.test(entry.mainInstanceId)) throw new Error(`Invalid Email Input variant: ${key}`);
  emailKeys.add(key); emailIds.add(entry.id);
}
if (emailKeys.size !== 15 || !map.componentMappings.some(entry => entry.penpotName === emailInput.family &&
    entry.penpotId === emailInput.variants.find(v => v.size === 'default' && v.status === 'empty')?.id &&
    entry.angularSelector === emailInput.selector)) throw new Error('Missing Email Input variants or canonical mapping.');

console.log(`Checked ${map.componentMappings.length} Penpot components in ${direct.size + internal.length} families and ${pending.size} pending families against ${selectors.size - 1} Angular selectors, including ${switchCombinations.size} Switch, ${checkboxVariants.variants.length} Checkbox, ${radioGroupVariants.variants.length} Radio group, ${ratingVariants.variants.length} Rating, ${tableVariants.variants.length} Table, ${selectVariants.variants.length} Select, ${selectVariants.country.variants.length} Country Select, ${phoneVariants.variants.length} Phone Input, ${dateInputVariants.variants.length} Date input, ${linkVariants.variants.length} Link, ${cardVariants.variants.length} Card, and ${codeBlockVariants.variants.length} Code block variants.`);

const shellContract = JSON.parse(readFileSync(resolve(root, 'design/app-shell-contract.json'), 'utf8'));
for (const region of shellContract.regions) {
  const source = readFileSync(resolve(root, region.source), 'utf8');
  if (!source.includes(`selector: '${region.selector}'`)) throw new Error(`Missing declarative shell region: ${region.selector}`);
  for (const state of region.states) {
    if (!map.componentMappings.some(entry => entry.penpotId === state.id && entry.penpotName === state.name && entry.angularSelector === region.selector)) throw new Error(`Unverified shell region state: ${state.name}`);
  }
}
if (shellContract.regions.map(region => region.states.length).join(',') !== '6,7,4' || shellContract.responsive.sidebarInstances !== 1) throw new Error('Incomplete declarative shell contract.');

const settingsLayout = JSON.parse(readFileSync(resolve(root, 'design/settings-layout-contract.json'), 'utf8'));
for (const entry of settingsLayout.components) {
  const mapping = map.componentMappings.find(item => item.penpotName === entry.penpotName);
  if (!mapping || mapping.penpotId !== entry.penpotId || mapping.angularSelector !== entry.angularSelector || mapping.state !== entry.state) {
    throw new Error(`Settings layout mapping differs from its published component: ${entry.penpotName}`);
  }
}

const tableGroups = JSON.parse(readFileSync(resolve(root, 'design/table-row-groups-contract.json'), 'utf8'));
for (const entry of tableGroups.components) {
  const mapped = map.componentMappings.find(item => item.penpotName === entry.name);
  if (!/^[0-9a-f-]{36}$/.test(entry.mainInstanceId) || mapped?.penpotId !== entry.id || mapped.angularSelector !== 'good-table' || mapped.kind !== entry.kind || mapped.state !== entry.state || (entry.kind === 'internal-part' && mapped.owner !== 'goodui.table')) {
    throw new Error(`Table row group component mapping mismatch: ${entry.name}`);
  }
}

const mainViewLayouts = JSON.parse(readFileSync(resolve(root, 'design/main-view-layout-contract.json'), 'utf8'));
for (const entry of mainViewLayouts.components) {
  const mapping = map.componentMappings.find(item => item.penpotName === entry.name);
  if (mapping?.penpotId !== entry.id || mapping.angularSelector !== 'good-main-view' || !/^[0-9a-f-]{36}$/.test(entry.mainInstanceId)) throw new Error(`MainView layout mapping mismatch: ${entry.name}`);
}

const pdfPreview = JSON.parse(readFileSync(resolve(root, 'design/pdf-preview-contract.json'), 'utf8'));
for (const entry of pdfPreview.components) {
  const mapped = map.componentMappings.find(item => item.penpotName === entry.name);
  if (mapped?.penpotId !== entry.id || mapped.angularSelector !== 'good-pdf-preview' || mapped.kind !== entry.kind || !/^[0-9a-f-]{36}$/.test(entry.mainInstanceId) || (entry.kind === 'internal-part' && mapped.owner !== 'goodui.pdf-preview')) throw new Error(`PDF preview mapping mismatch: ${entry.name}`);
}

const thumbnail = JSON.parse(readFileSync(resolve(root, 'design/thumbnail-contract.json'), 'utf8'));
const thumbnailStates = new Set();
if (thumbnail.family !== 'goodui.thumbnail' || thumbnail.selector !== 'good-thumbnail' || thumbnail.components.length !== 8) throw new Error('Invalid Thumbnail contract.');
for (const entry of thumbnail.components) {
  const key = `${entry.size}.${entry.state}`;
  const mapped = map.componentMappings.find(item => item.penpotName === entry.name);
  if (![64, 96].includes(entry.size) || !['loaded', 'loading', 'unavailable', 'error'].includes(entry.state) || thumbnailStates.has(key) ||
      mapped?.penpotId !== entry.id || mapped.angularSelector !== 'good-thumbnail' || mapped.state !== key || !/^[0-9a-f-]{36}$/.test(entry.mainInstanceId)) throw new Error(`Thumbnail mapping mismatch: ${entry.name}`);
  thumbnailStates.add(key);
}

const qrCode = JSON.parse(readFileSync(resolve(root, 'design/qr-code-contract.json'), 'utf8'));
for (const entry of qrCode.components) {
  const mapped = map.componentMappings.find(item => item.penpotName === entry.name);
  if (mapped?.penpotId !== entry.id || mapped.angularSelector !== 'good-qr-code' || !/^[0-9a-f-]{36}$/.test(entry.mainInstanceId)) throw new Error(`QR code mapping mismatch: ${entry.name}`);
}

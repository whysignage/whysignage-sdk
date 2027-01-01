// Run before the widget starts. Only static UI nodes are translated.
// Content arriving from the operator, feeds or sensors is never scanned.
function widgetCopy(dictionary, locale) {
  const root = document.documentElement;
  const originals = [];
  const copy = {};
  function use(code) {
    if (!Object.hasOwn(dictionary, code)) return;
    Object.assign(copy, dictionary[code]);
    copy.locale = code;
    root.lang = code;
    root.dir = ['ar', 'he'].includes(code) ? 'rtl' : 'ltr';
    document.title = copy.name;
    for (const [node, attribute, key] of originals) {
      if (!copy[key]) continue;
      if (attribute) node.setAttribute(attribute, copy[key]);
      else node.data = copy[key];
    }
  }
  use(locale);
  const keys = STATIC_KEYS;
  for (const element of document.body.querySelectorAll('*:not(script,style,option)')) {
    for (const attr of ['aria-label', 'title', 'placeholder']) {
      const key = keys[element.getAttribute(attr)];
      if (typeof key === 'string') originals.push([element, attr, key]);
    }
    for (const node of element.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const key = keys[node.data.trim()];
      if (typeof key === 'string') originals.push([node, null, key]);
    }
  }
  use(locale);
  copy.use = use;
  return copy;
}

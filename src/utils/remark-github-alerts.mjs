const alertTypes = new Set(['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION']);

const alertIcons = {
  NOTE: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  TIP: '<path d="M9 18h6m-5 4h4m-2-20a7 7 0 0 0-4 12.7c.6.4 1 1 1 1.8h6c0-.8.4-1.4 1-1.8A7 7 0 0 0 12 2Z"/>',
  IMPORTANT: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/><path d="M12 8v4m0 4h.01"/>',
  WARNING: '<path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/>',
  CAUTION: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5m0 3h.01"/>',
};

function createTitle(type) {
  const label = type.charAt(0) + type.slice(1).toLowerCase();
  return {
    type: 'paragraph',
    data: { hName: 'div', hProperties: { className: ['markdown-alert-title'] } },
    children: [
      {
        type: 'html',
        value: `<svg class="markdown-alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${alertIcons[type]}</svg>`,
      },
      { type: 'text', value: label },
    ],
  };
}

function visit(node) {
  if (!Array.isArray(node.children)) return;

  for (const child of node.children) {
    if (child.type === 'blockquote') {
      const firstParagraph = child.children?.[0];
      const firstText = firstParagraph?.children?.find((item) => item.type === 'text');
      const match = firstText?.value.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i);

      if (match) {
        const type = match[1].toUpperCase();
        firstText.value = firstText.value.replace(match[0], '');
        if (!firstText.value && firstParagraph.children.length === 1) child.children.shift();
        child.children.unshift(createTitle(type));
        child.data = {
          hName: 'aside',
          hProperties: {
            className: ['markdown-alert', `markdown-alert-${type.toLowerCase()}`],
          },
        };
      }
    }
    visit(child);
  }
}

export default function remarkGithubAlerts() {
  return (tree) => visit(tree);
}

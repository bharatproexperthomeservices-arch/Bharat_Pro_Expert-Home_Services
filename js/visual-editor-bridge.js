import { supabase } from './supabase-config.js';

(function () {
  'use strict';
  const params = new URLSearchParams(window.location.search);
  const editorMode = params.get('bpeVisualEditor') === '1';
  const allowedTags = new Set(['H1','H2','H3','H4','H5','H6','P','SPAN','A','LI','LABEL','STRONG','EM','SMALL','BUTTON','IMG','DIV','SECTION','ARTICLE','HEADER','FOOTER','NAV','MAIN']);
  const blocked = /price|amount|total|checkout|payment|booking|cart|phone|otp|password|customer|partner|account/i;
  let active = null;
  let published = [];

  function selectorFor(el) {
    if (el.id) return '#' + CSS.escape(el.id);
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && node !== document.body) {
      let part = node.tagName.toLowerCase();
      if (node.classList && node.classList.length) {
        const safe = Array.from(node.classList).filter(c => /^[a-zA-Z_-][\w-]*$/.test(c)).slice(0, 2);
        if (safe.length) part += '.' + safe.map(c => CSS.escape(c)).join('.');
      }
      const parent = node.parentElement;
      if (parent) {
        const peers = Array.from(parent.children).filter(x => x.tagName === node.tagName);
        if (peers.length > 1) part += ':nth-of-type(' + (peers.indexOf(node) + 1) + ')';
      }
      parts.unshift(part);
      node = node.parentElement;
    }
    return 'body > ' + parts.join(' > ');
  }
  function eligible(el) {
    if (!el || !allowedTags.has(el.tagName) || el.closest('script,style,form,[data-bpe-protected]')) return false;
    const signature = [el.id, el.className, el.getAttribute('href'), el.textContent].join(' ');
    return !blocked.test(signature) && (el.tagName === 'IMG' || (el.textContent || '').trim().length > 0);
  }
  function applyEdit(edit) {
    try {
      const el = document.querySelector(edit.selector);
      if (!el) return;
      if (edit.property === 'image' && el.tagName === 'IMG') el.src = edit.value;
      else if (edit.property === 'background') el.style.background = edit.value;
      else if (edit.property === 'text' && el.tagName !== 'IMG') el.textContent = edit.value;
    } catch (_) {}
  }
  function loadPublished() {
    if (!supabase) return;
    supabase.from('admin_visual_edits').select('selector,property,value')
      .eq('status', 'published').eq('page', window.location.pathname).order('created_at', { ascending: true })
      .then(({ data }) => { published = data || []; published.forEach(applyEdit); });
  }
  function markSelected(el) {
    if (active && active !== el) active.style.outline = '';
    active = el;
    el.style.outline = '3px solid #d2a84f';
    el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const isContainer = ['DIV','SECTION','ARTICLE','HEADER','FOOTER','NAV','MAIN'].includes(el.tagName);
    const property = el.tagName === 'IMG' ? 'image' : isContainer ? 'background' : 'text';
    const computed = window.getComputedStyle(el);
    const value = property === 'image' ? el.currentSrc || el.src : property === 'background' ? (computed.backgroundImage !== 'none' ? computed.backgroundImage : computed.backgroundColor) : el.textContent.trim();
    window.parent.postMessage({
      type: 'BPE_VISUAL_SELECTED',
      payload: { selector: selectorFor(el), property, value, label: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0,2).join('.') : '') }
    }, '*');
  }
  if (editorMode) {
    document.documentElement.classList.add('bpe-visual-editor-mode');
    document.addEventListener('click', function (event) {
      const el = event.target.closest ? event.target.closest('h1,h2,h3,h4,h5,h6,p,span,a,li,label,strong,em,small,button,img,div,section,article,header,footer,nav,main') : event.target;
      if (!eligible(el)) return;
      event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
      markSelected(el);
    }, true);
    window.addEventListener('message', function (event) {
      if (event.source !== window.parent || !event.data || event.data.type !== 'BPE_VISUAL_APPLY') return;
      applyEdit(event.data.payload);
    });
    window.parent.postMessage({ type: 'BPE_VISUAL_READY', payload: { page: window.location.pathname } }, '*');
  } else {
    loadPublished();
    const observer = new MutationObserver(() => {
      published.forEach(applyEdit);
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
})();

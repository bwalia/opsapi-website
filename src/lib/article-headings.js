// Gives every <h2>/<h3> in an article body a stable id and returns the table of
// contents, at render time on the server (so the static HTML already has the anchors).
// Posts are plain JSX modules: we walk the element tree their Body returns, so no
// post has to change and new posts get ids automatically. Headings that already have
// an id keep it; ids already used anywhere in the body are never reused.
import { Children, cloneElement, isValidElement } from 'react';
import { createSlugger } from './blog-archive.js';

function textOf(node) {
    if (node == null || typeof node === 'boolean') return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(textOf).join('');
    if (isValidElement(node)) return textOf(node.props.children);
    return '';
}

function collectIds(node, out) {
    if (Array.isArray(node)) { node.forEach((n) => collectIds(n, out)); return; }
    if (!isValidElement(node)) return;
    if (typeof node.props.id === 'string') out.push(node.props.id);
    collectIds(node.props.children, out);
}

// tree: React node. Returns { tree, toc: [{ id, text, level }] }.
export function withHeadingIds(tree) {
    const existing = [];
    collectIds(tree, existing);
    const slug = createSlugger(existing.filter(Boolean));
    const toc = [];

    function walk(node) {
        if (!isValidElement(node)) return node;
        const { type, props } = node;
        if (type === 'h2' || type === 'h3') {
            const text = textOf(props.children).replace(/\s+/g, ' ').trim();
            const id = props.id || slug(text);
            toc.push({ id, text, level: type === 'h2' ? 2 : 3 });
            return props.id ? node : cloneElement(node, { id });
        }
        if (props && props.children !== undefined && typeof props.children !== 'function') {
            const kids = Children.map(props.children, walk);
            // Keep a single child as a single child (some components expect that).
            const next = Array.isArray(props.children) ? kids : kids && kids.length === 1 ? kids[0] : kids;
            return cloneElement(node, undefined, next);
        }
        return node;
    }

    const out = Array.isArray(tree) ? Children.map(tree, walk) : walk(tree);
    return { tree: out, toc };
}

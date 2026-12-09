// Onsight: Avatar (React). Needs @slacklineinternational/onsight/components.css loaded.
// Docs: docs/components/avatar.md
import { createElement as h, forwardRef, useEffect, useRef, useState } from 'react';

const SIZES = { small: 'isa-avatar--small', large: 'isa-avatar--large', xlarge: 'isa-avatar--xlarge' };
// First whole character (a code point, or a grapheme where Intl.Segmenter exists) of the uppercased word.
// Uppercase first, then cut: "ß".toUpperCase() is "SS", and [0] would split an emoji or "𠮷" in half.
function firstChar(word) {
  const upper = word.toUpperCase();
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    for (const { segment } of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(upper)) return segment;
  }
  return Array.from(upper)[0] || '';
}
export function initials(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  return firstChar(words[0]) + (words.length > 1 ? firstChar(words[words.length - 1]) : '');
}

export const Avatar = forwardRef(function Avatar({ name, src, alt, size = 'medium', square = false, decorative = false, imgProps, className, ...rest }, ref) {
  const label = alt ?? name;
  if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production' && !decorative && !label) {
    console.error('[isa] Avatar: give a name (or alt), or set decorative when the name is shown next to it.');
  }
  const className2 = ['isa-avatar', SIZES[size], square && 'isa-avatar--square', className].filter(Boolean).join(' ');
  // Remember which src failed, so a new src is tried again without a reset effect.
  const [failedSrc, setFailedSrc] = useState(null);
  const imgRef = useRef(null);
  // With server rendering the error can fire before React attaches onError, so check the finished image after mount.
  useEffect(() => {
    const img = imgRef.current;
    if (src && img && img.complete && img.naturalWidth === 0) setFailedSrc(src);
  }, [src]);
  if (src && failedSrc !== src) {
    const { onError, ref: imgRefProp, ...imgRest } = imgProps || {};
    const setImg = (node) => {
      imgRef.current = node;
      if (typeof imgRefProp === 'function') imgRefProp(node);
      else if (imgRefProp) imgRefProp.current = node;
    };
    return h('span', { ...rest, ref, className: className2 }, h('img', {
      loading: 'lazy', ...imgRest, ref: setImg, src, alt: decorative ? '' : label,
      onError: (event) => { setFailedSrc(src); if (onError) onError(event); },
    }));
  }
  return h('span', { ...rest, ref, className: className2, ...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label }) }, initials(name));
});

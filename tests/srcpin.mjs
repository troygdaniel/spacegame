// not in the smoke: a library for suites that must say "this code is still inside that block" without counting characters
// A check written as /if \(a\) \{[\s\S]{0,3900}b\(/ breaks every time somebody adds a line between the two, though nothing it proves has changed (the window of
// tests/campcardhold.mjs was widened twice on 26 Dec 2026). These two read the block by the source's own indentation, so only moving the code OUT of the block fails:
//   blockOf(text, start)      the lines of the block that opens on the first line matching `start` (a RegExp, or a string the line must contain): from that line to the
//                             first later line that closes it (a `}` at the same indentation). '' when there is no such line.
//   blockAround(text, needle) the smallest block that holds the first line containing `needle`: from the nearest line above with less indentation to the line that closes it. ''.
// The sources are written one statement or one block opener a line with two-space indentation; a block opened and closed on ONE line is that line.
const indent = l => /^(\s*)/.exec(l)[1].length;
function close(lines, at) {
  const n = indent(lines[at]);
  for (let i = at + 1; i < lines.length; i++) if (lines[i].trim() && indent(lines[i]) <= n) return /^\s*[}\])]/.test(lines[i]) ? i : i - 1;
  return lines.length - 1;
}
export function blockOf(text, start) {
  const lines = String(text).split('\n'), at = lines.findIndex(l => (start instanceof RegExp ? start.test(l) : l.includes(start)));
  return at < 0 ? '' : lines.slice(at, close(lines, at) + 1).join('\n');
}
export function blockAround(text, needle) {
  const lines = String(text).split('\n'), at = lines.findIndex(l => l.includes(needle)); if (at < 0) return '';
  const n = indent(lines[at]); let up = at - 1;
  while (up >= 0 && !(lines[up].trim() && indent(lines[up]) < n)) up--;
  return up < 0 ? '' : lines.slice(up, close(lines, up) + 1).join('\n');
}

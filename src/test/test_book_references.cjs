const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = process.argv[2] || path.resolve(__dirname, '../..');
const context = vm.createContext({ window: {}, Intl });
for (const file of ['bible-books.js', 'kakao-parser.js', 'book-references.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, 'web/js', file), 'utf8'), context);
}
const { BibleReferences: refs, BOOK_MAP: books, LANGUAGES: languages } = context.window;
const data = JSON.parse(fs.readFileSync(path.join(root, 'web/js/book-references.js'), 'utf8').match(/const names = ([\s\S]*?);\r?\n/)[1]);
const plain = text => text.replace(/[\u2066-\u2069]/g, '');
assert.match(plain(refs.format(books[2], 3, 14, 'he')), /ש.* 3:14$/u);
assert.equal(plain(refs.format(books[2], 3, 14, 'ar')), 'الخروج ٣:١٤');
assert.equal(plain(refs.format(books[2], 3, 14, 'fa')), 'خروج ۳:۱۴');
assert.equal(refs.format(books[2], 3, 14, 'en'), 'Exodus 3:14');
assert.equal(refs.format(books[2], 3, 14, 'ko'), '출애굽기 3장 14절');
assert.equal(refs.format(books[19], 23, 1, 'en', 6), 'Psalms 23:1-6');
assert.equal(refs.format(books[2], 3, null, 'en'), 'Exodus 3');
assert.equal(refs.format(books[2], 3, 14, 'km'), 'និក្ខមនំ 3:14');
assert.match(refs.format(books[66], 1, 1, 'el'), /[\u0370-\u03ff]/u);
assert.match(refs.format(books[2], 3, 14, 'ja'), /[\u3040-\u9fff]/u);
for (const language of languages) {
  for (const book of Object.values(books)) {
    const text = refs.format(book, book.chapters, 1, language.code);
    assert.ok(text.length > 3 && !/undefined|null|NaN/.test(text));
    if (language.code !== 'ko') assert.ok(!/[가-힣]/u.test(text));
    assert.ok(data[language.code][book.code], `${language.code}/${book.code} has native metadata`);
  }
}
console.log(`PASS: ${languages.length} languages × ${Object.keys(books).length} books; native references, RTL numerals, chapter-only and verse ranges`);

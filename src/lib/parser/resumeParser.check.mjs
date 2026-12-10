// Parser self-check: node src/lib/parser/resumeParser.check.mjs
import assert from 'node:assert/strict'
import { docxHtmlToText, parseResumeText, pdfPagesToText } from './resumeParser.js'

const r = parseResumeText(`JOHN SMITH
Senior Software Engineer
Austin, TX | john.smith@mail.com · +44 20 7946 0958 | linkedin.com/in/jsmith

PROFESSIONAL SUMMARY
Engineer with 8 years building payment systems used
by millions of people.

WORK EXPERIENCE
GOOGLE LLC
Senior Software Engineer    Jan 2020 – Present
• Led migration to
AWS
• Cut latency by 40% across checkout and
  reduced infra cost
Developer at Foo (2016 - 2019)
• Shipped v2

Education and Certifications
B.S. Computer Science, MIT, 2016
SKILLS
Languages: JavaScript, SQL
AWS
Projects
My App: https://myapp.io
— Languages —
English (Native), Nepali - Fluent`)

assert.equal(r.basic.fullName, 'JOHN SMITH')
assert.equal(r.basic.jobTitle, 'Senior Software Engineer')
assert.equal(r.basic.phone, '+44 20 7946 0958')
assert.equal(r.basic.location, 'Austin, TX')
assert.equal(r.basic.portfolio, '', 'a project URL is not the portfolio')
assert.equal(r.basic.summary, 'Engineer with 8 years building payment systems used by millions of people.')
const [a, b] = r.experience
assert.deepEqual([a.role, a.company, a.startDate, a.current], ['Senior Software Engineer', 'GOOGLE LLC', '2020-01', true])
assert.deepEqual(a.bullets, ['Led migration to AWS', 'Cut latency by 40% across checkout and reduced infra cost'])
assert.deepEqual([b.role, b.company, b.startDate, b.endDate], ['Developer', 'Foo', '2016', '2019'])
assert.deepEqual([r.education[0].degree, r.education[0].school, r.education[0].gradYear], ['B.S. Computer Science', 'MIT', '2016'])
assert.deepEqual(r.skillGroups.map((g) => [g.label, g.items]), [['Languages', ['JavaScript', 'SQL', 'AWS']]])
assert.deepEqual([r.projects[0].title, r.projects[0].link], ['My App', 'https://myapp.io'])
assert.deepEqual(r.languages.map((l) => [l.name, l.rating]), [['English', 5], ['Nepali', 4]])
assert.equal(r.customSections.length, 0)

for (const phone of ['+977 984-1234567', '+91 98765 43210']) assert.equal(parseResumeText(`Sam Lee\n${phone}`).basic.phone, phone)

console.log('parser core self-check ok')

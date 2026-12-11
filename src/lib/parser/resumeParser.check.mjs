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

// Nothing is lost: unknown text before the first heading, ID numbers, ALL-CAPS content.
const s = parseResumeText('Sam Lee\nCitizen No 1234567890\nVOLUNTEERING\nRED CROSS')
assert.equal(s.basic.phone, '')
assert.match(JSON.stringify(s.customSections), /1234567890.*RED CROSS/)
assert.match(parseResumeText('Sam Lee\nsam@x.com\nI am a developer who worked at Foo for two years.').basic.summary, /developer who worked/)

const t = parseResumeText('Sam Lee\nEmail - sam@x.com\nSkills\nHTML\nSoft Skills\nTeamwork')
assert.deepEqual(t.skillGroups.map((g) => [g.label, g.items]), [['Skills', ['HTML']], ['Soft Skills', ['Teamwork']]])
assert.equal(t.customSections.length, 0)

// PDF: kerned words, two columns and hanging-indent bullets.
const item = (x, y, str, h = 10) => ({ str, width: str.length * 5, height: h, transform: [h, 0, 0, h, x, y] })
assert.equal(pdfPagesToText([{ width: 600, items: [item(50, 700, 'T'), item(55, 700, 'ech Lead'), item(50, 680, '• Built the'), item(60, 668, 'Billing service')] }]), 'Tech Lead\n• Built the Billing service')
const two = []
for (let i = 0; i < 6; i++) two.push(item(40, 700 - i * 14, `left ${i}`), item(250, 700 - i * 14, `right column line number ${i}`, i ? 10 : 18))
assert.match(pdfPagesToText([{ width: 600, items: two }]), /^right column line number 0\n[\s\S]*number 5\nContact\nleft 0\n/)

// The app's own export: "Profile Summary", location under the dates, a second page with a near-empty column.
const own = parseResumeText('Sam Lee\nProfile Summary\nBuilds things.\nEmployment History\nDeveloper, Foo | 2016 - 2019\nSan Francisco, CA (Remote)\n• Shipped v2')
assert.equal(own.basic.summary, 'Builds things.')
assert.deepEqual([own.experience[0].location, own.experience[0].bullets], ['San Francisco, CA (Remote)', ['Shipped v2']])
const page2 = [item(40, 700, 'side only')]
for (let i = 0; i < 6; i++) page2.push(item(250, 700 - i * 14, `second page ${i}`))
assert.match(pdfPagesToText([{ width: 600, items: two }, { width: 600, items: page2 }]), /number 5\nsecond page 0\n[\s\S]*page 5\nContact\n[\s\S]*side only$/)

// A wrapped paragraph is re-joined (next word had no room, same edge and font); a bold title stays apart.
const run = (y, str, fontName = 'r') => ({ ...item(50, y, str), fontName })
const wrapped = [run(700, 'Atlas component library', 'b'), run(686, 'Ships with full coverage, dark tokens and a'), run(672, 'CLI scaffold generator.'), run(658, 'Nomad Salary Explorer', 'b')]
assert.equal(pdfPagesToText([{ width: 600, items: wrapped }]), 'Atlas component library\nShips with full coverage, dark tokens and a CLI scaffold generator.\nNomad Salary Explorer')
const certs = parseResumeText('Sam Lee\nCertifications\nAWS Developer — Associate\nAmazon Web Services · 2024\nScrum Master\n2022').certifications
assert.deepEqual(certs.map((c) => [c.name, c.issuer, c.year]), [['AWS Developer — Associate', 'Amazon Web Services', '2024'], ['Scrum Master', '', '2022']])

assert.equal(parseResumeText('Sam Lee\nReferences\nAvailable upon request').references.print, true)

assert.equal(docxHtmlToText('<p>Skills</p><ul><li>C &amp; Go</li><li>SQL</li></ul>'), 'Skills\n• C & Go\n• SQL')

console.log('parser self-check ok')

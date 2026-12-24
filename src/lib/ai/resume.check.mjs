// node src/lib/ai/resume.check.mjs
import assert from 'node:assert/strict'
import { SCHEMA, sanitise, userPrompt , grounder } from './resume.js'

const facts = [
  'my name is sita thapa. i am work at himalayan java coffee as barista since 2022, i make coffee and handle cash. finish +2 at trinity collage 2021. phone +977 984-1234567, mail sita@example.com github.com/sita. i know js and excel, speak nepali',
]

// Everything they said is kept, including a corrected spelling.
const kept = sanitise(
  {
    fullName: 'Sita Thapa',
    email: 'sita@example.com',
    phone: '9841234567',
    portfolio: 'https://github.com/sita/',
    experience: [{ role: 'Barista', company: 'Himalayan Java Coffee', dates: '2022 — Present', bullets: ['Make coffee'] }],
    education: [{ degree: '+2', school: 'Trinity College', year: '2021' }],
    skills: [{ label: 'Tools', items: ['JavaScript', 'MS Excel'] }],
    languages: [{ name: 'nepali', level: 'Native' }],
  },
  facts,
)
assert.equal(kept.draft.fullName, 'Sita Thapa')
assert.equal(kept.draft.email, 'sita@example.com')
assert.equal(kept.draft.phone, '9841234567')
assert.equal(kept.draft.portfolio, 'https://github.com/sita/')
assert.equal(kept.draft.education[0].school, 'Trinity College')
assert.deepEqual(kept.draft.skills[0].items, ['JavaScript', 'MS Excel'])
assert.equal(kept.resume.experience[0].current, true)
assert.equal(kept.resume.experience[0].dateStr, '2022 — Present')
// No level word was said, so no level is claimed.
assert.deepEqual([kept.resume.languages[0].name, kept.resume.languages[0].level, kept.resume.languages[0].rating], ['Nepali', '', 3])

// Everything invented is removed.
const made = sanitise(
  {
    fullName: 'John Smith',
    email: 'john@gmail.com',
    phone: '9800000000',
    location: 'Kathmandu',
    linkedin: 'linkedin.com/in/sita',
    portfolio: 'sita.dev',
    summary: 'Barista at Himalayan Java. Served 200 customers daily.',
    experience: [
      { role: 'Barista', company: 'Starbucks', dates: '2019 — 2022', bullets: ['Increased sales by 30%', 'Trained five staff', 'Make coffee'] },
      { role: '', company: 'Google' },
    ],
    education: [{ degree: 'Diploma', school: 'Oxford University', year: '2018' }],
    skills: [{ label: 'Soft', items: ['Leadership', 'Communication'] }],
    certifications: [{ name: 'Food Safety Certificate' }],
    awards: [{ title: 'Employee of the Month' }],
    languages: [{ name: 'French' }],
    hobbies: ['Reading'],
  },
  facts,
).draft
for (const key of ['fullName', 'email', 'phone', 'location', 'linkedin', 'portfolio']) assert.equal(made[key], '', key)
assert.equal(made.summary, 'Barista at Himalayan Java.')
assert.equal(made.experience.length, 1)
assert.deepEqual([made.experience[0].company, made.experience[0].dates, made.experience[0].bullets], ['', '', ['Make coffee']])
assert.deepEqual([made.education[0].school, made.education[0].year], ['', ''])
for (const key of ['skills', 'certifications', 'awards', 'languages', 'hobbies']) assert.deepEqual(made[key], [], key)

// Malformed output never throws.
for (const bad of [null, 'text', [], { experience: 'x', skills: {}, education: [null, 5], summary: 42 }]) {
  assert.equal(sanitise(bad, facts).draft.summary, '')
}
assert.equal(sanitise({ fullName: 'N/A', jobTitle: 'x'.repeat(500) }, facts).draft.jobTitle.length, 80)

// A question gives the model context but is never a source of facts.
assert.match(userPrompt([{ text: '2020', question: 'When did you join Google?' }], null), /answering "When did you join Google\?"/)
assert.equal(sanitise({ experience: [{ role: 'Barista', company: 'Google' }] }, ['2020']).draft.experience[0].company, '')

// Both providers need closed objects with every key required.
const strict = (s) => {
  if (s.type === 'object') {
    assert.equal(s.additionalProperties, false)
    assert.deepEqual(s.required, Object.keys(s.properties))
    Object.values(s.properties).forEach(strict)
  } else if (s.items) strict(s.items)
}
strict(SCHEMA)

assert.equal(sanitise({ fullName: '[Your Name]' }, facts).draft.fullName, '')
assert.equal(grounder(['i speak nepali']).name('Neapali'), 'Nepali')
assert.equal(grounder(['Prithvi Narayan Univercity']).name('Prithvi Narayan University'), 'Prithvi Narayan University')

console.log('ai sanitiser checks passed')

/** The hero and editor-preview sheet, drawn at 320x452 and scaled by --z. */
export function Paper({ bold, name = 'Shrawan Karki', role = 'Frontend Developer & UI/UX Designer', location = 'Morang, Nepal', website = 'shrawankarki.com.np' }) {
  const head = (
    <>
      <h4>{name}</h4>
      <div className="role">{role}</div>
      <small>{[location, website, 'github.com/Frontend-fuchhey'].filter(Boolean).join(' · ')}</small>
    </>
  )
  const body = (
    <>
      <h5>Profile</h5>
      <p>I design it, then I build it. I turn Figma frames into interfaces that are clean, fast and accessible.</p>
      <h5>Experience</h5>
      <p>
        <b>Frontend Developer, Rato Topi IT Team</b><br />Aug 2026 – Present<br />
        • Built an OS-style portfolio with draggable, resizable windows.<br />
        • Made layouts work from desktop down to phone.
      </p>
      <p style={{ marginTop: 5 }}><b>Freelance Developer</b> · 2025 – 2026<br />• Turned Figma prototypes into pixel-accurate interfaces.</p>
      <h5>Projects</h5>
      <p><b>NagarYojana</b>: what Biratnagar’s wards are building<br /><b>GarmentFlow</b>: ERP for garment makers</p>
      <h5>Education</h5>
      <p><b>BSc (Hons) Computing</b>, Itahari International College · 2024 – Present</p>
      <h5>Skills</h5>
      <div className="tags">
        {['React', 'Next.js', 'TypeScript', 'Tailwind', 'Node.js', 'Supabase', 'Figma'].map((t) => <span key={t}>{t}</span>)}
      </div>
    </>
  )
  return (
    <div className="sheet">
      {bold ? (
        <div className="pp bold"><header>{head}</header><div className="body">{body}</div></div>
      ) : (
        <div className="pp">{head}{body}</div>
      )}
    </div>
  )
}

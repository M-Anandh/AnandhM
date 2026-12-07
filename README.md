# Anandh M — Portfolio

Static site (HTML/CSS/JS, no build step). The 3D globe and torus use a built-in Canvas renderer, so there are no dependencies.

## Deploy on Vercel
1. Push this folder to a GitHub repo (or run `vercel` inside it).
2. Framework preset: **Other**. Build command: none. Output directory: `.` (root).

## Edit your content
- `js/config.js`: LinkedIn, GitHub, InIsai links, **phone number** (empty = placeholder shown).
- `js/data.js`: experience, skills, projects, education, **certifications** (edit exact titles here).
- `assets/resume/Anandh_M_Resume.pdf`: file behind every Download Resume button. `Anandh_M_Resume.docx` is the editable copy with a phone placeholder.
- `assets/img/profile.*`: portrait. The untouched original is in `assets/original/`.

Email is set in `js/config.js` (`email`). Formspree: replace `YOUR_FORM_ID` in `formspree`.

Project images: drop files into `assets/projects/skillswap/` (find.jpg, chatting.jpg, creator.png, booking.png, adminda.png, ann.png, all.png) and `assets/projects/bonafide/` (bf-modules.png, bf-register.png, bf-login.png, bf-status.png, bf-staff.png, bf-hod.png, bf-certificate.png). Or rename entries in `js/data.js`.

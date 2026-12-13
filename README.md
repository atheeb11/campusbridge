# UniConnect

UniConnect is a hackathon MVP for connecting international students, universities, and lecturers. It focuses on the roadmap's P0 journey: a role-based demo profile, a social/academic feed, student follows, and a sourced global-opportunities catalogue with Gemini matching.

## Run locally

Requires Node.js 20 or newer. No packages are needed.

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## Enable Gemini

The public GitHub Pages site is a static demo, so Gemini requests are not enabled there. To use the opportunity matcher or post translation locally, set a Gemini API key on the server:

```bash
GEMINI_API_KEY=your_key_here npm start
```

The key remains server-side. The opportunity assistant is instructed to use only the official-source catalogue and not invent eligibility, funding, or deadlines. Always confirm current information on the linked source.

## Public demo

The static demo is published at [https://atheeb11.github.io/campusbridge/](https://atheeb11.github.io/campusbridge/). Its profile, likes, follows, saved opportunities, and application statuses are stored only in the current browser. There is no real login, shared database, or cross-device persistence.

## MVP scope

- Student, University, and Lecturer demo profile types; profiles are explicitly marked unverified
- Home feed with For You, Following, Global, post creation, likes, comments, and search
- Global opportunity catalogue with type/region filters, official source links, saved items, and local application status
- Gemini opportunity matching and post translation when the Node backend is configured
- Responsive desktop and mobile layouts

Messaging and courses are later roadmap phases and are not implemented in this MVP.

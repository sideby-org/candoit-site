import type { ReactNode } from 'react'
import { AUTHORITY, COMPANY, HOSTING } from './company'

/** Renders a company value, highlighting it while it is still a [placeholder]. */
export function V({ v }: { v: string | number }) {
  const s = String(v)
  return s.startsWith('[') ? <mark className="todo" title="Placeholder — set in src/legal/company.ts">{s}</mark> : <>{s}</>
}

const Mail = ({ to }: { to: string }) => (to.startsWith('[') ? <V v={to} /> : <a href={`mailto:${to}`}>{to}</a>)

export type LegalDoc = { slug: string; title: string; intro: string; body: ReactNode }

const privacy: LegalDoc = {
  slug: 'privacy',
  title: 'Privacy policy',
  intro: 'How Sideby collects, uses and protects your personal data on this website and in the Sideby app.',
  body: (
    <>
      <h2 id="who">1. Who we are</h2>
      <p>
        The controller of your personal data is <V v={COMPANY.legalName} />, <V v={COMPANY.legalForm} />, registered office at{' '}
        <V v={COMPANY.address} />, enterprise number <V v={COMPANY.enterpriseNumber} /> (“Sideby”, “we”, “us”).
      </p>
      <p>
        For anything about your data, write to <Mail to={COMPANY.privacyEmail} />.
      </p>

      <h2 id="scope">2. What this policy covers</h2>
      <p>
        This policy applies to the Sideby website and to the Sideby app, including Sid, the assistant inside the app. It follows the EU
        General Data Protection Regulation (GDPR) and Belgian data protection law.
      </p>

      <h2 id="data">3. The data we collect</h2>
      <h3>On this website</h3>
      <ul>
        <li>
          <strong>Contact form:</strong> your name, email address, the topic you choose and your message.
        </li>
        <li>
          <strong>Technical data:</strong> our hosting provider processes your IP address, browser type and the pages requested, so the
          site can be delivered and protected against abuse. This website sets no cookies and uses no analytics or advertising trackers.
        </li>
      </ul>
      <h3>In the Sideby app</h3>
      <ul>
        <li>
          <strong>Account:</strong> your email address, name and the profile details you add.
        </li>
        <li>
          <strong>Location:</strong> the address or area you give us, which we convert to approximate coordinates to show you what is
          nearby and to show your posts to neighbours.
        </li>
        <li>
          <strong>What you publish:</strong> listings, events, photos, announcements and event registrations.
        </li>
        <li>
          <strong>Messages:</strong> conversations with other neighbours, and your conversations with Sid.
        </li>
        <li>
          <strong>Safety:</strong> reports and blocks you make or that concern you.
        </li>
        <li>
          <strong>Technical data:</strong> logs of requests and errors, used to keep the service running and secure.
        </li>
      </ul>

      <h2 id="purposes">4. Why we use it, and our legal basis</h2>
      <table>
        <thead>
          <tr>
            <th>Purpose</th>
            <th>Legal basis (GDPR art. 6)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Answering your contact form message</td>
            <td>Your consent, which you can withdraw at any time</td>
          </tr>
          <tr>
            <td>Providing the app: your account, posts, messages, Sid and showing nearby activity</td>
            <td>Performance of our contract with you (the Terms of use)</td>
          </tr>
          <tr>
            <td>Keeping the community safe: moderation, reports, blocks, preventing abuse</td>
            <td>Our legitimate interest in a safe service, and legal obligations</td>
          </tr>
          <tr>
            <td>Security, error monitoring and service logs</td>
            <td>Our legitimate interest in a reliable, secure service</td>
          </tr>
          <tr>
            <td>Complying with the law and answering lawful requests</td>
            <td>Legal obligation</td>
          </tr>
        </tbody>
      </table>
      <p>We do not sell your data, use it for advertising, or make decisions about you that have legal or similarly significant effects based solely on automated processing.</p>

      <h2 id="sid">5. Sid and artificial intelligence</h2>
      <p>
        When you chat with Sid, your messages and the context needed to answer (for example, nearby listings) are sent to AI language
        models through our AI provider, OpenRouter, to generate Sid’s replies and to turn what you write into draft listings or events.
        Sid can make mistakes: always check a draft before you publish it.
      </p>
      <p>
        Please don’t share sensitive information (health, finances, identity documents) with Sid. <V v="[Confirm: we use model providers that do not train on API data.]" />
      </p>

      <h2 id="sharing">6. Who we share data with</h2>
      <p>
        <strong>Other neighbours</strong> see what you choose to publish (your listings, events and public profile) and the messages you
        send them. Your exact address is not shown to other users.
      </p>
      <p>We use these service providers (processors), bound by data processing agreements:</p>
      <ul>
        <li>
          <strong>Amazon Web Services</strong>: hosting, sign-in, file storage and notifications, in {HOSTING.region}.
        </li>
        <li>
          <strong>Neon</strong>: database hosting. <V v="[Confirm Neon region, e.g. EU (Frankfurt)]" />
        </li>
        <li>
          <strong>OpenRouter</strong> and the AI model providers it routes to: generating Sid’s replies.
        </li>
        <li>
          <strong>Google</strong> (Maps Platform): converting addresses into map coordinates.
        </li>
        <li>
          <V v="[Contact form email provider, e.g. Amazon SES, once configured]" />: delivering contact form messages to us.
        </li>
      </ul>
      <p>We may also disclose data when required by law, or to protect the rights and safety of our users.</p>

      <h2 id="transfers">7. Transfers outside the EU</h2>
      <p>
        Our main hosting is in the EU. Some providers (such as OpenRouter, AI model providers and Google) may process data in the United
        States or elsewhere. When that happens, we rely on the EU–US Data Privacy Framework where the provider is certified, or on the
        European Commission’s Standard Contractual Clauses.
      </p>

      <h2 id="retention">8. How long we keep it</h2>
      <ul>
        <li>
          <strong>Contact form messages:</strong> up to <V v={COMPANY.contactRetentionMonths} /> months after we last reply, unless the
          conversation becomes an ongoing relationship.
        </li>
        <li>
          <strong>Account and published content:</strong> for as long as your account exists. When you delete your account, we delete or
          anonymise your data, except what we must keep by law or to handle an open safety report.
        </li>
        <li>
          <strong>Service logs:</strong> up to 3 months.
        </li>
      </ul>

      <h2 id="rights">9. Your rights</h2>
      <p>You have the right to:</p>
      <ul>
        <li>access your data and get a copy of it;</li>
        <li>correct inaccurate data;</li>
        <li>delete your data (you can delete your account yourself from your profile in the app);</li>
        <li>restrict or object to processing based on our legitimate interests;</li>
        <li>receive your data in a portable format;</li>
        <li>withdraw consent at any time, without affecting earlier processing.</li>
      </ul>
      <p>
        Email <Mail to={COMPANY.privacyEmail} /> to use these rights. We answer within one month. You can also complain to the{' '}
        <a href={AUTHORITY.url} rel="noopener noreferrer">
          {AUTHORITY.name}
        </a>
        , {AUTHORITY.address}.
      </p>

      <h2 id="children">10. Age</h2>
      <p>
        Sideby is for people aged <V v={COMPANY.minimumAge} /> and over. We don’t knowingly collect data from younger children; if you
        think a child has given us data, contact us and we will delete it.
      </p>

      <h2 id="security">11. Security</h2>
      <p>
        Data is encrypted in transit, access is restricted to the people and systems that need it, and sign-in is handled by a dedicated
        authentication service. No system is perfectly secure: if a breach affects you, we will tell you and the authority as the law
        requires.
      </p>

      <h2 id="changes">12. Changes</h2>
      <p>
        We’ll update this page when our practices change and change the date at the top. If a change is significant, we’ll tell you in the app
        or by email before it applies.
      </p>
    </>
  ),
}

const terms: LegalDoc = {
  slug: 'terms',
  title: 'Terms of use',
  intro: 'The rules for using Sideby. Please read them: by creating an account, you agree to them.',
  body: (
    <>
      <h2 id="about">1. About Sideby</h2>
      <p>
        Sideby is a neighbourhood app operated by <V v={COMPANY.legalName} /> (enterprise number <V v={COMPANY.enterpriseNumber} />). It
        helps neighbours lend, give away, ask for help, organise events and talk to each other, with the help of Sid, an AI assistant.
      </p>

      <h2 id="account">2. Your account</h2>
      <ul>
        <li>
          You must be at least <V v={COMPANY.minimumAge} /> years old.
        </li>
        <li>Give accurate information, and keep your sign-in details to yourself. You are responsible for what happens on your account.</li>
        <li>One person, one account. Accounts for businesses or bots are not allowed without our written agreement.</li>
        <li>You can delete your account at any time from your profile.</li>
      </ul>

      <h2 id="community">3. Community rules</h2>
      <p>Sideby works because neighbours trust each other. You agree not to:</p>
      <ul>
        <li>harass, threaten, discriminate against or impersonate anyone;</li>
        <li>offer, request or arrange anything illegal, dangerous or stolen (including weapons, drugs, alcohol to minors, or recalled products);</li>
        <li>post spam, advertising or commercial offers disguised as neighbourly ones, unless a feature explicitly allows it;</li>
        <li>share other people’s personal data without their permission;</li>
        <li>post content that is hateful, sexual, violent or that infringes someone else’s rights;</li>
        <li>misuse the service, for example by scraping it, overloading it or trying to get around its security or limits.</li>
      </ul>
      <p>Use the report and block tools when something isn’t right. We review reports and may act on them.</p>

      <h2 id="exchanges">4. Lending, giving and meeting up</h2>
      <p>
        Sideby puts neighbours in touch. Any loan, gift, help or event is an arrangement between the people involved, and Sideby is not a
        party to it. We don’t check items, people or events, and we don’t guarantee their quality, safety or legality.
      </p>
      <p>
        Use common sense: meet in a safe place when you can, check items before using them, return borrowed things on time and in the same
        condition, and agree clearly on what happens if something breaks.
      </p>

      <h2 id="sid">5. Sid, the AI assistant</h2>
      <p>
        Sid uses artificial intelligence to understand your messages, suggest matches and draft listings and events. Sid can be wrong or
        incomplete. Check drafts before you publish them; you are responsible for what you publish. Sid is not a source of professional,
        legal, medical or safety advice. Daily usage limits may apply.
      </p>

      <h2 id="content">6. Your content</h2>
      <p>
        You keep ownership of what you post. You give us a free, non-exclusive licence to host, display and adapt it (for example, resize a
        photo) only to run and improve Sideby, for as long as it stays on the service. You confirm that you have the right to post it.
      </p>

      <h2 id="moderation">7. Moderation and suspension</h2>
      <p>
        We may remove content or suspend or close accounts that break these terms or the law, or that put others at risk. Where reasonable,
        we’ll tell you why and give you a chance to respond. You can contest a decision by emailing <Mail to={COMPANY.email} />.
      </p>

      <h2 id="service">8. The service</h2>
      <p>
        Sideby is free to use. We work to keep it available and safe, but we provide it “as is” and may change, pause or stop features.
        We’ll give reasonable notice of significant changes where we can.
      </p>

      <h2 id="liability">9. Liability</h2>
      <p>
        To the extent permitted by law, we are not liable for indirect damage, or for damage arising from arrangements between users, from
        content posted by users, or from Sid’s suggestions. Nothing in these terms limits liability for intent or gross negligence, or your
        rights as a consumer under Belgian and EU law.
      </p>

      <h2 id="ip">10. Our intellectual property</h2>
      <p>The Sideby name, logo, Sid character, design and software belong to us. Don’t use them without our written permission.</p>

      <h2 id="changes">11. Changes to these terms</h2>
      <p>
        We may update these terms. We’ll tell you about significant changes at least 30 days before they apply. If you keep using Sideby
        after that, the new terms apply; if you don’t agree, you can delete your account.
      </p>

      <h2 id="law">12. Applicable law</h2>
      <p>
        These terms are governed by Belgian law. Disputes go to the courts of Brussels, without depriving consumers of the protection of the
        courts and mandatory rules of their country of residence. Questions? Write to <Mail to={COMPANY.email} />.
      </p>
    </>
  ),
}

const cookies: LegalDoc = {
  slug: 'cookies',
  title: 'Cookie policy',
  intro: 'Short version: this website uses no cookies, and the app only uses the ones needed to keep you signed in.',
  body: (
    <>
      <h2 id="what">1. What cookies are</h2>
      <p>
        Cookies are small files a website stores in your browser. Similar technologies, such as local storage, work in a similar way. This
        policy covers both.
      </p>

      <h2 id="website">2. This website</h2>
      <p>
        This website sets <strong>no cookies</strong> and uses no analytics, advertising or social-media trackers. Our font and images are
        served from our own domain, so visiting the site doesn’t share your data with third parties such as font services.
      </p>

      <h2 id="app">3. The Sideby app</h2>
      <p>The app uses only strictly necessary cookies, which don’t need consent under Belgian law:</p>
      <table>
        <thead>
          <tr>
            <th>Cookie</th>
            <th>Purpose</th>
            <th>Duration</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Session cookie</td>
            <td>Keeps you signed in securely</td>
            <td>Until you sign out or the session expires</td>
          </tr>
          <tr>
            <td>Security (CSRF) cookie</td>
            <td>Protects sign-in and forms against forgery</td>
            <td>Session</td>
          </tr>
          <tr>
            <td>Sign-in flow cookies</td>
            <td>Complete the sign-in process with our authentication service</td>
            <td>A few minutes</td>
          </tr>
        </tbody>
      </table>

      <h2 id="changes">4. If this changes</h2>
      <p>
        If we ever add analytics or other non-essential cookies, we’ll ask for your consent first and update this page.
      </p>

      <h2 id="control">5. Controlling cookies</h2>
      <p>
        You can delete or block cookies in your browser settings. Blocking the app’s necessary cookies will stop you from signing in.
        Questions? Write to <Mail to={COMPANY.privacyEmail} />.
      </p>
    </>
  ),
}

const legalNotice: LegalDoc = {
  slug: 'legal-notice',
  title: 'Legal notice',
  intro: 'Information about the publisher of this website, as required by Belgian law (Code of Economic Law, art. XII.6).',
  body: (
    <>
      <h2 id="publisher">1. Publisher</h2>
      <dl>
        <dt>Company</dt>
        <dd>
          <V v={COMPANY.legalName} />, <V v={COMPANY.legalForm} />
        </dd>
        <dt>Registered office</dt>
        <dd>
          <V v={COMPANY.address} />
        </dd>
        <dt>Enterprise number (BCE/KBO)</dt>
        <dd>
          <V v={COMPANY.enterpriseNumber} />
        </dd>
        <dt>VAT</dt>
        <dd>
          <V v={COMPANY.vatNumber} />
        </dd>
        <dt>Email</dt>
        <dd>
          <Mail to={COMPANY.email} />
        </dd>
        <dt>Responsible for publication</dt>
        <dd>
          <V v={COMPANY.publisher} />
        </dd>
      </dl>

      <h2 id="hosting">2. Hosting</h2>
      <p>
        This website and the Sideby app are hosted by {HOSTING.name}, {HOSTING.address}, in the {HOSTING.region} region.
      </p>

      <h2 id="ip">3. Intellectual property</h2>
      <p>
        The content of this website (text, illustrations, 3D scenes, logo, the Sid character and the Sideby name) is protected by
        intellectual property law and belongs to <V v={COMPANY.legalName} /> unless stated otherwise. The Geist typeface is used under the
        SIL Open Font License. You may not reproduce the content without our written permission.
      </p>

      <h2 id="liability">4. Liability</h2>
      <p>
        We take care to keep this website accurate and available, but can’t guarantee it is free of errors or interruptions. The example
        conversations and places shown are illustrations. We are not responsible for the content of external websites we link to.
      </p>

      <h2 id="law">5. Applicable law</h2>
      <p>This website is governed by Belgian law. Disputes are subject to the courts of Brussels.</p>
    </>
  ),
}

export const DOCS: Record<string, LegalDoc> = { privacy, terms, cookies, 'legal-notice': legalNotice }

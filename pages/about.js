import Head from 'next/head'
import Link from 'next/link'
import { Nav, Reveal, SectionLabel } from '../components/ui'
import Footer from '../components/Footer'
import { useAuth } from '../lib/auth'

export default function About() {
  const { user } = useAuth()

  return (
    <>
      <Head>
        <title>About LeO AI | Australian AI Education</title>
        <meta name="description" content="learningonline.ai is an Australian-owned AI education platform helping individuals, parents, businesses and leaders understand AI — without the hype." />
      <link rel="canonical" href="https://www.learningonline.ai/about" />
      </Head>

      <Nav user={user} />

      <main className="min-h-screen pt-24">
        {/* ── Hero ── */}
        <section className="py-16">
          <div className="max-w-3xl mx-auto px-6">
            <Reveal>
              <SectionLabel>About Us</SectionLabel>
              <h1 className="font-display font-bold text-4xl mb-6">
                Helping people feel more confident about AI.
              </h1>
              <p className="text-muted text-lg leading-relaxed mb-4">
                AI is moving quickly, and for many people, that creates uncertainty, pressure, and anxiety.
              </p>
              <p className="text-muted text-lg leading-relaxed">
                learningonline.ai was created to help individuals, parents, businesses, and leaders better understand AI in a practical and approachable way — without the hype.
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── Why We Exist ── */}
        <section className="py-14 border-t border-white/5">
          <div className="max-w-3xl mx-auto px-6">
            <Reveal>
              <h2 className="font-display font-bold text-2xl mb-5">Why We Exist</h2>
              <p className="text-muted leading-relaxed mb-4">
                Most AI education falls into two camps: highly technical content built for engineers, or sensationalised commentary designed to generate fear. Neither helps the people who actually need clarity — professionals trying to do their jobs, parents trying to guide their children, and business leaders trying to make informed decisions.
              </p>
              <p className="text-muted leading-relaxed mb-4">
                We built learningonline.ai to fill that gap. Every module is designed to reduce AI anxiety through clarity — practical frameworks, real-world examples, and honest guidance about what AI can and cannot do.
              </p>
              <p className="text-muted leading-relaxed">
                The focus is always on helping people make informed decisions, not on selling them a future that doesn't exist yet.
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── Australian Owned ── */}
        <section className="py-14 border-t border-white/5">
          <div className="max-w-3xl mx-auto px-6">
            <Reveal>
              <h2 className="font-display font-bold text-2xl mb-5">Australian-Based and Owned</h2>
              <p className="text-muted leading-relaxed">
                learningonline.ai is proudly Australian-owned and built with a practical mindset focused on helping people and organisations adapt confidently to a changing world. Our content reflects the directness, pragmatism, and no-nonsense clarity that Australian professionals expect.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="py-14 border-t border-white/5"><div className="max-w-3xl mx-auto px-6"><h2 className="font-display font-bold text-2xl mb-5">How the curriculum is designed</h2><p className="text-muted leading-relaxed mb-4">Each professional module has a stated learning outcome and practical deliverable. The curriculum focuses on choosing appropriate tools, mapping real tasks, verifying outputs, designing human oversight and measuring outcomes. It is independent, self-paced professional education, not an accredited qualification or a guarantee of employment or implementation success.</p><p className="text-muted leading-relaxed mb-4">We encourage you to compare the material with free vendor resources before purchasing. Model references and pricing examples are reviewed as the landscape changes; paid plans include 12 months of content updates.</p><Link href="/curriculum" className="text-blue-bright font-semibold">Inspect the complete syllabus and worked examples →</Link></div></section>
        <section className="py-14 border-t border-white/5"><div className="max-w-3xl mx-auto px-6"><div className="rounded-3xl border border-slate-200 p-7 md:p-9" style={{background:'#fff',color:'#111827'}}><p className="text-xs font-semibold tracking-widest uppercase" style={{color:'#3458e8'}}>The experience behind LeO AI</p><h2 className="font-display font-bold text-3xl mt-3" style={{color:'#111827'}}>Built on practical enterprise experience.</h2><p className="mt-2 text-sm font-medium" style={{color:'#475569'}}>Enterprise transformation · Business operations · Technology delivery · Applied AI</p><p className="mt-5 leading-relaxed" style={{color:'#334155'}}>LeO AI draws on hands-on experience in complex enterprise environments, bringing together business operations, technology transformation, process design, reporting and analytics, architecture, governance and delivery. This includes translating business needs into solution designs, aligning stakeholders, establishing operating frameworks, improving service delivery and enabling teams to use data and automation more effectively.</p><p className="mt-4 leading-relaxed" style={{color:'#334155'}}>That experience extends to practical AI adoption: identifying meaningful use cases, evaluating tools and models, designing human-in-the-loop workflows, developing AI-enabled applications and prototypes, and considering security, data protection, operational readiness and the economics of implementation.</p><div className="mt-6 grid sm:grid-cols-2 gap-4">{[['Business and transformation','Connecting business priorities, operating models, stakeholder needs and delivery outcomes.'],['Architecture and implementation','Turning requirements into practical designs, integrated workflows, automation and AI-enabled solutions.'],['Governance and assurance','Embedding accountability, risk management, data quality, compliance and human oversight.'],['Value and continuous improvement','Using reporting, measurement, feedback and iterative delivery to assess whether technology is solving the intended problem.']].map(([title,description])=><div key={title} className="rounded-2xl border border-slate-200 p-4"><h3 className="font-semibold text-sm" style={{color:'#111827'}}>{title}</h3><p className="mt-2 text-sm leading-relaxed" style={{color:'#475569'}}>{description}</p></div>)}</div><p className="mt-6 leading-relaxed" style={{color:'#334155'}}>These perspectives shape the curriculum: start with a real problem, understand the context, design the workflow, establish appropriate controls and measure the outcome. The aim is to help learners make informed decisions and develop useful outputs they can test in their own environment, rather than simply memorising concepts or pursuing a credential.</p><Link href="/curriculum#samples" className="inline-block mt-5 font-semibold text-sm" style={{color:'#3458e8'}}>Explore worked examples →</Link></div></div></section>
        {/* ── Closing ── */}
        <section className="py-14 border-t border-white/5">
          <div className="max-w-3xl mx-auto px-6">
            <Reveal>
              <div className="p-8 rounded-2xl border border-white/8 bg-white/[0.02]">
                <p className="text-lg text-white/80 leading-relaxed mb-3">
                  The goal isn't to turn everyone into AI experts.
                </p>
                <p className="text-muted leading-relaxed">
                  It's to help people feel more informed, more capable, and more confident navigating what comes next.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

      </main>
      <Footer variant="light" />
    </>
  )
}

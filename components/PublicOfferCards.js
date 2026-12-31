import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, Check, ChevronDown, Compass, UsersRound, BriefcaseBusiness, ClipboardCheck, FileSpreadsheet, BookOpen } from 'lucide-react'
import { useAuth } from '../lib/auth'
import RegionSelector from './RegionSelector'
import { useRegion } from '../lib/region'
import { REGIONAL_PRICING, getPriceLabel } from '../data/tiers'
import { useTranslation } from '../lib/i18n'
import styles from '../styles/PublicOffers.module.css'

function PathGuide({ t }) {
  const [open, setOpen] = useState(false)
  const [goal, setGoal] = useState(null)
  const [depth, setDepth] = useState(null)
  const result = goal === 'family' ? 'family' : goal === 'explore' ? 'explore' :
    goal === 'work' && depth ? (depth === 'structured' ? 'pro' : 'explore') : null
  const reset = () => { setGoal(null); setDepth(null) }
  const goTo = result === 'pro' ? '#professional-course' : result === 'family' ? '#family-course' : '/practical-toolkit'
  return <div className={styles.guide} data-testid="path-guide">
    <button type="button" aria-expanded={open} aria-controls="path-guide-body" className={styles.guideToggle} onClick={() => setOpen(v => !v)}>
      <Compass size={23} aria-hidden="true" />
      <span><strong>{t('offers.guideTitle')}</strong><small>{t('offers.guideIntro')}</small></span>
      <ChevronDown aria-hidden="true" className={open ? styles.rotated : ''} size={20}/>
    </button>
    {open && <div className={styles.guideBody} id="path-guide-body">
      {!result && <fieldset className={styles.question}>
        <legend>{t(goal === 'work' ? 'offers.guideQuestionTwo' : 'offers.guideQuestionOne')}</legend>
        <div className={styles.options}>
          {(goal === 'work' ? ['starter','structured'] : ['family','work','explore']).map(option =>
            <button key={option} type="button" data-testid={'guide-option-'+option} className={styles.option}
              onClick={() => goal === 'work' ? setDepth(option) : setGoal(option)}>
              {t('offers.guideOptions.'+option)} <ArrowRight size={15} aria-hidden="true"/>
            </button>)}
        </div>
        {goal === 'work' && <button className={styles.textButton} type="button" onClick={reset}>{t('offers.guideBack')}</button>}
      </fieldset>}
      {result && <div className={styles.result} role="status" data-testid="guide-result">
        <strong>{t('offers.guideResults.'+result+'.title')}</strong>
        <p>{t('offers.guideResults.'+result+'.description')}</p>
        <div className={styles.resultActions}>
          {goTo[0] === '#' ? <a className={styles.resultLink} href={goTo}>{t('offers.guideResults.'+result+'.cta')} <ArrowRight size={15} aria-hidden="true"/></a> :
            <Link className={styles.resultLink} href={goTo}>{t('offers.guideResults.'+result+'.cta')} <ArrowRight size={15} aria-hidden="true"/></Link>}
          {result !== 'family' && <Link href={result === 'pro' ? '/preview' : '/ai-readiness'} className={styles.secondary}>{t(result === 'pro' ? 'offers.tryLessons' : 'offers.readiness')}</Link>}
          <button type="button" className={styles.textButton} onClick={reset}>{t('offers.guideReset')}</button>
        </div>
      </div>}
    </div>}
  </div>
}

export default function PublicOfferCards({ headingLevel = 'h3' }) {
  const { user } = useAuth()
  const regional = useRegion()
  const { region, loading, source } = regional
  const { t, lang, setLang } = useTranslation()
  const H = headingLevel
  const config = REGIONAL_PRICING[region]
  const pro = user?.tier === 'pro'
  const journey = user?.tier === 'journey'
  return <div className={styles.surface}>
    <PathGuide t={t}/>
    <div className={styles.cards} data-testid="public-offer-cards">
      <article id="family-course" className={styles.card} data-testid="offer-parents">
        <div className={styles.cardIcon}><UsersRound size={22} aria-hidden="true"/></div>
        <H data-testid="pricing-title-parents" className={styles.cardTitle}>{t('offers.freeTitle')}</H>
        <div className={styles.freePrice} data-testid="offer-price-parents">{t('offers.freePrice')} <span>{t('offers.freePayment')}</span></div>
        <p className={styles.description}>{t('offers.freeDescription')}</p>
        <ul className={styles.features}>{t('offers.freeFeatures').map(f=><li key={f}><Check size={17} aria-hidden="true"/><span>{f}</span></li>)}</ul>
        <Link href="/parent-guide" className={styles.secondary}>{t('offers.familyGuide')} <ArrowRight size={14} aria-hidden="true"/></Link>
        <Link href={user ? '/parents' : '/signup?redirect=/parents'} data-testid="offer-primary-parents" className={styles.primary}>{user?t('offers.continue'):t('offers.freeCTA')} <ArrowRight size={17} aria-hidden="true"/></Link>
      </article>
      <article id="professional-course" className={styles.card+' '+styles.professional} data-testid="offer-pro">
        <div className={styles.cardIcon}><BriefcaseBusiness size={22} aria-hidden="true"/></div>
        <H data-testid="pricing-title-pro" className={styles.cardTitle}>{t('offers.professionalTitle')}</H>
        <div className={styles.price} data-testid="offer-price-pro" aria-live="polite">{loading ? '—' : config ? <>{getPriceLabel('pro',region)} <span>{config.currency}</span></> : <span>{t('offers.chooseCountry')}</span>}</div>
        <p className={styles.payment}>{t('offers.oneTime')}</p>
        {!pro && <div className={styles.pricingCountry}><RegionSelector state={regional}/>{!loading && !config && <p role="status">{t('offers.unknownCountry')}</p>}</div>}
        <p className={styles.description}>{t('offers.professionalDescription')}</p>
        <ul className={styles.features}>{t('offers.professionalFeatures').map(f=><li key={f}><Check size={17} aria-hidden="true"/><span>{f}</span></li>)}</ul>
        <Link href="/curriculum#full-syllabus" className={styles.secondary}>{t('offers.syllabus')} <ArrowRight size={14} aria-hidden="true"/></Link>
        <Link href={pro?'/dashboard':'/checkout?tier=pro'} data-testid="offer-primary-pro" className={styles.primary}>{pro?t('offers.continue'):journey?t('offers.upgrade'):t('offers.professionalCTA')} <ArrowRight size={17} aria-hidden="true"/></Link>
      </article>
    </div>
    <div className={styles.tryRow}>
      <div><strong>{t('offers.tryHeading')}</strong><p>{t('offers.tryIntro')}</p></div>
      <Link href={user?'/dashboard':'/signup?redirect=/dashboard'} className={styles.secondary}>{t('offers.trial')} <ArrowRight size={15} aria-hidden="true"/></Link>
    </div>
    <div className={styles.toolSection}>
      <h3>{t('offers.toolsHeading')}</h3>
      <p>{t('offers.toolsIntro')}</p>
      <div className={styles.tools}>
        {[[ClipboardCheck,'/ai-readiness','readiness','readinessDescription'],[FileSpreadsheet,'/practical-toolkit','toolkit','toolkitDescription'],[BookOpen,'/preview','tryLessons','previewDescription']].map(([Icon,href,title,description]) =>
          <Link href={href} key={href} className={styles.tool}><Icon aria-hidden="true" size={21}/><span><strong>{t('offers.'+title)}</strong><small>{t('offers.'+description)}</small></span><ArrowRight size={15} aria-hidden="true"/></Link>
        )}
      </div>
    </div>
    <div className={styles.locale}>
      <label htmlFor="offer-language">{t('offers.language')}</label>
      <select id="offer-language" aria-label="Offer language" value={lang} onChange={event=>setLang(event.target.value)}>
        <option value="en">English</option><option value="hi">हिन्दी</option><option value="tl">Filipino</option>
      </select>
      {lang!=='en' && <small>{t('offers.englishLessons')}</small>}
    </div>
    {source==='url' && <p role="status" className={styles.preview}>{t('offers.regionalPreview')}</p>}
  </div>
}

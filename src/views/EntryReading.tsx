import { gazetteerEntries, getEntry } from '@/i18n/entries'
import { LANG_META, type Lang } from '@/i18n/config'
import { messages } from '@/i18n/t'
import { loadEntryMarkdown, parseEntryMarkdown, type InlineNode } from '@/lib/entry-markdown'
import { withLocale } from '@/lib/i18n-path'

function Inline({ nodes }: { nodes: InlineNode[] }) {
    return (
        <>
            {nodes.map((node, i) => {
                if (node.type === 'strong') return <strong key={i}>{node.text}</strong>
                if (node.type === 'a') {
                    return (
                        <a key={i} href={node.href}>
                            {node.text}
                        </a>
                    )
                }
                return <span key={i}>{node.text}</span>
            })}
        </>
    )
}

export default function EntryReading({ lang, slug }: { lang: Lang; slug: string }) {
    const entry = getEntry(slug)
    if (!entry) return null

    const isEn = lang === 'en'
    const { t } = messages(lang)
    const parsed = parseEntryMarkdown(loadEntryMarkdown(entry.slug), lang)
    const title = t(`entries.${entry.slug}.title`)
    const excerpt = t(`entries.${entry.slug}.excerpt`)
    const showHero = Boolean(entry.heroSlot && entry.imagerySlotId)

    const isLinan = entry.volume === 'linan'
    const placeLabel = isLinan ? (isEn ? 'Lin’an' : '临安') : isEn ? 'Hangzhou' : '杭州'
    const placeHref = isLinan
        ? withLocale('/hangzhou/linan', lang)
        : `${withLocale('/hangzhou', lang)}#reading`
    const atlasHref = `${lang === 'zh' ? '' : `/${lang}`}/#atlas`
    const seal = isLinan ? '临' : '杭'

    const siblingEntries = gazetteerEntries.filter((e) => e.volume === entry.volume)

    return (
        <main>
            <header className="rf-article-wrap rf-article-head">
                <div className="rf-kicker">
                    <i>{isEn ? 'Essay' : '专条'}</i>
                    <span>
                        {placeLabel} · {isEn ? 'Further reading' : '延伸阅读'}
                    </span>
                </div>
                <h1>{title}</h1>
                {entry.latin && !isEn && <p className="rf-article-latin">{entry.latin}</p>}
                <p className="rf-article-excerpt">{excerpt}</p>
            </header>

            {showHero && (
                <figure className="rf-article-hero rf-figure">
                    <div className="rf-frame">
                        <img
                            src={entry.image}
                            alt={title}
                            loading="eager"
                            data-imagery-slot={entry.imagerySlotId ?? undefined}
                        />
                    </div>
                    <figcaption className="rf-figcaption">
                        <span className="rf-figcaption-text">
                            {placeLabel} · {title}
                        </span>
                        {entry.latin && <i className="rf-figcaption-latin">{entry.latin}</i>}
                    </figcaption>
                </figure>
            )}

            <div className="rf-article-wrap">
                {isEn && (
                    <p className="rf-article-note">
                        This long-form essay is currently published in Chinese. An English edition is planned.
                    </p>
                )}

                <article className="rf-article-body" lang={LANG_META.zh.htmlLang}>
                    {parsed.blocks.map((block, i) => {
                        if (block.type === 'h2') return <h2 key={i}>{block.text}</h2>
                        if (block.type === 'h3') return <h3 key={i}>{block.text}</h3>
                        if (block.type === 'ul') {
                            return (
                                <ul key={i}>
                                    {block.items.map((item, j) => (
                                        <li key={j}>
                                            <Inline nodes={item} />
                                        </li>
                                    ))}
                                </ul>
                            )
                        }
                        if (block.type === 'p') {
                            return (
                                <p key={i}>
                                    <Inline nodes={block.children} />
                                </p>
                            )
                        }
                        return null
                    })}
                </article>
            </div>

            <section className="rf-close">
                <div className="rf-close-inner">
                    <span className="rf-seal" aria-hidden="true">
                        {seal}
                    </span>
                    <p className="rf-colophon">{excerpt}</p>

                    <div className="rf-close-actions">
                        <a className="rf-close-link is-primary" href={placeHref}>
                            {isEn ? `← Back to ${placeLabel}` : `← 回到${placeLabel}`}
                        </a>
                        <a className="rf-close-link" href={atlasHref}>
                            {isEn ? 'Back to Index' : '返回山河索引'}
                        </a>
                    </div>

                    <div
                        className="rf-close-chapters"
                        aria-label={isEn ? `More essays on ${placeLabel}` : `${placeLabel}专条`}
                    >
                        {siblingEntries.map((item) => (
                            <a
                                key={item.slug}
                                href={withLocale(item.path, lang)}
                                aria-current={item.slug === entry.slug ? 'page' : undefined}
                            >
                                {t(`entries.${item.slug}.title`)}
                            </a>
                        ))}
                    </div>
                </div>
            </section>
        </main>
    )
}

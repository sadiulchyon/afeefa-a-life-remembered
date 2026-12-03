import { about } from '../content/about';

// In the live build, draft entries are hidden. While previewing they show with a "draft" mark.
const SHOW_DRAFTS = !import.meta.env.PROD;
const visible = (items = []) => items.filter(item => SHOW_DRAFTS || !item.draft);

function DraftMark({ item }) {
  return item.draft ? <span className="about-draft">draft</span> : null;
}

// eslint-disable-next-line react-refresh/only-export-components
export function hasAboutContent() {
  return visible(about.story).length > 0 || visible(about.loved).length > 0
    || visible(about.timeline).length > 0 || Boolean(about.photo);
}

export default function AboutAfeefa() {
  const story = visible(about.story);
  const loved = visible(about.loved);
  const timeline = visible(about.timeline);

  if (!story.length && !loved.length && !timeline.length && !about.photo) return null;

  return (
    <section className="about" aria-labelledby="about-heading">
      <h2 id="about-heading" className="section-heading">{about.heading}</h2>

      <div className={`about-intro ${about.photo ? 'has-photo' : ''}`}>
        {about.photo && (
          <figure className="about-photo">
            <img src={about.photo} alt="Afeefa" />
            {about.photoCaption && <figcaption>{about.photoCaption}</figcaption>}
          </figure>
        )}

        {story.length > 0 && (
          <div className="about-story">
            {story.map((p, i) => (
              <p key={i}>{p.text} <DraftMark item={p} /></p>
            ))}
          </div>
        )}
      </div>

      {loved.length > 0 && (
        <div className="about-block">
          <h3 className="about-subheading">{about.lovedHeading}</h3>
          <ul className="about-loved">
            {loved.map((item, i) => (
              <li key={i}>{item.text} <DraftMark item={item} /></li>
            ))}
          </ul>
        </div>
      )}

      {timeline.length > 0 && (
        <div className="about-block">
          <h3 className="about-subheading">{about.timelineHeading}</h3>
          <ol className="about-timeline">
            {timeline.map((item, i) => (
              <li key={i}>
                <span className="about-when">{item.when}</span>
                <span className="about-what">{item.text} <DraftMark item={item} /></span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

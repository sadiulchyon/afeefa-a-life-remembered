import { interview } from '../content/interview';

export default function Interview() {
  const { heading, photo, photoCaption, intro, pullQuote, questions, source } = interview;

  return (
    <section className="about interview" aria-labelledby="interview-heading">
      <h2 id="interview-heading" className="section-heading">{heading}</h2>

      <div className="about-intro has-photo">
        <figure className="about-photo">
          <div className="interview-photo">
            <img src={photo} alt="Afeefa, wearing a patterned headscarf" width="640" height="640" />
          </div>
          <figcaption>{photoCaption}</figcaption>
        </figure>
        <div>
          <blockquote className="interview-quote">“{pullQuote}”</blockquote>
          <p className="interview-intro">{intro}</p>
        </div>
      </div>

      <dl className="interview-questions">
        {questions.map(({ q, a, list }) => (
          <div key={q}>
            <dt>{q}</dt>
            <dd>
              {a}
              {list && (
                <ul>
                  {list.map(item => <li key={item}>{item}</li>)}
                </ul>
              )}
            </dd>
          </div>
        ))}
      </dl>

      <p className="interview-source">
        {source.text}{' '}
        <a href={source.url} target="_blank" rel="noopener noreferrer">{source.linkText}</a>
      </p>
    </section>
  );
}

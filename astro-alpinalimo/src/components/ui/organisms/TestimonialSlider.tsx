import { useState } from 'react';
import { getResponsiveImageSrcSet } from '@utils/responsive-image';

type AboutItem = {
  headerTitle: string;
  content: string;
  image: string;
};

type Labels = {
  aria: string;
  previous: string;
  next: string;
  demo: string;
};

type Props = {
  items: AboutItem[];
  mode: 'balanced' | 'slide' | 'project' | 'editorial' | 'spread' | 'centered' | 'framed' | 'quiet';
  labels?: Labels;
};

const contentHeadings = [
  'Nuestra Misión',
  'Nuestra Visión',
  'Nuestra Propuesta de Valor',
  'Our Mission',
  'Our Vision',
  'Our Value Proposition'
];

export default function TestimonialSlider({ items, mode, labels }: Props) {
  const [active, setActive] = useState(0);
  const [manual, setManual] = useState(false);
  const [direction, setDirection] = useState(1);

  const review = items[active];

  function move(step: number) {
    setManual(true);
    setDirection(step);
    setActive((index) => (index + step + items.length) % items.length);
  }

  const paragraphs = review.content
    .split('\n')
    .filter((paragraph) => paragraph.trim());

  return (
    <div
      className={`review review--${mode}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={labels?.aria ?? 'Sección sobre nosotros'}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
    >
      <div
        className="review-stage"
        aria-live={manual ? 'polite' : 'off'}
        aria-atomic="true"
      >
        <figure
          key={active}
          className={`review-slide${direction < 0 ? ' review-slide--previous' : ''}`}
        >
          {review.image && ['project', 'spread', 'framed', 'quiet'].includes(mode) && (
            <img
              className="review-image"
              src={review.image}
              srcSet={getResponsiveImageSrcSet(review.image, 1600)}
              sizes="(max-width: 900px) 100vw, 50vw"
              alt=""
              width="1600"
              height="1067"
              loading="lazy"
              decoding="async"
            />
          )}

          <div className="review-story">
            <span className="review-project">
              {review.headerTitle}
            </span>

            <blockquote>
              {paragraphs.map((paragraph, index) => (
                contentHeadings.includes(paragraph.trim()) ? (
                  <h3 key={index} className="review-content-heading">
                    {paragraph}
                  </h3>
                ) : (
                  <p key={index}>
                    {paragraph}
                  </p>
                )
              ))}
            </blockquote>
          </div>
        </figure>
      </div>

      <div className="review-controls">
        <div className="review-arrows">
          <button
            type="button"
            aria-label={labels?.previous ?? 'Sección anterior'}
            onClick={() => move(-1)}
          >
            <span className="arrow-loop--inline arrow-loop--l" aria-hidden="true">
              <span className="arrow-loop-out">←</span>
              <span className="arrow-loop-in">←</span>
            </span>
          </button>

          <button
            type="button"
            aria-label={labels?.next ?? 'Siguiente sección'}
            onClick={() => move(1)}
          >
            <span className="arrow-loop--inline arrow-loop--r" aria-hidden="true">
              <span className="arrow-loop-out">→</span>
              <span className="arrow-loop-in">→</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}


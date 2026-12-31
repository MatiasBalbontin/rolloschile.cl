import { useEffect, useState, type FocusEvent } from 'react';
import { Link } from 'react-router-dom';

interface HeroScene {
  src: string;
  alt: string;
  tag: string;
  caption: string;
  to: string;
  ctaLabel: string;
}

const HERO_SCENES: HeroScene[] = [
  {
    src: '/images/rc-hero.jpg',
    alt: 'Despacho B2B de rollos térmicos y etiquetas industriales Rollos Chile',
    tag: 'Logística nacional',
    caption: 'Cobertura en todo Chile: Bluexpress, Starken y Chilexpress',
    to: '/catalogo',
    ctaLabel: 'Explorar →',
  },
  {
    src: '/images/rc-rollo-80x80.jpg',
    alt: 'Rollos térmicos 80×80 mm en caja de 50 unidades para boleta SII y POS',
    tag: 'Alta rotación POS',
    caption: 'Rollos térmicos 80×80 mm en caja de 50 un. para boleta y comandas',
    to: '/producto/RC-RT-8080',
    ctaLabel: 'Ver 80×80 →',
  },
  {
    src: '/images/rc-etiqueta-100x150.jpg',
    alt: 'Etiquetas térmicas de envío 100×150 mm aplicadas en paquete e-commerce',
    tag: 'E-commerce y couriers',
    caption: 'Etiquetas 100×150 mm con prepicado listas para Mercado Libre y envíos',
    to: '/producto/RC-ET-100150',
    ctaLabel: 'Ver 100×150 →',
  },
  {
    src: '/images/rc-ribbon-110x300.jpg',
    alt: 'Ribbon transferencia térmica Cera-Resina 110×300 m en impresora industrial',
    tag: 'Transferencia industrial',
    caption: 'Ribbons Cera-Resina 110×300 m de alta definición para BOPP y couché',
    to: '/producto/RC-RIB-110300',
    ctaLabel: 'Ver ribbon →',
  },
];

const INTERVAL_MS = 5000;

export function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (isHovered || isFocused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SCENES.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isHovered, isFocused, reducedMotion]);

  const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsFocused(false);
    }
  };

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SCENES.length) % HERO_SCENES.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SCENES.length);
  };

  const currentScene = HERO_SCENES[activeIndex];

  return (
    <div
      className="rc-hero__media rc-reveal rc-reveal--delay-2"
      role="region"
      aria-roledescription="carrusel"
      aria-label="Escenas de uso de insumos Rollos Chile"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={handleBlur}
    >
      <div className="rc-carousel__viewport">
        {HERO_SCENES.map((scene, index) => (
          <img
            key={scene.src}
            src={scene.src}
            alt={scene.alt}
            className={`rc-carousel__slide${index === activeIndex ? ' is-active' : ''}`}
            aria-hidden={index !== activeIndex}
            loading={index === 0 ? 'eager' : 'lazy'}
          />
        ))}
      </div>

      <div className="rc-carousel__top">
        <span className="rc-carousel__tag">{currentScene.tag}</span>
        <div className="rc-carousel__arrows">
          <button
            type="button"
            className="rc-carousel__arrow"
            onClick={goPrev}
            aria-label="Escena anterior"
          >
            ‹
          </button>
          <button
            type="button"
            className="rc-carousel__arrow"
            onClick={goNext}
            aria-label="Siguiente escena"
          >
            ›
          </button>
        </div>
      </div>

      <div className="rc-hero__caption">
        <div className="rc-hero__caption-text">
          <span>{currentScene.caption}</span>
          <Link to={currentScene.to} className="rc-hero__caption-link">
            {currentScene.ctaLabel}
          </Link>
        </div>

        <div className="rc-carousel__dots" role="tablist" aria-label="Seleccionar escena">
          {HERO_SCENES.map((scene, index) => (
            <button
              key={scene.src}
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              aria-label={`Escena ${index + 1} de ${HERO_SCENES.length}: ${scene.tag}`}
              className={`rc-carousel__dot${index === activeIndex ? ' is-active' : ''}`}
              onClick={() => setActiveIndex(index)}
            >
              <span className="rc-carousel__dot-visual" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

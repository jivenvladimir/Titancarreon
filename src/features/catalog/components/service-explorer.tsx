"use client";

import Image from "next/image";
import { useState } from "react";
import { serviceCategories } from "../data/services";

export function ServiceExplorer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeCategory = serviceCategories[activeIndex];

  return (
    <div className="service-explorer">
      <div className="service-tabs scroll-reveal" role="tablist" aria-label="Choose a wedding service">
        {serviceCategories.map((category, index) => (
          <button
            className="service-tab"
            type="button"
            role="tab"
            aria-selected={activeIndex === index}
            key={category.label}
            onClick={() => setActiveIndex(index)}
          >
            {category.label}
          </button>
        ))}
      </div>

      <div className="service-grid" aria-live="polite">
        {activeCategory.services.map((service, index) => {
          const params = new URLSearchParams({
            service: activeCategory.label,
            code: service.code,
            package: service.name,
            duration: service.duration,
            amount: service.price,
          });

          return (
            <article className="service-card service-card-enter" style={{ "--reveal-delay": `${index * 100}ms` } as React.CSSProperties} key={`${activeCategory.label}-${service.name}`}>
              <div className="service-card-image">
                <Image src={service.image} alt={service.imageAlt} fill sizes="(max-width: 820px) 86vw, 30vw" />
              </div>
              <div className="service-card-body">
                <h3>{service.name}</h3>
                <p>{service.description}</p>
                <div className="service-meta"><span>{service.duration}</span><strong>{service.price}</strong></div>
                <a className="book-link" href={`/contact?${params.toString()}`}>Inquire about this collection →</a>
              </div>
            </article>
          );
        })}
      </div>
      <p className="service-price-note">Amounts shown are the current listed prices in AUD. Final pricing will be confirmed in your tailored proposal.</p>
    </div>
  );
}

"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import styles from "./page.module.css";

const MOBILE_BREAKPOINT = 768;
const MOBILE_PIXEL_SIZE = 24;
const DESKTOP_PIXEL_SIZE = 32;

export default function Home() {
  const appContainerRef = useRef<HTMLDivElement>(null);
  const pixelContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = appContainerRef.current;
    const container = pixelContainerRef.current;

    if (!wrapper || !container) {
      return;
    }

    let resizeTimeout: ReturnType<typeof setTimeout> | undefined;

    const createGrid = () => {
      const pixelSize =
        window.innerWidth < MOBILE_BREAKPOINT
          ? MOBILE_PIXEL_SIZE
          : DESKTOP_PIXEL_SIZE;
      const rect = wrapper.getBoundingClientRect();
      const cols = Math.max(1, Math.floor(rect.width / pixelSize));
      const rows = Math.max(1, Math.floor(rect.height / pixelSize));

      container.replaceChildren();
      container.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
      container.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

      for (let index = 0; index < cols * rows; index += 1) {
        const pixel = document.createElement("div");
        pixel.className = styles.pixel;

        pixel.addEventListener("mouseenter", () => {
          pixel.classList.add(styles.pixelActive);
          pixel.style.transition = "background-color 0s";

          window.setTimeout(() => {
            pixel.style.transition = "background-color 0.5s ease-out";
            pixel.classList.remove(styles.pixelActive);
          }, 500);
        });

        container.appendChild(pixel);
      }
    };

    createGrid();

    const handleResize = () => {
      if (resizeTimeout) {
        clearTimeout(resizeTimeout);
      }

      resizeTimeout = setTimeout(() => {
        createGrid();
      }, 200);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (resizeTimeout) {
        clearTimeout(resizeTimeout);
      }
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-black text-white">
      <div
        ref={appContainerRef}
        className="relative mx-auto w-full min-h-[100svh] overflow-hidden border border-[#333333] md:aspect-video md:min-h-0 md:max-h-screen md:max-w-[calc(100vh*16/9)]"
      >
        <svg aria-hidden="true" className="absolute h-0 w-0">
          <defs>
            <filter id="gooey-filter-pixel-trail">
              <feGaussianBlur in="SourceGraphic" result="blur" stdDeviation="5" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                result="gooey"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
              />
              <feComposite in="SourceGraphic" in2="gooey" operator="atop" />
            </filter>
          </defs>
        </svg>

        <div className={styles.gooeyContainer}>
          <div ref={pixelContainerRef} className={styles.pixelGrid} />
        </div>

        <main className="pointer-events-none relative z-10 flex h-full min-h-[100svh] flex-col justify-between p-6 md:min-h-0 md:p-16">
          <header className="pointer-events-none absolute top-0 left-0 z-50 flex w-full items-start justify-between px-6 py-6 md:px-16">
            <div className="pointer-events-auto flex flex-col">
              <span className="text-4xl font-bold tracking-[-0.04em] text-white md:text-5xl">
                Md. Saif Alvi
              </span>
              <span className="mt-2 text-sm font-semibold tracking-[0.12em] text-[#666666] uppercase">
                Software &amp; research
              </span>
            </div>

            <nav className="pointer-events-auto hidden gap-8 md:flex">
              <a
                className={`${styles.navLink} font-(family-name:--font-space-grotesk) text-base font-bold tracking-[0.02em] uppercase text-[#e2e2e2] transition-colors duration-200 hover:text-white`}
                href="#"
              >
                LinkedIn
              </a>
              <a
                className={`${styles.navLink} font-(family-name:--font-space-grotesk) text-base font-bold tracking-[0.02em] uppercase text-[#e2e2e2] transition-colors duration-200 hover:text-white`}
                href="#"
              >
                Resume
              </a>
              <a
                className={`${styles.navLink} font-(family-name:--font-space-grotesk) text-base font-bold tracking-[0.02em] uppercase text-[#e2e2e2] transition-colors duration-200 hover:text-white`}
                href="#"
              >
                Github
              </a>
            </nav>
          </header>

          <div className="mx-auto flex w-full max-w-4xl flex-1 items-center pt-28 pb-24 md:pt-32 md:pb-32">
            <h1 className="pointer-events-auto font-(family-name:--font-space-grotesk) text-4xl leading-tight font-bold tracking-[-0.04em] text-white md:text-[64px]">
              Software Engineer for SAAS, CMS Website, Shopify apps, Chrome
              extension.
              <br />
              Currently at{" "}
              <a
                className="underline underline-offset-4 transition-colors hover:text-[#c7c6c6]"
                href="https://apploye.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Apploye Inc.
              </a>
            </h1>
          </div>

          <footer className="pointer-events-none absolute bottom-0 left-0 z-50 flex w-full flex-col items-start justify-between gap-8 px-6 py-8 md:flex-row md:items-end md:px-16">
            <div className="pointer-events-auto flex flex-col gap-2">
              <a
                className={`${styles.navLink} font-(family-name:--font-noto-serif) text-base text-white transition-colors duration-200 hover:text-[#c7c6c6]`}
                href="mailto:alvi676@gmail.com"
              >
                alvi676@gmail.com
              </a>
              <a
                className={`${styles.navLink} font-(family-name:--font-noto-serif) text-base text-white transition-colors duration-200 hover:text-[#c7c6c6]`}
                href="mailto:alvi@spacesoft.co"
              >
                alvi@spacesoft.co
              </a>
              <a
                className={`${styles.navLink} font-(family-name:--font-noto-serif) text-base text-white transition-colors duration-200 hover:text-[#c7c6c6]`}
                href="tel:+8801794728576"
              >
                +8801794728576
              </a>
            </div>

            <div className="pointer-events-auto h-32 w-32 overflow-hidden border border-[#333333] bg-[#131313] md:h-48 md:w-48">
              <Image
                src="https://lh3.googleusercontent.com/aida/ADBb0ujyA5irw3skhW00i1GJfJ4OdIXrQ2XrFCxEz3IR5yLgOg0zjSSn9oIdrGJ9LD749eFTMWtJaIdXKGC8BRCGdU6S5u1KT1DNb23mAdUTKJme0qkkCWrZ1-_PJ4VkQlQZjmXGjqviUKk0aHB2IGNnwp2ZqtpWgJ8ZUzvM4ibRGFqC-jqREUWWM98HKi2K4elulvb764iLzIlFtNvSZWXG7quxqvtZUIFQJBonS8_mgr62uWNmEbYhqxMIwEPx"
                alt="Portrait"
                width={192}
                height={192}
                className="h-full w-full object-cover grayscale contrast-125 transition-all duration-500 hover:grayscale-0"
                priority
              />
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

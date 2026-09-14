/* eslint-disable @next/next/no-img-element */
import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="inline-flex items-center gap-2.5">
          <img
            src="/brand/kyro-tile.svg"
            alt="Kyro"
            width={22}
            height={22}
            className="rounded-[4px]"
          />
          <span className="font-semibold">
            Kyro <span className="text-fd-muted-foreground font-normal">Docs</span>
          </span>
        </span>
      ),
      url: '/',
    },
    githubUrl: 'https://github.com/vaibhav0xq/kyro-public',
    links: [
      {
        text: 'thekyro.co',
        url: 'https://www.thekyro.co',
        external: true,
      },
      {
        type: 'icon',
        text: 'X',
        label: 'X',
        icon: (
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
          </svg>
        ),
        url: 'https://x.com/KyroIdentity',
        external: true,
      },
    ],
  };
}

import { useAnkiFieldContext } from "#/src/contexts/AnkiFieldsContext";
import { useCtxContext } from "#/src/contexts/CtxContext";
import { useGeneralContext } from "#/src/contexts/GeneralContext";
import { identifyDeck, LANGUAGE, type Language } from "#/src/lib/identifyDeck";
import { createMemo, ErrorBoundary, For, Show } from "solid-js";

export function ExternalLinks() {
  const { $general } = useGeneralContext();
  const ctx = useCtxContext();

  return (
    <ErrorBoundary fallback={<DefaultExternalLinks />}>
      <Show
        when={$general.plugin?.ExternalLinks}
        fallback={<DefaultExternalLinks />}
      >
        {(get) => {
          const ExternalLinks = get();
          return (
            <ExternalLinks
              ctx={ctx}
              DefaultExternalLinks={DefaultExternalLinks}
            />
          );
        }}
      </Show>
    </ErrorBoundary>
  );
}

type LinkDef = {
  name: string;
  domain: string;
  /** Idioma do link, ou "all" para aparecer sempre */
  language: Language | "all";
  /** Recebe a expressão já codificada com encodeURIComponent */
  url: (q: string) => string;
};

const favicon = (domain: string) =>
  `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;

// Se quiser os seus ícones base64 (funcionam offline), cole aqui pelo nome do link
const CUSTOM_ICONS: Record<string, string> = {
  Nadeshiko: `data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAgICAgJCAkKCgkNDgwODRMREBARExwUFhQWFBwrGx8bGx8bKyYuJSMlLiZENS8vNUROQj5CTl9VVV93cXecnNEBCAgICAkICQoKCQ0ODA4NExEQEBETHBQWFBYUHCsbHxsbHxsrJi4lIyUuJkQ1Ly81RE5CPkJOX1VVX3dxd5yc0f/CABEIACAAIAMBIgACEQEDEQH/xAAwAAEAAgMBAAAAAAAAAAAAAAAHAwUBAgYEAQADAQEAAAAAAAAAAAAAAAAAAQIFBv/aAAwDAQACEAMQAAAA2mskXL7kq86px4cg0EUThdOK/Cv/xAAnEAACAQQBAgUFAAAAAAAAAAABAgMEBRESABQxBhAhQVETFSIyYv/aAAgBAQABPwDkFPPUyfTgiaR9S2q98L3PKikqqUxCeB4zIgdNhjKn38rFbxcLhHE8ReFfylAfQhedBbbMXrKWAplRG+XJUKT39eRpQXzpusjMjRxkqU2VHOBsTjt69lJ54mtVPbaxBA6COVcrFliyY9yTyphrWkp5qKvkpp4X2QhiFJ/vXBxwvaGsge410NZTLEVmqJipWTX9+eGXsc1ohktdKtPDIm7QKNGjJ+VHY8u3T/cak09U1REWykjEk4PsS3x5SwQzNE8sSu0edCwzrnvjPASpypIPyDg+X//EABwRAAIDAAMBAAAAAAAAAAAAAAEDAAIRBBJCof/aAAgBAgEBPwBSLMHbzsYg0BsDtfsTyCsYRojXltQDXMn/xAAiEQACAQQCAQUAAAAAAAAAAAABAgMABAUREjETITJBcYH/2gAIAQMBAT8AvspFaN4tcpSux1x/as8olw6wuhWUqT6e0/VZHEpeMJFfhJ8nsEVYYtbKWR1mZgw1rVf/2Q==`,
  // JPDB: "data:image/png;base64,....",
  // Jisho: "data:image/png;base64,....",
  // Google: "data:image/x-icon;base64,....",
};

const LINKS: LinkDef[] = [
  // Japonês
  {
    name: "JPDB",
    domain: "jpdb.io",
    language: LANGUAGE.JAPANESE,
    url: (q) => `https://jpdb.io/search?q=${q}`,
  },
  {
    name: "Jisho",
    domain: "jisho.org",
    language: LANGUAGE.JAPANESE,
    url: (q) => `https://jisho.org/search/${q}`,
  },
  {
    name: "Nadeshiko",
    domain: "nadeshiko.co",
    language: LANGUAGE.JAPANESE,
    url: (q) => `https://nadeshiko.co/search/sentence?query=${q}`,
  },
  {
    name: "Romaji Desu",
    domain: "romajidesu.com",
    language: LANGUAGE.JAPANESE,
    url: (q) => `https://www.romajidesu.com/dictionary/meaning-of-${q}.html`,
  },
  {
    name: "Google",
    domain: "google.co.jp",
    language: LANGUAGE.JAPANESE,
    url: (q) => `https://www.google.co.jp/search?q=${q}`,
  },

  // Chinês
  {
    name: "MDBG",
    domain: "mdbg.net",
    language: LANGUAGE.CHINESE,
    url: (q) =>
      `https://www.mdbg.net/chinese/dictionary?page=worddict&wdrst=1&wdqb=${q}`,
  },
  {
    name: "HanziDict",
    domain: "hanzidict.app",
    language: LANGUAGE.CHINESE,
    url: (q) => `https://hanzidict.app/word/${q}`,
  },

  // Coreano
  {
    name: "Naver",
    domain: "dict.naver.com",
    language: LANGUAGE.KOREAN,
    url: (q) => `https://korean.dict.naver.com/koendict/#/search?query=${q}`,
  },
  {
    name: "Jaemy",
    domain: "jaemy.net",
    language: LANGUAGE.KOREAN,
    url: (q) => `https://jaemy.net/search/word/${q}?hl=en`,
  },

  // Inglês
  {
    name: "Cambridge",
    domain: "dictionary.cambridge.org",
    language: LANGUAGE.ENGLISH,
    url: (q) => `https://dictionary.cambridge.org/dictionary/english/${q}`,
  },

  // Francês
  {
    name: "Larousse",
    domain: "larousse.fr",
    language: LANGUAGE.FRENCH,
    url: (q) => `https://www.larousse.fr/dictionnaires/francais/${q}`,
  },

  // Sempre aparece
  {
    name: "Google Tradutor",
    domain: "translate.google.com",
    language: "all",
    url: (q) =>
      `https://translate.google.com/?sl=auto&tl=pt&text=${q}&op=translate`,
  },
];

function DefaultExternalLinks() {
  const { $ankiFields } = useAnkiFieldContext();
  const targetLanguage = createMemo(() => identifyDeck($ankiFields.Deck ?? ""));

  const query = () => encodeURIComponent($ankiFields.Expression ?? "");

  // Idioma não identificado (ou sem links para ele): mostra todos
  const visible = () => {
    const current = targetLanguage()?.language;
    if (!current) return LINKS;
    const filtered = LINKS.filter(
      (l) => l.language === current || l.language === "all",
    );
    // Espanhol, alemão e italiano ainda não têm dicionário: só o tradutor aparece
    return filtered;
  };

  return (
    <div class="flex flex-wrap items-center gap-2">
      <For each={visible()}>
        {(link) => (
          <a
            href={link.url(query())}
            target="_blank"
            rel="noopener noreferrer"
            title={link.name}
          >
            <img
              class="size-5 object-contain rounded-xs"
              src={CUSTOM_ICONS[link.name] ?? favicon(link.domain)}
              alt={link.name}
              loading="lazy"
            />
          </a>
        )}
      </For>

      {/* Google Imagens */}
      <a
        href={`https://www.google.com/search?q=${query()}&tbm=isch`}
        target="_blank"
        rel="noopener noreferrer"
        title="Google Imagens"
        class="text-base leading-none"
      >
        🖼️
      </a>
    </div>
  );
}

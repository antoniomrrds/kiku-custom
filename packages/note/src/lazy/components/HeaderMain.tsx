import {
  createMemo,
  createUniqueId,
  ErrorBoundary,
  Match,
  Show,
  Suspense,
  Switch,
} from "solid-js";
import {
  useNavigationTransition,
  useThemeTransition,
} from "#/src/hooks/transition";
import { capitalize } from "#/src/lib/text";
import { useCardContext } from "#/src/contexts/CardContext";
import { useConfigContext } from "#/src/contexts/ConfigContext";
import { useGeneralContext } from "#/src/contexts/GeneralContext";
import { HeaderLayout } from "./HeaderLayout";
import { ArrowLeftIcon, BoltIcon, PaintbrushIcon } from "./Icons";
import { MergeContextModal } from "./MergeContextModal";
import { useRelatedNotes } from "#/src/hooks/notes";
import { flagUrl, identifyDeck } from "#/src/lib/identifyDeck";
import { useAnkiFieldContext } from "#/src/contexts/AnkiFieldsContext";

export function HeaderMain(props: { onExitNested?: () => void }) {
  const { $initialSide, $$card, nested, isMergePreview } = useCardContext();
  const { $config, $isConfigOutOfSync } = useConfigContext();
  const { $ankiFields } = useAnkiFieldContext();

  const {
    initialDarkMode,
    $preStartupTime,
    $startupTime,
    isAnkiDroidNewStudyScreen,
  } = useGeneralContext();
  const { navigate } = useNavigationTransition();
  const { $changeThemeNext } = useThemeTransition();
  const targetLanguage = createMemo(() => identifyDeck($ankiFields.Deck));

  return (
    <HeaderLayout>
      <div class="flex gap-1 sm:gap-2 items-center animate-fade-in-sm">
        <Switch>
          <Match when={nested}>
            <button
              on:click={props.onExitNested}
              on:touchend={(e) => e.stopPropagation()}
            >
              <ArrowLeftIcon class="size-5 cursor-pointer text-base-content-soft" />
            </button>
            <Show when={!isMergePreview}>
              <MergeContextModal />
            </Show>
          </Match>
          <Match when={!nested}>
            <div class="relative">
              <div class="flex items-center">
                <button
                  on:click={() => {
                    navigate("settings", "forward", () =>
                      navigate("main", "back"),
                    );
                  }}
                  on:touchend={(e) => e.stopPropagation()}
                >
                  <BoltIcon class="size-5 text-base-content-soft cursor-pointer"></BoltIcon>
                </button>
              </div>

              <Show when={$isConfigOutOfSync()}>
                <div class="status status-warning absolute top-0 right-0 translate-x-0.5 -translate-y-0.5"></div>
              </Show>
            </div>
            <Show when={$config.showTheme}>
              <button
                class="flex gap-1 sm:gap-2 items-center cursor-pointer"
                on:click={() => $changeThemeNext()}
                on:touchend={(e) => e.stopPropagation()}
              >
                <PaintbrushIcon class="size-5 cursor-pointer text-base-content-soft"></PaintbrushIcon>
                <span class="text-base-content-soft text-xs sm:text-sm">
                  {capitalize(
                    initialDarkMode ? $config.themeDark : $config.theme,
                  )}
                </span>
              </button>
            </Show>
            <Show when={$config.showStartupTime}>
              <div class="text-base-content-soft bg-warning/10 rounded-sm px-px sm:px-1 text-xs sm:text-sm">
                {Math.round($preStartupTime() + $startupTime())}
                {$preStartupTime() + $startupTime() !== 0 && "ms"}
              </div>
            </Show>
          </Match>
        </Switch>
      </div>
      <div class="flex gap-1 sm:gap-2 items-center">
        <Show when={!isMergePreview}>
          <Switch>
            <Match
              when={$$card.state === "pending" || $$card.state === "unresolved"}
            >
              <span
                class="loading loading-dots loading-xs text-base-content-faint animate-fade-in-sm"
                classList={{
                  "me-4":
                    $initialSide() === "front" && isAnkiDroidNewStudyScreen,
                }}
              ></span>
            </Match>
            <Match when={$$card.state === "errored"}>
              <div class="status status-error animate-ping"></div>
            </Match>
            <Match
              when={$$card.state === "ready" && $initialSide() === "front"}
            >
              <div class="flex items-center gap-2 animate-fade-in-sm">
                <div class="flex items-center gap-1.5 rounded-full bg-primary border border-primary/20 px-2.5 py-1">
                  <span class="text-xs font-semibold text-primary-content">
                    {targetLanguage()?.kanji}
                  </span>
                </div>

                <span class="text-base-content/30 text-xs">/</span>

                <div class="flex items-center gap-1.5 rounded-full bg-secondary border border-secondary/20 px-2.5 py-1">
                  <Show when={targetLanguage()?.flag}>
                    {(flag) => (
                      <img
                        src={flagUrl(flag())}
                        alt=""
                        class="size-4 rounded-full object-cover"
                        loading="lazy"
                      />
                    )}
                  </Show>
                  <span class="text-xs font-medium text-secondary-content">
                    {capitalize(targetLanguage()?.language ?? "")}
                  </span>
                </div>
              </div>
            </Match>
            <Match when={$$card.state === "ready" && $initialSide() === "back"}>
              <div class="text-base-content-soft cursor-pointer animate-fade-in-sm">
                <KanjiPageIndicator />
              </div>
            </Match>
          </Switch>
        </Show>
      </div>
    </HeaderLayout>
  );
}

function KanjiPageIndicator() {
  return (
    <ErrorBoundary fallback={null}>
      <Suspense fallback={null}>
        <$KanjiPageIndicator />
      </Suspense>
    </ErrorBoundary>
  );
}

function $KanjiPageIndicator() {
  const { $card, $setCard, $$card } = useCardContext();
  const { navigate } = useNavigationTransition();

  const { $$relatedNotes } = useRelatedNotes();

  const $$length = createMemo(
    () =>
      ($$card()?.noteList.length ?? 0) +
      (($$card()?.sameReading.length ?? 0) ? 1 : 0) +
      (($$card()?.sameExpression.length ?? 0) ? 1 : 0) +
      ($$relatedNotes().length ? 1 : 0),
  );

  const onClick = ({
    initialTab,
    kanji,
  }: {
    initialTab: (typeof $card)["initialTab"];
    kanji?: string;
  }) => {
    const isKanjiResult = ($$card()?.noteList.length ?? 0) > 0;
    const isSameReadingResult = ($$card()?.sameReading.length ?? 0) > 0;
    const isSameExpressionResult = ($$card()?.sameExpression.length ?? 0) > 0;
    const isRelatedResult = $$relatedNotes().length > 0;
    const canOpen =
      (initialTab === "kanji" && isKanjiResult) ||
      (initialTab === "reading" && isSameReadingResult) ||
      (initialTab === "same" && isSameExpressionResult) ||
      (initialTab === "related" && isRelatedResult);

    if (!canOpen) return;

    $setCard("initialTab", initialTab);
    $setCard("initialFocus", { kanji, noteId: undefined });
    $setCard("uniqueId", createUniqueId());
    navigate("kanji", "forward", () => navigate("main", "back"));
  };

  function $KanjiIndicator() {
    return ($$card()?.noteList ?? []).map(([kanji, data]) => {
      return (
        <button
          class="flex gap-px sm:gap-0.5 items-start hover:text-base-content transition-colors cursor-pointer"
          on:click={() => {
            onClick({ initialTab: "kanji", kanji });
          }}
          on:touchend={(e) => e.stopPropagation()}
        >
          <span>{kanji}</span>
          <span
            class="bg-base-content/5 leading-none text-xs sm:text-sm rounded-xs"
            classList={{
              "p-px": $$length() <= 4,
              "p-0": $$length() > 4,
            }}
          >
            {data.length}
          </span>
        </button>
      );
    });
  }

  function $SameReadingIndicator() {
    return (
      <button
        class="flex gap-px sm:gap-0.5 items-start hover:text-base-content transition-colors cursor-pointer"
        on:click={() => {
          onClick({ initialTab: "reading" });
        }}
        on:touchend={(e) => e.stopPropagation()}
      >
        <span>読</span>
        <span
          class="bg-base-content/5 leading-none text-xs sm:text-sm rounded-xs"
          classList={{
            "p-px": $$length() <= 4,
            "p-0": $$length() > 4,
          }}
        >
          {$$card()?.sameReading.length ?? 0}
        </span>
      </button>
    );
  }

  function $SameExpressionIndicator() {
    return (
      <button
        class="flex gap-px sm:gap-0.5 items-start hover:text-base-content transition-colors cursor-pointer"
        on:click={() => {
          onClick({ initialTab: "same" });
        }}
        on:touchend={(e) => e.stopPropagation()}
      >
        <span>同</span>
        <span
          class="bg-base-content/5 leading-none text-xs sm:text-sm rounded-xs"
          classList={{
            "p-px": $$length() <= 4,
            "p-0": $$length() > 4,
          }}
        >
          {$$card()?.sameExpression.length ?? 0}
        </span>
      </button>
    );
  }

  function $RelatedExpressionIndicator() {
    return (
      <button
        class="flex gap-px sm:gap-0.5 items-start hover:text-base-content transition-colors cursor-pointer"
        on:click={() => {
          onClick({ initialTab: "related" });
        }}
        on:touchend={(e) => e.stopPropagation()}
      >
        <span>関</span>
        <span
          class="bg-base-content/5 leading-none text-xs sm:text-sm rounded-xs"
          classList={{
            "p-px": $$length() <= 4,
            "p-0": $$length() > 4,
          }}
        >
          {$$relatedNotes().length}
        </span>
      </button>
    );
  }

  return (
    <div
      class="flex sm:gap-2 items-center flex-wrap"
      classList={{
        "gap-1": $$length() <= 4,
        "gap-0": $$length() > 4,
      }}
    >
      <$KanjiIndicator />

      <Show
        when={
          ($$card()?.sameReading.length ?? 0) ||
          ($$card()?.sameExpression.length ?? 0) ||
          $$relatedNotes().length
        }
      >
        <span>•</span>
      </Show>
      <Show when={($$card()?.sameReading.length ?? 0) > 0}>
        <$SameReadingIndicator />
      </Show>
      <Show when={($$card()?.sameExpression.length ?? 0) > 0}>
        <$SameExpressionIndicator />
      </Show>
      <Show when={$$relatedNotes().length}>
        <$RelatedExpressionIndicator />
      </Show>
    </div>
  );
}

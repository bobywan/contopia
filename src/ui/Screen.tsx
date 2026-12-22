import { type Href, useRouter } from "expo-router";
import { createContext, type PropsWithChildren, type ReactNode, useContext } from "react";
import { ScrollView, Text, View } from "react-native";
import { type Edge, SafeAreaView } from "react-native-safe-area-context";
import { IconButton } from "./IconButton";
import { PageTitle } from "./PageTitle";
import { StickyActionBar } from "./StickyActionBar";

type ScreenProps = {
  title: string;
  /** Replaces the title in the top bar; the page then draws its own first-level heading. */
  brand?: ReactNode;
  /** Primary action(s), pinned under the scroll area. */
  action?: ReactNode;
  /** Small control at the right of the top bar (e.g. a settings link). */
  headerAction?: ReactNode;
  /** Back button at the left of the top bar; `href` is the parent page, also on a direct visit. */
  back?: { href: Href; label: string } | undefined;
  /** Tints the page with the universe surface (printable kit). */
  immersive?: boolean;
};

const ALL_EDGES: Edge[] = ["top", "left", "right", "bottom"];
const BUILDER_EDGES: Edge[] = ["left", "right", "bottom"];

/** True under the hunt builder, whose header already shows the step title and the top safe area. */
export const BuilderChromeContext = createContext(false);

/** Neutral top bar (never universe-themed) above a centered, scrollable content column. */
export function Screen({
  title,
  brand,
  action,
  headerAction,
  back,
  immersive = false,
  children,
}: PropsWithChildren<ScreenProps>) {
  const inBuilder = useContext(BuilderChromeContext);
  const router = useRouter();
  return (
    <SafeAreaView
      role="main"
      edges={inBuilder ? BUILDER_EDGES : ALL_EDGES}
      className={`flex-1 ${immersive ? "bg-surface-tint" : "bg-surface"}`}
    >
      {/* Under the builder the visible title, and so the page title, belong to its header. */}
      {inBuilder ? null : <PageTitle title={title} />}
      {inBuilder ? null : (
        <View className="border-outline bg-surface-container border-b-2 px-6 py-4">
          <View className="mx-auto w-full max-w-3xl flex-row items-center justify-between gap-3">
            {back ? (
              <IconButton
                icon="arrow-left"
                label={back.label}
                // Pops to the parent page if it is below, otherwise replaces this one with it.
                onPress={() => router.dismissTo(back.href)}
              />
            ) : null}
            {brand ?? (
              <Text
                accessibilityRole="header"
                className="font-display text-display-lg-mobile md:text-display-lg text-on-surface flex-1"
              >
                {title}
              </Text>
            )}
            {headerAction}
          </View>
        </View>
      )}
      <ScrollView contentContainerClassName="gap-4 p-6">
        <View className={`mx-auto w-full max-w-3xl gap-4 ${inBuilder ? "lg:max-w-[720px]" : ""}`}>
          {children}
        </View>
      </ScrollView>
      {action ? <StickyActionBar inBuilder={inBuilder}>{action}</StickyActionBar> : null}
    </SafeAreaView>
  );
}

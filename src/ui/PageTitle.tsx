import Head from "expo-router/head";
import { fr } from "@/i18n/fr";

/** Browser tab title; expo-router turns React Navigation's document titles off. */
export function PageTitle({ title }: { title: string }) {
  return (
    <Head>
      <title>{fr.app.pageTitle(title)}</title>
    </Head>
  );
}

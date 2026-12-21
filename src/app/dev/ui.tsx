import { Redirect } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { Button } from "@/ui/Button";
import { Chip } from "@/ui/Chip";
import { ChoiceCard } from "@/ui/ChoiceCard";
import { HoldButton } from "@/ui/HoldButton";
import { IconButton } from "@/ui/IconButton";
import { InlineForm } from "@/ui/InlineForm";
import { IssueList } from "@/ui/IssueList";
import { LinkButton } from "@/ui/LinkButton";
import { Screen } from "@/ui/Screen";
import { Section } from "@/ui/Section";

const noop = () => {};

/** Dev-only catalogue of the base components, to check them in both color modes. */
export default function DevUiRoute() {
  const [chip, setChip] = useState("a");
  const [card, setCard] = useState("map");
  const [saved, setSaved] = useState<string | null>(null);
  const [held, setHeld] = useState(false);
  if (!__DEV__) return <Redirect href="/" />;
  return (
    <Screen title="Catalogue des composants">
      <Section title="Boutons">
        <Button label="Principal" onPress={noop} />
        <Button label="Trésor" variant="accent" onPress={noop} />
        <Button label="Secondaire" variant="secondary" onPress={noop} />
        <Button label="Supprimer" variant="destructive" onPress={noop} />
        <Button label="Désactivé" disabled onPress={noop} />
        <LinkButton href="/" label="Lien vers l'accueil" />
        <View className="flex-row gap-2">
          <IconButton icon="cog-outline" label="Réglages" onPress={noop} />
          <IconButton icon="star" label="Favori" active onPress={noop} />
          <IconButton icon="trash-can-outline" label="Supprimer" disabled onPress={noop} />
        </View>
      </Section>
      <Section title="Puces">
        <View className="flex-row flex-wrap gap-2">
          {["a", "b", "c"].map((id) => (
            <Chip
              key={id}
              label={`Choix ${id.toUpperCase()}`}
              pictogram="star-outline"
              selected={chip === id}
              onPress={() => setChip(id)}
            />
          ))}
        </View>
      </Section>
      <Section title="Cartes de choix">
        <View className="flex-row flex-wrap justify-between gap-y-3">
          {[
            ["map", "Carte"],
            ["key", "Clé"],
          ].map(([id, label]) => (
            <ChoiceCard
              key={id}
              label={label ?? ""}
              pictogram={id === "map" ? "map-outline" : "key-outline"}
              selected={card === id}
              onPress={() => setCard(id ?? "")}
            />
          ))}
        </View>
      </Section>
      <Section title="Champ">
        <InlineForm
          placeholder="Nom de la pièce"
          submitLabel="Ajouter"
          onSubmit={(v) => setSaved(v)}
        />
        {saved ? (
          <Text className="font-body text-body-md text-on-surface">Ajouté : {saved}</Text>
        ) : null}
        <IssueList messages={["Le nom est trop court.", "Ce nom existe déjà."]} />
      </Section>
      <Section title="Maintien">
        <HoldButton
          label="Maintenir pour continuer"
          hint="Maintiens le bouton enfoncé trois secondes"
          durationMs={1500}
          onComplete={() => setHeld(true)}
        />
        {held ? <Text className="font-body text-body-md text-on-surface">Validé.</Text> : null}
      </Section>
    </Screen>
  );
}

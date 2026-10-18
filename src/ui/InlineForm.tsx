import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

type InlineFormProps = {
  placeholder: string;
  submitLabel: string;
  onSubmit: (value: string) => void;
  onChange?: (value: string) => void;
  initialValue?: string;
};

/** One-line text entry with its own submit button; clears itself after submitting. */
export function InlineForm({
  placeholder,
  submitLabel,
  onSubmit,
  onChange,
  initialValue = "",
}: InlineFormProps) {
  const [value, setValue] = useState(initialValue);
  const submit = () => {
    if (value.trim() === "") return;
    onSubmit(value.trim());
    setValue("");
    onChange?.("");
  };

  return (
    <View className="flex-row gap-2">
      <TextInput
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        value={value}
        onChangeText={(text) => {
          setValue(text);
          onChange?.(text);
        }}
        onSubmitEditing={submit}
        returnKeyType="done"
        className="min-h-11 flex-1 rounded-card border border-mist bg-white px-4 py-2 text-base text-ink"
      />
      <Pressable
        accessibilityRole="button"
        aria-disabled={value.trim() === ""}
        disabled={value.trim() === ""}
        onPress={submit}
        className="min-h-11 items-center justify-center rounded-card bg-night px-4 active:opacity-80 disabled:opacity-40"
      >
        <Text className="font-semibold text-parchment">{submitLabel}</Text>
      </Pressable>
    </View>
  );
}

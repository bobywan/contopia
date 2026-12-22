import { useState } from "react";
import { TextInput, View } from "react-native";
import { Button } from "./Button";
import { usePalette } from "./theme";

type InlineFormProps = {
  placeholder: string;
  submitLabel: string;
  onSubmit: (value: string) => void;
  onChange?: (value: string) => void;
  initialValue?: string;
  autoFocus?: boolean;
};

/** One-line text entry with its own submit button; clears itself after submitting. */
export function InlineForm({
  placeholder,
  submitLabel,
  onSubmit,
  onChange,
  initialValue = "",
  autoFocus = false,
}: InlineFormProps) {
  const palette = usePalette();
  const [value, setValue] = useState(initialValue);
  const submit = () => {
    if (value.trim() === "") return;
    onSubmit(value.trim());
    setValue("");
    onChange?.("");
  };

  return (
    // On narrow screens the button wraps below, so that the placeholder is not cut.
    <View className="flex-row flex-wrap items-center gap-2">
      <TextInput
        autoFocus={autoFocus}
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        placeholderTextColor={palette.onSurfaceVariant}
        value={value}
        onChangeText={(text) => {
          setValue(text);
          onChange?.(text);
        }}
        onSubmitEditing={submit}
        returnKeyType="done"
        className="border-outline bg-surface-container font-body text-body-md text-on-surface rounded-field min-h-12 min-w-0 shrink grow basis-60 border-2 px-4 py-2"
      />
      <Button label={submitLabel} onPress={submit} disabled={value.trim() === ""} />
    </View>
  );
}

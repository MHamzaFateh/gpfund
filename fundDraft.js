import { Platform } from "react-native";
import { File, Paths } from "expo-file-system";

const key = "gp-fund-draft-v1";

export function readFundDraft() {
  try {
    if (Platform.OS === "web") {
      return JSON.parse(globalThis.localStorage.getItem(key)) ?? {};
    }
    const draft = new File(Paths.document, key + ".json");
    const pending = new File(Paths.document, key + ".pending");
    const saved = draft.exists ? draft : pending;
    return saved.exists ? JSON.parse(saved.textSync()) ?? {} : {};
  } catch (error) {
    console.warn("Unable to restore GP Fund entries:", error);
    return {};
  }
}

export function saveFundDraft(snapshot) {
  if (Platform.OS === "web") {
    globalThis.localStorage.setItem(key, snapshot);
    return;
  }

  const pending = new File(Paths.document, key + ".pending");
  pending.writeSync(snapshot);
  pending.moveSync(new File(Paths.document, key + ".json"), { overwrite: true });
}

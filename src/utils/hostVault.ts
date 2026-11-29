import {
  HOST_VAULT_STORAGE_KEY,
  HostBankVault,
  SAVED_SQUADS_STORAGE_KEY,
  SavedSquad,
  VaultPaymentMethod,
} from "@/types/repeatUx";
import { safeStorage } from "@/utils/safeStorage";

const LEGACY_HOST_PROFILE_KEY = "pullthru_host_profile_v1";

export function loadHostVault(): HostBankVault | null {
  const raw = safeStorage.get(HOST_VAULT_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<HostBankVault>;
      if (parsed && typeof parsed === "object") {
        return {
          label: parsed.label?.trim() || parsed.bankName?.trim() || "Saved Bank Details",
          hostName: parsed.hostName || "",
          hostPhone: parsed.hostPhone || "",
          defaultMethod:
            parsed.defaultMethod === "capitec_payme" || parsed.defaultMethod === "eft"
              ? parsed.defaultMethod
              : "payshap",
          payshapId: parsed.payshapId || "",
          capitecPayMeUrl: parsed.capitecPayMeUrl || "",
          bankName: parsed.bankName || "",
          bankCode: parsed.bankCode || "",
          accountNumber: parsed.accountNumber || "",
          branchCode: parsed.branchCode || "",
          accountHolder: parsed.accountHolder || "",
          updatedAtIso: parsed.updatedAtIso || new Date().toISOString(),
        };
      }
    } catch {
      // fall through to legacy migration
    }
  }

  // One-way read migration from legacy pullthru_host_profile_v1
  const legacyRaw = safeStorage.get(LEGACY_HOST_PROFILE_KEY);
  if (!legacyRaw) return null;
  try {
    const legacy = JSON.parse(legacyRaw) as {
      hostName?: string;
      hostPhone?: string;
      selectedBankCode?: string;
      accountNumber?: string;
    };
    if (
      !legacy ||
      (!legacy.hostName && !legacy.hostPhone && !legacy.accountNumber)
    ) {
      return null;
    }
    const defaultMethod: VaultPaymentMethod = legacy.hostPhone
      ? "payshap"
      : "eft";
    return {
      label: legacy.hostPhone
        ? `PayShap (${legacy.hostPhone})`
        : legacy.selectedBankCode
        ? `${legacy.selectedBankCode} EFT`
        : "Saved Details",
      hostName: legacy.hostName || "",
      hostPhone: legacy.hostPhone || "",
      defaultMethod,
      payshapId: legacy.hostPhone || "",
      bankCode: legacy.selectedBankCode || "",
      accountNumber: legacy.accountNumber || "",
      accountHolder: legacy.hostName || "",
      updatedAtIso: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveHostVault(vault: HostBankVault): boolean {
  const normalized: HostBankVault = {
    ...vault,
    label:
      vault.label?.trim() ||
      (vault.defaultMethod === "payshap" && vault.payshapId
        ? `PayShap (${vault.payshapId})`
        : vault.defaultMethod === "capitec_payme"
        ? "Capitec PayMe"
        : vault.bankName
        ? `${vault.bankName} EFT`
        : "My Bank Details"),
    updatedAtIso: new Date().toISOString(),
  };
  return safeStorage.set(HOST_VAULT_STORAGE_KEY, JSON.stringify(normalized));
}

export function clearHostVault(): boolean {
  return safeStorage.remove(HOST_VAULT_STORAGE_KEY);
}

export function upsertVaultFromCreate(input: {
  hostName?: string;
  hostPhone?: string;
  payshapId?: string;
  capitecPayMeUrl?: string;
  bankName?: string;
  bankCode?: string;
  accountNumber?: string;
  branchCode?: string;
  defaultMethod?: VaultPaymentMethod;
}): HostBankVault | null {
  const existing = loadHostVault();
  const hostName = input.hostName?.trim() || existing?.hostName || "";
  const hostPhone = input.hostPhone?.trim() || existing?.hostPhone || "";
  const payshapId = input.payshapId?.trim() || hostPhone || existing?.payshapId || "";
  const capitecPayMeUrl =
    input.capitecPayMeUrl?.trim() || existing?.capitecPayMeUrl || "";
  const accountNumber =
    input.accountNumber?.trim() || existing?.accountNumber || "";
  const bankName = input.bankName?.trim() || existing?.bankName || "";
  const bankCode = input.bankCode?.trim() || existing?.bankCode || "";
  const branchCode = input.branchCode?.trim() || existing?.branchCode || "";

  if (!hostName && !payshapId && !capitecPayMeUrl && !accountNumber) {
    return null;
  }

  const defaultMethod: VaultPaymentMethod =
    input.defaultMethod ||
    (payshapId ? "payshap" : capitecPayMeUrl ? "capitec_payme" : "eft");

  const next: HostBankVault = {
    label:
      defaultMethod === "payshap" && payshapId
        ? `PayShap (${payshapId})`
        : defaultMethod === "capitec_payme"
        ? "Capitec PayMe"
        : bankName
        ? `${bankName} EFT`
        : "Saved Details",
    hostName,
    hostPhone,
    defaultMethod,
    payshapId,
    capitecPayMeUrl,
    bankName,
    bankCode,
    accountNumber,
    branchCode,
    accountHolder: hostName || existing?.accountHolder || "",
    updatedAtIso: new Date().toISOString(),
  };
  saveHostVault(next);
  return next;
}

export function loadSavedSquads(): SavedSquad[] {
  const raw = safeStorage.get(SAVED_SQUADS_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedSquad =>
        Boolean(item && typeof item.id === "string" && typeof item.name === "string")
    );
  } catch {
    return [];
  }
}

export function saveSavedSquads(squads: SavedSquad[]): boolean {
  return safeStorage.set(SAVED_SQUADS_STORAGE_KEY, JSON.stringify(squads));
}

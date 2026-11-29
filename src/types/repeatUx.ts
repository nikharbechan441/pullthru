export type VaultPaymentMethod = "payshap" | "capitec_payme" | "eft";

export interface HostBankVault {
  label: string;
  hostName: string;
  hostPhone: string;
  defaultMethod: VaultPaymentMethod;
  payshapId?: string;
  capitecPayMeUrl?: string;
  bankName?: string;
  bankCode?: string;
  accountNumber?: string;
  branchCode?: string;
  accountHolder?: string;
  updatedAtIso: string;
}

export interface SquadRegular {
  id: string;
  name: string;
  whatsappE164?: string;
}

export interface SavedSquad {
  id: string;
  name: string;
  defaultVenue?: string;
  defaultPriceZar?: number;
  defaultSpotCap?: number;
  regulars: SquadRegular[];
  updatedAtIso: string;
}

export type GuestPaymentStatus =
  | "pop_pending"
  | "unpaid"
  | "paid_payshap"
  | "paid_eft"
  | "paid_cash"
  | "free_confirmed";

export interface HostGuestRow {
  id: string;
  name: string;
  whatsappE164?: string;
  spots: number;
  amountZar: number;
  status: GuestPaymentStatus;
  popReference?: string | null;
  popImageUrl?: string | null;
  checkedIn: boolean;
  createdAtIso: string;
  source?: "rsvp" | "cloned_regular";
}

export interface VaultStoragePayload {
  vault: HostBankVault | null;
  squads: SavedSquad[];
}

export const HOST_VAULT_STORAGE_KEY = "pullthru_host_vault_v1";
export const SAVED_SQUADS_STORAGE_KEY = "pullthru_saved_squads_v1";
export const VENUE_PROFILE_STORAGE_KEY = "pullthru_venue_profile";

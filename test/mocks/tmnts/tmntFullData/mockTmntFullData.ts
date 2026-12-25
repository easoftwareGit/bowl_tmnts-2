import {
  blankBrktEntry,
  blankBrktSeed,
  blankDivEntry,
  blankElimEntry,
  blankOneBrkt,
  blankPlayer,
  blankPotEntry,
  blankTmntMoney,
  initBrkt,
  initDiv,
  initDivPf,
  initElim,
  initElimPf,
  initEvent,
  initLane,
  initPlayer,
  initPot,
  initPotPf,
  initSquad,
  initTmnt,
} from "@/lib/db/initVals";
import type {
  userFormType,
  bowlType,
  fullStageType,
  playerType,
  tmntFullType,
  gameType,
  divPfType,
  potPfType,
  elimPfType,
  oneBrktType,    
} from "@/lib/types/types";
import { ptGame, ptLastGame, ptSeries } from "@/lib/validation/constants";
import { MoneyCategory, MoneyFlow, SquadStage } from "@prisma/client";

export const brktEntryId1 = "ben_0123111c721147f7a2bf2702056947ca";
export const brktEntryId2 = "ben_0123111c721147f7a2bf2702056947cb";
export const brktEntryId3 = "ben_0123111c721147f7a2bf2702056947cc";
export const brktEntryId4 = "ben_0123111c721147f7a2bf2702056947cd";
export const brktEntryId5 = "ben_0123111c721147f7a2bf2702056947ce";
export const brktEntryId6 = "ben_0123111c721147f7a2bf2702056947cf";
export const brktEntryId7 = "ben_0123111c721147f7a2bf2702056947d0";
export const brktEntryId8 = "ben_0123111c721147f7a2bf2702056947d1";
export const brktEntryId9 = "ben_0123111c721147f7a2bf2702056947d2";
export const brktEntryId10 = "ben_0123111c721147f7a2bf2702056947d3";
export const brktEntryId11 = "ben_0123111c721147f7a2bf2702056947d4";
export const brktEntryId12 = "ben_0123111c721147f7a2bf2702056947d5";
export const brktEntryId13 = "ben_0123111c721147f7a2bf2702056947d6";
export const brktEntryId14 = "ben_0123111c721147f7a2bf2702056947d7";
export const brktEntryId15 = "ben_0123111c721147f7a2bf2702056947d8";
export const brktEntryId16 = "ben_0123111c721147f7a2bf2702056947d9";
export const brktEntryId17 = "ben_0123111c721147f7a2bf2702056947da";
export const brktEntryId18 = "ben_0123111c721147f7a2bf2702056947db";
export const brktEntryId19 = "ben_0123111c721147f7a2bf2702056947dc";
export const brktEntryId20 = "ben_0123111c721147f7a2bf2702056947dd";
export const brktEntryId21 = "ben_0123111c721147f7a2bf2702056947de";
export const brktEntryId22 = "ben_0123111c721147f7a2bf2702056947df";
export const brktEntryId23 = "ben_0123111c721147f7a2bf2702056947e0";
export const brktEntryId24 = "ben_0123111c721147f7a2bf2702056947e1";
export const brktEntryId25 = "ben_0123111c721147f7a2bf2702056947e2";
export const brktEntryId26 = "ben_0123111c721147f7a2bf2702056947e3";
export const brktEntryId27 = "ben_0123111c721147f7a2bf2702056947e4";
export const brktEntryId28 = "ben_0123111c721147f7a2bf2702056947e5";
export const brktEntryId29 = "ben_0123111c721147f7a2bf2702056947e6";
export const brktEntryId30 = "ben_0123111c721147f7a2bf2702056947e7";
export const brktEntryId31 = "ben_0123111c721147f7a2bf2702056947e8";
export const brktEntryId32 = "ben_0123111c721147f7a2bf2702056947e9";

export const brktId1 = "brk_0123f51cc1ca4748ad5e8abab88277ea";
export const brktId2 = "brk_0123f51cc1ca4748ad5e8abab88277eb";
export const brktId3 = "brk_0123f51cc1ca4748ad5e8abab88277ec";
export const brktId4 = "brk_0123f51cc1ca4748ad5e8abab88277ed";

export const bowlId = "bwl_0123388a8fc4641a2e37233f1d6bebd1";
export const byeId = "bye_0123388a8fc4641a2e37233f1d6beab1";

export const divEntryId1 = "den_0123111c721147f7a2bf2702056947ca";
export const divEntryId2 = "den_0123111c721147f7a2bf2702056947cb";
export const divEntryId3 = "den_0123111c721147f7a2bf2702056947cc";
export const divEntryId4 = "den_0123111c721147f7a2bf2702056947cd";
export const divEntryId5 = "den_0123111c721147f7a2bf2702056947ce";
export const divEntryId6 = "den_0123111c721147f7a2bf2702056947cf";
export const divEntryId7 = "den_0123111c721147f7a2bf2702056947d0";
export const divEntryId8 = "den_0123111c721147f7a2bf2702056947d1";
export const divEntryId9 = "den_0123111c721147f7a2bf2702056947d2";
export const divEntryId10 = "den_0123111c721147f7a2bf2702056947d3";
export const divEntryId11 = "den_0123111c721147f7a2bf2702056947d4";
export const divEntryId12 = "den_0123111c721147f7a2bf2702056947d5";
export const divEntryId13 = "den_0123111c721147f7a2bf2702056947d6";
export const divEntryId14 = "den_0123111c721147f7a2bf2702056947d7";
export const divEntryId15 = "den_0123111c721147f7a2bf2702056947d8";
export const divEntryId16 = "den_0123111c721147f7a2bf2702056947d9";
export const divEntryId17 = "den_0123111c721147f7a2bf2702056947da";
export const divEntryId18 = "den_0123111c721147f7a2bf2702056947db";

export const divId1 = "div_0123cae28786485bb7a036935f0f6a0a";
export const divId2 = "div_0123cae28786485bb7a036935f0f6a0b";
export const divPfId1 = "dpf_0123cae28786485bb7a036935f0f6a0a";
export const divPfId2 = "dpf_0123cae28786485bb7a036935f0f6a0b";
export const divPfId3 = "dpf_0123cae28786485bb7a036935f0f6a0c";
export const divPfId4 = "dpf_0123cae28786485bb7a036935f0f6a0d";
export const divPfId5 = "dpf_0123cae28786485bb7a036935f0f6a0e";
export const divPfId6 = "dpf_0123cae28786485bb7a036935f0f6a0f";

export const elimEntryId1 = "een_01234ec07f824b0e93169ae78e8b4b1a";
export const elimEntryId2 = "een_01234ec07f824b0e93169ae78e8b4b1b";
export const elimEntryId3 = "een_01234ec07f824b0e93169ae78e8b4b1c";
export const elimEntryId4 = "een_01234ec07f824b0e93169ae78e8b4b1d";
export const elimEntryId5 = "een_01234ec07f824b0e93169ae78e8b4b1e";
export const elimEntryId6 = "een_01234ec07f824b0e93169ae78e8b4b1f";
export const elimEntryId7 = "een_01234ec07f824b0e93169ae78e8b4b2a";
export const elimEntryId8 = "een_01234ec07f824b0e93169ae78e8b4b2b";
export const elimEntryId9 = "een_01234ec07f824b0e93169ae78e8b4b2c";
export const elimEntryId10 = "een_01234ec07f824b0e93169ae78e8b4b2d";
export const elimEntryId11 = "een_01234ec07f824b0e93169ae78e8b4b2e";
export const elimEntryId12 = "een_01234ec07f824b0e93169ae78e8b4b2f";
export const elimEntryId13 = "een_01234ec07f824b0e93169ae78e8b4b3a";
export const elimEntryId14 = "een_01234ec07f824b0e93169ae78e8b4b3b";
export const elimEntryId15 = "een_01234ec07f824b0e93169ae78e8b4b3c";
export const elimEntryId16 = "een_01234ec07f824b0e93169ae78e8b4b3d";
export const elimEntryId17 = "een_01234ec07f824b0e93169ae78e8b4b3e";
export const elimEntryId18 = "een_01234ec07f824b0e93169ae78e8b4b3f";
export const elimEntryId19 = "een_01234ec07f824b0e93169ae78e8b4b4a";
export const elimEntryId20 = "een_01234ec07f824b0e93169ae78e8b4b4b";
export const elimEntryId21 = "een_01234ec07f824b0e93169ae78e8b4b4c";
export const elimEntryId22 = "een_01234ec07f824b0e93169ae78e8b4b4d";
export const elimEntryId23 = "een_01234ec07f824b0e93169ae78e8b4b4e";
export const elimEntryId24 = "een_01234ec07f824b0e93169ae78e8b4b4f";
export const elimEntryId25 = "een_01234ec07f824b0e93169ae78e8b4b5a";
export const elimEntryId26 = "een_01234ec07f824b0e93169ae78e8b4b5b";
export const elimEntryId27 = "een_01234ec07f824b0e93169ae78e8b4b5c";
export const elimEntryId28 = "een_01234ec07f824b0e93169ae78e8b4b5d";
export const elimEntryId29 = "een_01234ec07f824b0e93169ae78e8b4b5e";
export const elimEntryId30 = "een_01234ec07f824b0e93169ae78e8b4b5f";
export const elimEntryId31 = "een_01234ec07f824b0e93169ae78e8b4b6a";
export const elimEntryId32 = "een_01234ec07f824b0e93169ae78e8b4b6b";

export const elimId1 = "elm_01234ec07f824b0e93169ae78e8b4b1a";
export const elimId2 = "elm_01234ec07f824b0e93169ae78e8b4b1b";
export const elimId3 = "elm_01234ec07f824b0e93169ae78e8b4b1c";
export const elimId4 = "elm_01234ec07f824b0e93169ae78e8b4b1d";
export const elimPfId1 = "epf_0123cae28786485bb7a036935f0f6a0a";
export const elimPfId2 = "epf_0123cae28786485bb7a036935f0f6a0b";
export const elimPfId3 = "epf_0123cae28786485bb7a036935f0f6a0c";
export const elimPfId4 = "epf_0123cae28786485bb7a036935f0f6a0d";
export const elimPfId5 = "epf_0123cae28786485bb7a036935f0f6a0e";
export const elimPfId6 = "epf_0123cae28786485bb7a036935f0f6a0f";
export const elimPfId7 = "epf_0123cae28786485bb7a036935f0f6a10";
export const elimPfId8 = "epf_0123cae28786485bb7a036935f0f6a11";

export const eventId1 = "evt_012310c8493f4a218d2e2b045442974a";
export const eventId2 = "evt_012310c8493f4a218d2e2b045442974b";

export const gameId1 = "gam_0123f51cc1ca4748ad5e8abab88277ea";
export const gameId2 = "gam_0124f51cc1ca4748ad5e8abab88277ea";
export const gameId3 = "gam_0125f51cc1ca4748ad5e8abab88277ea";
export const gameId4 = "gam_0126f51cc1ca4748ad5e8abab88277ea";
export const gameId5 = "gam_0127f51cc1ca4748ad5e8abab88277ea";
export const gameId6 = "gam_0128f51cc1ca4748ad5e8abab88277ea";
export const gameId7 = "gam_0129f51cc1ca4748ad5e8abab88277ea";
export const gameId8 = "gam_012af51cc1ca4748ad5e8abab88277ea";
export const gameId9 = "gam_012bf51cc1ca4748ad5e8abab88277ea";
export const gameId10 = "gam_012cf51cc1ca4748ad5e8abab88277ea";
export const gameId11 = "gam_012df51cc1ca4748ad5e8abab88277ea";
export const gameId12 = "gam_012ef51cc1ca4748ad5e8abab88277ea";
export const gameId13 = "gam_012ff51cc1ca4748ad5e8abab88277ea";
export const gameId14 = "gam_0130f51cc1ca4748ad5e8abab88277ea";
export const gameId15 = "gam_0131f51cc1ca4748ad5e8abab88277ea";
export const gameId16 = "gam_0132f51cc1ca4748ad5e8abab88277ea";
export const gameId17 = "gam_0133f51cc1ca4748ad5e8abab88277ea";
export const gameId18 = "gam_0134f51cc1ca4748ad5e8abab88277ea";
export const gameId19 = "gam_0135f51cc1ca4748ad5e8abab88277ea";
export const gameId20 = "gam_0136f51cc1ca4748ad5e8abab88277ea";
export const gameId21 = "gam_0137f51cc1ca4748ad5e8abab88277ea";
export const gameId22 = "gam_0138f51cc1ca4748ad5e8abab88277ea";
export const gameId23 = "gam_0139f51cc1ca4748ad5e8abab88277ea";
export const gameId24 = "gam_013af51cc1ca4748ad5e8abab88277ea";
export const gameId25 = "gam_013bf51cc1ca4748ad5e8abab88277ea";
export const gameId26 = "gam_013cf51cc1ca4748ad5e8abab88277ea";
export const gameId27 = "gam_013df51cc1ca4748ad5e8abab88277ea";
export const gameId28 = "gam_013ef51cc1ca4748ad5e8abab88277ea";
export const gameId29 = "gam_013ff51cc1ca4748ad5e8abab88277ea";
export const gameId30 = "gam_0140f51cc1ca4748ad5e8abab88277ea";
export const gameId31 = "gam_0141f51cc1ca4748ad5e8abab88277ea";
export const gameId32 = "gam_0142f51cc1ca4748ad5e8abab88277ea";
export const gameId33 = "gam_0143f51cc1ca4748ad5e8abab88277ea";
export const gameId34 = "gam_0144f51cc1ca4748ad5e8abab88277ea";
export const gameId35 = "gam_0145f51cc1ca4748ad5e8abab88277ea";
export const gameId36 = "gam_0146f51cc1ca4748ad5e8abab88277ea";
export const gameId37 = "gam_0147f51cc1ca4748ad5e8abab88277ea";
export const gameId38 = "gam_0148f51cc1ca4748ad5e8abab88277ea";
export const gameId39 = "gam_0149f51cc1ca4748ad5e8abab88277ea";
export const gameId40 = "gam_014af51cc1ca4748ad5e8abab88277ea";
export const gameId41 = "gam_014bf51cc1ca4748ad5e8abab88277ea";
export const gameId42 = "gam_014cf51cc1ca4748ad5e8abab88277ea";
export const gameId43 = "gam_014df51cc1ca4748ad5e8abab88277ea";
export const gameId44 = "gam_014ef51cc1ca4748ad5e8abab88277ea";
export const gameId45 = "gam_014ff51cc1ca4748ad5e8abab88277ea";
export const gameId46 = "gam_0150f51cc1ca4748ad5e8abab88277ea";
export const gameId47 = "gam_0151f51cc1ca4748ad5e8abab88277ea";
export const gameId48 = "gam_0152f51cc1ca4748ad5e8abab88277ea";
export const gameId49 = "gam_0153f51cc1ca4748ad5e8abab88277ea";
export const gameId50 = "gam_0154f51cc1ca4748ad5e8abab88277ea";
export const gameId51 = "gam_0155f51cc1ca4748ad5e8abab88277ea";
export const gameId52 = "gam_0156f51cc1ca4748ad5e8abab88277ea";
export const gameId53 = "gam_0157f51cc1ca4748ad5e8abab88277ea";
export const gameId54 = "gam_0158f51cc1ca4748ad5e8abab88277ea";
export const gameId55 = "gam_0159f51cc1ca4748ad5e8abab88277ea";
export const gameId56 = "gam_015af51cc1ca4748ad5e8abab88277ea";
export const gameId57 = "gam_015bf51cc1ca4748ad5e8abab88277ea";
export const gameId58 = "gam_015cf51cc1ca4748ad5e8abab88277ea";
export const gameId59 = "gam_015df51cc1ca4748ad5e8abab88277ea";
export const gameId60 = "gam_015ef51cc1ca4748ad5e8abab88277ea";

export const laneId1 = "lan_01239d9e6b6e4c5b9f6b7d9e7f9b6c5a";
export const laneId2 = "lan_01239d9e6b6e4c5b9f6b7d9e7f9b6c5b";
export const laneId3 = "lan_01239d9e6b6e4c5b9f6b7d9e7f9b6c5c";
export const laneId4 = "lan_01239d9e6b6e4c5b9f6b7d9e7f9b6c5d";

export const moneyId1 = "mon_0123e6fcaa8343d0b18b56a71e8c160a";
export const moneyId2 = "mon_0123e6fcaa8343d0b18b56a71e8c160b";
export const moneyId3 = "mon_0123e6fcaa8343d0b18b56a71e8c160c";
export const moneyId4 = "mon_0123e6fcaa8343d0b18b56a71e8c160d";
export const moneyId5 = "mon_0123e6fcaa8343d0b18b56a71e8c160e";
export const moneyId6 = "mon_0123e6fcaa8343d0b18b56a71e8c160f";
export const moneyId7 = "mon_0123e6fcaa8343d0b18b56a71e8c1610";
export const moneyId8 = "mon_0123e6fcaa8343d0b18b56a71e8c1611";
export const moneyId9 = "mon_0123e6fcaa8343d0b18b56a71e8c1612";
export const moneyId10 = "mon_0123e6fcaa8343d0b18b56a71e8c1613";
export const moneyId11 = "mon_0123e6fcaa8343d0b18b56a71e8c1614";
export const moneyId12 = "mon_0123e6fcaa8343d0b18b56a71e8c1615";
export const moneyId13 = "mon_0123e6fcaa8343d0b18b56a71e8c1616";
export const moneyId14 = "mon_0123e6fcaa8343d0b18b56a71e8c1617";
export const moneyId15 = "mon_0123e6fcaa8343d0b18b56a71e8c1618";
export const moneyId16 = "mon_0123e6fcaa8343d0b18b56a71e8c1619";
export const moneyId17 = "mon_0123e6fcaa8343d0b18b56a71e8c161a";
export const moneyId18 = "mon_0123e6fcaa8343d0b18b56a71e8c161b";
export const moneyId19 = "mon_0123e6fcaa8343d0b18b56a71e8c161c";
export const moneyId20 = "mon_0123e6fcaa8343d0b18b56a71e8c161d";
export const moneyId21 = "mon_0123e6fcaa8343d0b18b56a71e8c161e";
export const moneyId22 = "mon_0123e6fcaa8343d0b18b56a71e8c161f";
export const moneyId23 = "mon_0123e6fcaa8343d0b18b56a71e8c1620";
export const moneyId24 = "mon_0123e6fcaa8343d0b18b56a71e8c1621";
export const moneyId25 = "mon_0123e6fcaa8343d0b18b56a71e8c1622";
export const moneyId26 = "mon_0123e6fcaa8343d0b18b56a71e8c1623";
export const moneyId27 = "mon_0123e6fcaa8343d0b18b56a71e8c1624";
export const moneyId28 = "mon_0123e6fcaa8343d0b18b56a71e8c1625";
export const moneyId29 = "mon_0123e6fcaa8343d0b18b56a71e8c1626";
export const moneyId30 = "mon_0123e6fcaa8343d0b18b56a71e8c1627";
export const moneyId31 = "mon_0123e6fcaa8343d0b18b56a71e8c1628";
export const moneyId32 = "mon_0123e6fcaa8343d0b18b56a71e8c1629";
export const moneyId33 = "mon_0123e6fcaa8343d0b18b56a71e8c162a";
export const moneyId34 = "mon_0123e6fcaa8343d0b18b56a71e8c162b";
export const moneyId35 = "mon_0123e6fcaa8343d0b18b56a71e8c162c";
export const moneyId36 = "mon_0123e6fcaa8343d0b18b56a71e8c162d";
export const moneyId37 = "mon_0123e6fcaa8343d0b18b56a71e8c162e";
export const moneyId38 = "mon_0123e6fcaa8343d0b18b56a71e8c162f";
export const moneyId39 = "mon_0123e6fcaa8343d0b18b56a71e8c1630";
export const moneyId40 = "mon_0123e6fcaa8343d0b18b56a71e8c1631";
export const moneyId41 = "mon_0123e6fcaa8343d0b18b56a71e8c1632";
export const moneyId42 = "mon_0123e6fcaa8343d0b18b56a71e8c1633";
export const moneyId43 = "mon_0123e6fcaa8343d0b18b56a71e8c1634";
export const moneyId44 = "mon_0123e6fcaa8343d0b18b56a71e8c1635";
export const moneyId45 = "mon_0123e6fcaa8343d0b18b56a71e8c1636";
export const moneyId46 = "mon_0123e6fcaa8343d0b18b56a71e8c1637";
export const moneyId47 = "mon_0123e6fcaa8343d0b18b56a71e8c1638";
export const moneyId48 = "mon_0123e6fcaa8343d0b18b56a71e8c1639";
export const moneyId49 = "mon_0123e6fcaa8343d0b18b56a71e8c163a";
export const moneyId50 = "mon_0123e6fcaa8343d0b18b56a71e8c163b";
export const moneyId51 = "mon_0123e6fcaa8343d0b18b56a71e8c163c";
export const moneyId52 = "mon_0123e6fcaa8343d0b18b56a71e8c163d";

export const oneBrktId1 = "obk_01238f787de942a1a92aaa2df3e7c18a";
export const oneBrktId2 = "obk_01238f787de942a1a92aaa2df3e7c18b";
export const oneBrktId3 = "obk_01238f787de942a1a92aaa2df3e7c18c";
export const oneBrktId4 = "obk_01238f787de942a1a92aaa2df3e7c18d";
export const oneBrktId5 = "obk_01238f787de942a1a92aaa2df3e7c18e";
export const oneBrktId6 = "obk_01238f787de942a1a92aaa2df3e7c18f";
export const oneBrktId7 = "obk_01238f787de942a1a92aaa2df3e7c190";
export const oneBrktId8 = "obk_01238f787de942a1a92aaa2df3e7c191";
export const oneBrktId9 = "obk_01238f787de942a1a92aaa2df3e7c192";
export const oneBrktId10 = "obk_01238f787de942a1a92aaa2df3e7c193";
export const oneBrktId11 = "obk_01238f787de942a1a92aaa2df3e7c194";
export const oneBrktId12 = "obk_01238f787de942a1a92aaa2df3e7c195";
export const oneBrktId13 = "obk_01238f787de942a1a92aaa2df3e7c196";
export const oneBrktId14 = "obk_01238f787de942a1a92aaa2df3e7c197";
export const oneBrktId15 = "obk_01238f787de942a1a92aaa2df3e7c198";
export const oneBrktId16 = "obk_01238f787de942a1a92aaa2df3e7c199";
export const oneBrktId17 = "obk_01238f787de942a1a92aaa2df3e7c19a";
export const oneBrktId18 = "obk_01238f787de942a1a92aaa2df3e7c19b";
export const oneBrktId19 = "obk_01238f787de942a1a92aaa2df3e7c19c";
export const oneBrktId20 = "obk_01238f787de942a1a92aaa2df3e7c19d";
export const oneBrktId21 = "obk_01238f787de942a1a92aaa2df3e7c19e";
export const oneBrktId22 = "obk_01238f787de942a1a92aaa2df3e7c19f";
export const oneBrktId23 = "obk_01238f787de942a1a92aaa2df3e7c1a0";
export const oneBrktId24 = "obk_01238f787de942a1a92aaa2df3e7c1a1";
export const oneBrktId25 = "obk_01238f787de942a1a92aaa2df3e7c1a2";
export const oneBrktId26 = "obk_01238f787de942a1a92aaa2df3e7c1a3";
export const oneBrktId27 = "obk_01238f787de942a1a92aaa2df3e7c1a4";
export const oneBrktId28 = "obk_01238f787de942a1a92aaa2df3e7c1a5";
export const oneBrktId29 = "obk_01238f787de942a1a92aaa2df3e7c1a6";
export const oneBrktId30 = "obk_01238f787de942a1a92aaa2df3e7c1a7";
export const oneBrktId31 = "obk_01238f787de942a1a92aaa2df3e7c1a8";
export const oneBrktId32 = "obk_01238f787de942a1a92aaa2df3e7c1a9";

export const penId1 = "pen_0123111c721147f7a2bf2702056947ca";
export const penId2 = "pen_0123111c721147f7a2bf2702056947cb";
export const penId3 = "pen_0123111c721147f7a2bf2702056947cc";
export const penId4 = "pen_0123111c721147f7a2bf2702056947cd";
export const penId5 = "pen_0123111c721147f7a2bf2702056947ce";
export const penId6 = "pen_0123111c721147f7a2bf2702056947cf";
export const penId7 = "pen_0123111c721147f7a2bf2702056947d0";
export const penId8 = "pen_0123111c721147f7a2bf2702056947d1";
export const penId9 = "pen_0123111c721147f7a2bf2702056947d2";
export const penId10 = "pen_0123111c721147f7a2bf2702056947d3";
export const penId11 = "pen_0123111c721147f7a2bf2702056947d4";
export const penId12 = "pen_0123111c721147f7a2bf2702056947d5";
export const penId13 = "pen_0123111c721147f7a2bf2702056947d6";
export const penId14 = "pen_0123111c721147f7a2bf2702056947d7";
export const penId15 = "pen_0123111c721147f7a2bf2702056947d8";
export const penId16 = "pen_0123111c721147f7a2bf2702056947d9";
export const penId17 = "pen_0123111c721147f7a2bf2702056947da";
export const penId18 = "pen_0123111c721147f7a2bf2702056947db";
export const penId19 = "pen_0123111c721147f7a2bf2702056947dc";
export const penId20 = "pen_0123111c721147f7a2bf2702056947dd";
export const penId21 = "pen_0123111c721147f7a2bf2702056947de";
export const penId22 = "pen_0123111c721147f7a2bf2702056947df";
export const penId23 = "pen_0123111c721147f7a2bf2702056947e0";
export const penId24 = "pen_0123111c721147f7a2bf2702056947e1";
export const penId25 = "pen_0123111c721147f7a2bf2702056947e2";
export const penId26 = "pen_0123111c721147f7a2bf2702056947e3";
export const penId27 = "pen_0123111c721147f7a2bf2702056947e4";
export const penId28 = "pen_0123111c721147f7a2bf2702056947e5";
export const penId29 = "pen_0123111c721147f7a2bf2702056947e6";
export const penId30 = "pen_0123111c721147f7a2bf2702056947e7";

export const playerId1 = "ply_0123e9e6b6e4c5b9f6b7d9e7f9b6c5aa";
export const playerId2 = "ply_0123e9e6b6e4c5b9f6b7d9e7f9b6c5bb";
export const playerId3 = "ply_0123e9e6b6e4c5b9f6b7d9e7f9b6c5cc";
export const playerId4 = "ply_0123e9e6b6e4c5b9f6b7d9e7f9b6c5dd";
export const playerId5 = "ply_0123e9e6b6e4c5b9f6b7d9e7f9b6c5ee";
export const playerId6 = "ply_0123e9e6b6e4c5b9f6b7d9e7f9b6c5ff";
export const playerId7 = "ply_0123e9e6b6e4c5b9f6b7d9e7f9b6c5ab";
export const playerId8 = "ply_0123e9e6b6e4c5b9f6b7d9e7f9b6c5ac";
export const playerId9 = "ply_0123e9e6b6e4c5b9f6b7d9e7f9b6c5ad";
export const playerId10 = "ply_0123e9e6b6e4c5b9f6b7d9e7f9b6c5ae";
export const playerId11 = "ply_0123e9e6b6e4c5b9f6b7d9e7f9b6c5af";
export const playerId12 = "ply_0123e9e6b6e4c5b9f6b7d9e7f9b6c5ba";
export const playerId13 = "ply_0123e9e6b6e4c5b9f6b7d9e7f9b6c5bc"; // go to ...c5bc
export const playerId14 = "ply_0123e9e6b6e4c5b9f6b7d9e7f9b6c5bd";
export const playerId15 = "ply_0123e9e6b6e4c5b9f6b7d9e7f9b6c5be";
export const playerId16 = "ply_0123e9e6b6e4c5b9f6b7d9e7f9b6c5bf";

export const potId1 = "pot_01238f787de942a1a92aaa2df3e7c18a";
export const potId2 = "pot_01238f787de942a1a92aaa2df3e7c18b";
export const potId3 = "pot_01238f787de942a1a92aaa2df3e7c18c";
export const potId4 = "pot_01238f787de942a1a92aaa2df3e7c18d";
export const potId5 = "pot_01238f787de942a1a92aaa2df3e7c18e";
export const potPfId1 = "ppf_0123cae28786485bb7a036935f0f6a0a";
export const potPfId2 = "ppf_0123cae28786485bb7a036935f0f6a0b";
export const potPfId3 = "ppf_0123cae28786485bb7a036935f0f6a0c";
export const potPfId4 = "ppf_0123cae28786485bb7a036935f0f6a0d";
export const potPfId5 = "ppf_0123cae28786485bb7a036935f0f6a0e";
export const potPfId6 = "ppf_0123cae28786485bb7a036935f0f6a0f";
export const potPfId7 = "ppf_0123cae28786485bb7a036935f0f6a10";

export const squadId1 = "sqd_012366e1174642c7a1bcec47a50f275a";
export const squadId2 = "sqd_012366e1174642c7a1bcec47a50f275b";
export const stageId1 = "stg_01238f787de942a1a92aaa2df3e7c18a";
export const stageId2 = "stg_01238f787de942a1a92aaa2df3e7c18b";
export const timeStampDate = "2026-03-19T01:45:18.741Z";
export const timeStampNumber = 1742348718741;
export const tmntId = "tmt_0123388a8fc4641a2e37233f1d6bebd1";
export const userId = "usr_0123fb5d314fff1ff5da6521a2fa7bda";

export const mockDivPrizeFund = (57 * 9) + 0; // (events[0].prizefund * players.length) + events[0].added_money
export const mockPot1PrizeFund = 660;
export const mockPot1PerGamePrizeFund = 110;
export const mockPot2PrizeFund = 275;
export const mockElim1PrizeFund = 35;
export const mockElim2PrizeFund = 35;

export const mockUser: userFormType  = {
  id: userId,
  email: "john.doe@example.com",
  first_name: "John",
  last_name: "Doe",  
  password: "Test123!",
  phone: "800-555-1234",
  role: "DIRECTOR",  
};

export const mockBowl: bowlType = {
  id: bowlId,
  bowl_name: "Mock Bowl",
  city: "Somewhere",
  state: "CA",
  url: "https://www.google.com",
};

export const mockTmntFullData: tmntFullType = {
  tmnt: {
    ...initTmnt,
    id: tmntId,
    user_id: userId,
    tmnt_name: "Mock Tournament",
    bowl_id: bowlId,
    bowl: {
      bowl_name: mockBowl.bowl_name,
      city: mockBowl.city,
      state: mockBowl.state,
      url: mockBowl.url,
    },
    start_date_str: "2025-09-01",
    end_date_str: "2025-09-01",
    max_score_300: true,
  },
  brktEntries: [
    // scratch games 1-3
    {
      ...blankBrktEntry,
      id: brktEntryId1,
      brkt_id: brktId1,
      player_id: playerId1,
      num_brackets: 10,
      num_refunds: 1,
      fee: "50",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId2,
      brkt_id: brktId1,
      player_id: playerId2,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId3,
      brkt_id: brktId1,
      player_id: playerId3,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId4,
      brkt_id: brktId1,
      player_id: playerId4,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId5,
      brkt_id: brktId1,
      player_id: playerId5,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId6,
      brkt_id: brktId1,
      player_id: playerId6,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId7,
      brkt_id: brktId1,
      player_id: playerId7,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId8,
      brkt_id: brktId1,
      player_id: playerId8,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    // scratch games 4-6
    {
      ...blankBrktEntry,
      id: brktEntryId9,
      brkt_id: brktId2,
      player_id: playerId1,
      num_brackets: 10,
      num_refunds: 1,
      fee: "50",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId10,
      brkt_id: brktId2,
      player_id: playerId2,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId11,
      brkt_id: brktId2,
      player_id: playerId3,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId12,
      brkt_id: brktId2,
      player_id: playerId4,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId13,
      brkt_id: brktId2,
      player_id: playerId5,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId14,
      brkt_id: brktId2,
      player_id: playerId6,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId15,
      brkt_id: brktId2,
      player_id: playerId7,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId16,
      brkt_id: brktId2,
      player_id: playerId8,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    // handicap games 1-3
    {
      ...blankBrktEntry,
      id: brktEntryId17,
      brkt_id: brktId3,
      player_id: playerId1,
      num_brackets: 8,      
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId18,
      brkt_id: brktId3,
      player_id: playerId2,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId19,
      brkt_id: brktId3,
      player_id: playerId3,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId20,
      brkt_id: brktId3,
      player_id: playerId4,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId21,
      brkt_id: brktId3,
      player_id: playerId5,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId22,
      brkt_id: brktId3,
      player_id: playerId6,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId23,
      brkt_id: brktId3,
      player_id: playerId7,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId24,
      brkt_id: brktId3,
      player_id: playerId8,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    // handicap games 4-6
    {
      ...blankBrktEntry,
      id: brktEntryId25,
      brkt_id: brktId4,
      player_id: playerId1,
      num_brackets: 8,      
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId26,
      brkt_id: brktId4,
      player_id: playerId2,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId27,
      brkt_id: brktId4,
      player_id: playerId3,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId28,
      brkt_id: brktId4,
      player_id: playerId4,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId29,
      brkt_id: brktId4,
      player_id: playerId5,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId30,
      brkt_id: brktId4,
      player_id: playerId6,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId31,
      brkt_id: brktId4,
      player_id: playerId7,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
    {
      ...blankBrktEntry,
      id: brktEntryId32,
      brkt_id: brktId4,
      player_id: playerId8,
      num_brackets: 8,
      fee: "40",
      time_stamp: timeStampNumber,
    },
  ],
  brktSeeds: [
    // seeds for brkt 1 - scratch games 1-3
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId1,
      seed: 0,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId1,
      seed: 1,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId1,
      seed: 2,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId1,
      seed: 3,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId1,
      seed: 4,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId1,
      seed: 5,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId1,
      seed: 6,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId1,
      seed: 7,
      player_id: playerId8,
    },
    // randmized other 7 brackets
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId2,
      seed: 0,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId2,
      seed: 1,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId2,
      seed: 2,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId2,
      seed: 3,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId2,
      seed: 4,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId2,
      seed: 5,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId2,
      seed: 6,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId2,
      seed: 7,
      player_id: playerId5,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId3,
      seed: 0,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId3,
      seed: 1,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId3,
      seed: 2,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId3,
      seed: 3,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId3,
      seed: 4,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId3,
      seed: 5,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId3,
      seed: 6,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId3,
      seed: 7,
      player_id: playerId4,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId4,
      seed: 0,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId4,
      seed: 1,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId4,
      seed: 2,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId4,
      seed: 3,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId4,
      seed: 4,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId4,
      seed: 5,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId4,
      seed: 6,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId4,
      seed: 7,
      player_id: playerId3,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId5,
      seed: 0,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId5,
      seed: 1,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId5,
      seed: 2,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId5,
      seed: 3,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId5,
      seed: 4,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId5,
      seed: 5,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId5,
      seed: 6,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId5,
      seed: 7,
      player_id: playerId6,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId6,
      seed: 0,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId6,
      seed: 1,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId6,
      seed: 2,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId6,
      seed: 3,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId6,
      seed: 4,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId6,
      seed: 5,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId6,
      seed: 6,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId6,
      seed: 7,
      player_id: playerId1,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId7,
      seed: 0,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId7,
      seed: 1,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId7,
      seed: 2,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId7,
      seed: 3,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId7,
      seed: 4,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId7,
      seed: 5,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId7,
      seed: 6,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId7,
      seed: 7,
      player_id: playerId6,
    },
    // seeds for brkt 2 - scratch games 4-6
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId8,
      seed: 0,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId8,
      seed: 1,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId8,
      seed: 2,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId8,
      seed: 3,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId8,
      seed: 4,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId8,
      seed: 5,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId8,
      seed: 6,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId8,
      seed: 7,
      player_id: playerId3,
    },    

    // seeds for brckId2

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId9,
      seed: 0,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId9,
      seed: 1,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId9,
      seed: 2,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId9,
      seed: 3,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId9,
      seed: 4,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId9,
      seed: 5,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId9,
      seed: 6,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId9,
      seed: 7,
      player_id: playerId8,
    },
    // randmized other 7 brackets
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId10,
      seed: 0,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId10,
      seed: 1,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId10,
      seed: 2,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId10,
      seed: 3,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId10,
      seed: 4,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId10,
      seed: 5,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId10,
      seed: 6,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId10,
      seed: 7,
      player_id: playerId5,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId11,
      seed: 0,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId11,
      seed: 1,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId11,
      seed: 2,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId11,
      seed: 3,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId11,
      seed: 4,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId11,
      seed: 5,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId11,
      seed: 6,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId11,
      seed: 7,
      player_id: playerId4,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId12,
      seed: 0,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId12,
      seed: 1,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId12,
      seed: 2,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId12,
      seed: 3,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId12,
      seed: 4,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId12,
      seed: 5,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId12,
      seed: 6,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId12,
      seed: 7,
      player_id: playerId3,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId13,
      seed: 0,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId13,
      seed: 1,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId13,
      seed: 2,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId13,
      seed: 3,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId13,
      seed: 4,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId13,
      seed: 5,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId13,
      seed: 6,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId13,
      seed: 7,
      player_id: playerId6,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId14,
      seed: 0,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId14,
      seed: 1,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId14,
      seed: 2,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId14,
      seed: 3,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId14,
      seed: 4,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId14,
      seed: 5,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId14,
      seed: 6,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId14,
      seed: 7,
      player_id: playerId1,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId15,
      seed: 0,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId15,
      seed: 1,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId15,
      seed: 2,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId15,
      seed: 3,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId15,
      seed: 4,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId15,
      seed: 5,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId15,
      seed: 6,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId15,
      seed: 7,
      player_id: playerId6,
    },


    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId16,
      seed: 0,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId16,
      seed: 1,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId16,
      seed: 2,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId16,
      seed: 3,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId16,
      seed: 4,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId16,
      seed: 5,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId16,
      seed: 6,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId16,
      seed: 7,
      player_id: playerId3,
    },    
// seeds for brkt 3 - handicap games 1-3 (oneBrktId17 - oneBrktId24)
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId17,
      seed: 0,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId17,
      seed: 1,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId17,
      seed: 2,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId17,
      seed: 3,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId17,
      seed: 4,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId17,
      seed: 5,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId17,
      seed: 6,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId17,
      seed: 7,
      player_id: playerId5,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId18,
      seed: 0,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId18,
      seed: 1,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId18,
      seed: 2,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId18,
      seed: 3,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId18,
      seed: 4,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId18,
      seed: 5,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId18,
      seed: 6,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId18,
      seed: 7,
      player_id: playerId5,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId19,
      seed: 0,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId19,
      seed: 1,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId19,
      seed: 2,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId19,
      seed: 3,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId19,
      seed: 4,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId19,
      seed: 5,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId19,
      seed: 6,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId19,
      seed: 7,
      player_id: playerId8,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId20,
      seed: 0,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId20,
      seed: 1,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId20,
      seed: 2,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId20,
      seed: 3,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId20,
      seed: 4,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId20,
      seed: 5,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId20,
      seed: 6,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId20,
      seed: 7,
      player_id: playerId2,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId21,
      seed: 0,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId21,
      seed: 1,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId21,
      seed: 2,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId21,
      seed: 3,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId21,
      seed: 4,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId21,
      seed: 5,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId21,
      seed: 6,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId21,
      seed: 7,
      player_id: playerId6,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId22,
      seed: 0,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId22,
      seed: 1,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId22,
      seed: 2,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId22,
      seed: 3,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId22,
      seed: 4,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId22,
      seed: 5,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId22,
      seed: 6,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId22,
      seed: 7,
      player_id: playerId1,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId23,
      seed: 0,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId23,
      seed: 1,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId23,
      seed: 2,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId23,
      seed: 3,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId23,
      seed: 4,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId23,
      seed: 5,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId23,
      seed: 6,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId23,
      seed: 7,
      player_id: playerId8,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId24,
      seed: 0,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId24,
      seed: 1,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId24,
      seed: 2,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId24,
      seed: 3,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId24,
      seed: 4,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId24,
      seed: 5,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId24,
      seed: 6,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId24,
      seed: 7,
      player_id: playerId1,
    },

    // seeds for brkt 4 - handicap games 4-6 (oneBrktId25 - oneBrktId32)
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId25,
      seed: 0,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId25,
      seed: 1,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId25,
      seed: 2,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId25,
      seed: 3,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId25,
      seed: 4,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId25,
      seed: 5,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId25,
      seed: 6,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId25,
      seed: 7,
      player_id: playerId3,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId26,
      seed: 0,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId26,
      seed: 1,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId26,
      seed: 2,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId26,
      seed: 3,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId26,
      seed: 4,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId26,
      seed: 5,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId26,
      seed: 6,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId26,
      seed: 7,
      player_id: playerId8,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId27,
      seed: 0,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId27,
      seed: 1,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId27,
      seed: 2,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId27,
      seed: 3,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId27,
      seed: 4,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId27,
      seed: 5,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId27,
      seed: 6,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId27,
      seed: 7,
      player_id: playerId4,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId28,
      seed: 0,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId28,
      seed: 1,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId28,
      seed: 2,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId28,
      seed: 3,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId28,
      seed: 4,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId28,
      seed: 5,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId28,
      seed: 6,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId28,
      seed: 7,
      player_id: playerId3,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId29,
      seed: 0,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId29,
      seed: 1,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId29,
      seed: 2,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId29,
      seed: 3,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId29,
      seed: 4,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId29,
      seed: 5,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId29,
      seed: 6,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId29,
      seed: 7,
      player_id: playerId8,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId30,
      seed: 0,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId30,
      seed: 1,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId30,
      seed: 2,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId30,
      seed: 3,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId30,
      seed: 4,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId30,
      seed: 5,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId30,
      seed: 6,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId30,
      seed: 7,
      player_id: playerId8,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId31,
      seed: 0,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId31,
      seed: 1,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId31,
      seed: 2,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId31,
      seed: 3,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId31,
      seed: 4,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId31,
      seed: 5,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId31,
      seed: 6,
      player_id: playerId3,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId31,
      seed: 7,
      player_id: playerId6,
    },

    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId32,
      seed: 0,
      player_id: playerId7,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId32,
      seed: 1,
      player_id: playerId2,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId32,
      seed: 2,
      player_id: playerId8,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId32,
      seed: 3,
      player_id: playerId5,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId32,
      seed: 4,
      player_id: playerId6,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId32,
      seed: 5,
      player_id: playerId1,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId32,
      seed: 6,
      player_id: playerId4,
    },
    {
      ...blankBrktSeed,
      one_brkt_id: oneBrktId32,
      seed: 7,
      player_id: playerId3,
    },    
  ],
  brkts: [
    {
      ...initBrkt,
      id: brktId1,
      squad_id: squadId1,
      div_id: divId1,
      sort_order: 1,
      start: 1,
      games: 3,
      players: 8,
      fee: "5",
      first: "25",
      second: "10",
      admin: "5",
      fsa: "40",
    },
    {
      ...initBrkt,
      id: brktId2,
      squad_id: squadId1,
      div_id: divId1,
      sort_order: 2,
      start: 4,
      games: 3,
      players: 8,
      fee: "5",
      first: "25",
      second: "10",
      admin: "5",
      fsa: "40",
    },
    {
      ...initBrkt,
      id: brktId3,
      squad_id: squadId1,
      div_id: divId2,
      sort_order: 3,
      start: 1,
      games: 3,
      players: 8,
      fee: "5",
      first: "25",
      second: "10",
      admin: "5",
      fsa: "40",
    },
    {
      ...initBrkt,
      id: brktId4,
      squad_id: squadId1,
      div_id: divId2,
      sort_order: 4,
      start: 4,
      games: 3,
      players: 8,
      fee: "5",
      first: "25",
      second: "10",
      admin: "5",
      fsa: "40",
    },
  ],
  divs: [
    {
      ...initDiv,
      id: divId1,
      tmnt_id: tmntId,
      div_name: "Scratch",
      hdcp_per: 0,
      hdcp_from: 230,
      int_hdcp: true,
      hdcp_for: "Game",
      sort_order: 1,      
    },
    {
      ...initDiv,
      id: divId2,
      tmnt_id: tmntId,
      div_name: "Handicap",
      hdcp_per: 0.9,
      hdcp_from: 230,
      int_hdcp: true,
      hdcp_for: "Game",
      sort_order: 2,
    },
  ],
  divEntries: [
    {
      ...blankDivEntry,
      id: divEntryId1,
      squad_id: squadId1,
      div_id: divId1,
      player_id: playerId1,
      fee: "85",
    },
    {
      ...blankDivEntry,
      id: divEntryId2,
      squad_id: squadId1,
      div_id: divId1,
      player_id: playerId2,
      fee: "85",
    },
    {
      ...blankDivEntry,
      id: divEntryId3,
      squad_id: squadId1,
      div_id: divId1,
      player_id: playerId3,
      fee: "85",
    },
    {
      ...blankDivEntry,
      id: divEntryId4,
      squad_id: squadId1,
      div_id: divId1,
      player_id: playerId4,
      fee: "85",
    },
    {
      ...blankDivEntry,
      id: divEntryId5,
      squad_id: squadId1,
      div_id: divId1,
      player_id: playerId5,
      fee: "85",
    },
    {
      ...blankDivEntry,
      id: divEntryId6,
      squad_id: squadId1,
      div_id: divId1,
      player_id: playerId6,
      fee: "85",
    },
    {
      ...blankDivEntry,
      id: divEntryId7,
      squad_id: squadId1,
      div_id: divId1,
      player_id: playerId7,
      fee: "85",
    },
    {
      ...blankDivEntry,
      id: divEntryId8,
      squad_id: squadId1,
      div_id: divId1,
      player_id: playerId8,
      fee: "85",
    },
    {
      ...blankDivEntry,
      id: divEntryId9,
      squad_id: squadId1,
      div_id: divId2,
      player_id: playerId1,
      fee: "64",
    },
    {
      ...blankDivEntry,
      id: divEntryId10,
      squad_id: squadId1,
      div_id: divId2,
      player_id: playerId2,
      fee: "64",
    },
    {
      ...blankDivEntry,
      id: divEntryId11,
      squad_id: squadId1,
      div_id: divId2,
      player_id: playerId3,
      fee: "64",
    },
    {
      ...blankDivEntry,
      id: divEntryId12,
      squad_id: squadId1,
      div_id: divId2,
      player_id: playerId4,
      fee: "64",
    },
    {
      ...blankDivEntry,
      id: divEntryId13,
      squad_id: squadId1,
      div_id: divId2,
      player_id: playerId5,
      fee: "64",
    },
    {
      ...blankDivEntry,
      id: divEntryId14,
      squad_id: squadId1,
      div_id: divId2,
      player_id: playerId6,
      fee: "64",
    },
    {
      ...blankDivEntry,
      id: divEntryId15,
      squad_id: squadId1,
      div_id: divId2,
      player_id: playerId7,
      fee: "64",
    },
    {
      ...blankDivEntry,
      id: divEntryId16,
      squad_id: squadId1,
      div_id: divId2,
      player_id: playerId8,
      fee: "64",
    },
    {
      ...blankDivEntry,
      id: divEntryId17,
      squad_id: squadId1,
      div_id: divId1,
      player_id: playerId9,
      fee: "85",
    },
    {
      ...blankDivEntry,
      id: divEntryId18,
      squad_id: squadId1,
      div_id: divId2,
      player_id: playerId10,
      fee: "85",
    }
  ],
  elimEntries: [
    // scratch - games 1-3
    {
      ...blankElimEntry,
      id: elimEntryId1,
      elim_id: elimId1,
      player_id: playerId1,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId2,
      elim_id: elimId1,
      player_id: playerId2,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId3,
      elim_id: elimId1,
      player_id: playerId3,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId4,
      elim_id: elimId1,
      player_id: playerId4,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId5,
      elim_id: elimId1,
      player_id: playerId5,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId6,
      elim_id: elimId1,
      player_id: playerId6,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId7,
      elim_id: elimId1,
      player_id: playerId7,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId8,
      elim_id: elimId1,
      player_id: playerId8,
      fee: "5",
    },
    // scratch - games 4-6
    {
      ...blankElimEntry,
      id: elimEntryId9,
      elim_id: elimId2,
      player_id: playerId1,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId10,
      elim_id: elimId2,
      player_id: playerId2,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId11,
      elim_id: elimId2,
      player_id: playerId3,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId12,
      elim_id: elimId2,
      player_id: playerId4,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId13,
      elim_id: elimId2,
      player_id: playerId5,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId14,
      elim_id: elimId2,
      player_id: playerId6,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId15,
      elim_id: elimId2,
      player_id: playerId7,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId16,
      elim_id: elimId2,
      player_id: playerId8,
      fee: "5",
    },    
    // handicap - games 1-3
    {
      ...blankElimEntry,
      id: elimEntryId17,
      elim_id: elimId3,
      player_id: playerId1,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId18,
      elim_id: elimId3,
      player_id: playerId2,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId19,
      elim_id: elimId3,
      player_id: playerId3,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId20,
      elim_id: elimId3,
      player_id: playerId4,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId21,
      elim_id: elimId3,
      player_id: playerId5,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId22,
      elim_id: elimId3,
      player_id: playerId6,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId23,
      elim_id: elimId3,
      player_id: playerId7,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId24,
      elim_id: elimId3,
      player_id: playerId8,
      fee: "5",
    },
    // handicap - games 4-6
    {
      ...blankElimEntry,
      id: elimEntryId25,
      elim_id: elimId4,
      player_id: playerId1,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId26,
      elim_id: elimId4,
      player_id: playerId2,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId27,
      elim_id: elimId4,
      player_id: playerId3,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId28,
      elim_id: elimId4,
      player_id: playerId4,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId29,
      elim_id: elimId4,
      player_id: playerId5,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId30,
      elim_id: elimId4,
      player_id: playerId6,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId31,
      elim_id: elimId4,
      player_id: playerId7,
      fee: "5",
    },
    {
      ...blankElimEntry,
      id: elimEntryId32,
      elim_id: elimId4,
      player_id: playerId8,
      fee: "5",
    },    
  ],
  elims: [
    // scratch - games 1-3
    {
      ...initElim,
      id: elimId1,
      squad_id: squadId1,
      div_id: divId1,
      sort_order: 1,
      start: 1,
      games: 3,
      fee: "5",
    },
    // scratch - games 4-6
    {
      ...initElim,
      id: elimId2,
      squad_id: squadId1,
      div_id: divId1,
      sort_order: 2,
      start: 4,
      games: 3,
      fee: "5",
    },
    // handicap - games 1-3
    {
      ...initElim,
      id: elimId3,
      squad_id: squadId1,
      div_id: divId2,
      sort_order: 3,
      start: 1,
      games: 3,
      fee: "5",
    },
    // handicap - games 4-6
    {
      ...initElim,
      id: elimId4,
      squad_id: squadId1,
      div_id: divId2,
      sort_order: 4,
      start: 4,
      games: 3,
      fee: "5",
    },
  ],
  events: [
    {
      ...initEvent,
      id: eventId1,
      tmnt_id: tmntId,
      event_name: "Singles",
      team_size: 1,
      games: 6,
      entry_fee: "85",
      lineage: "21",
      prize_fund: "57",
      other: "2",
      expenses: "5",
      added_money: "0",
      lpox: "85",
      sort_order: 1,
    },
  ],
  lanes: [
    {
      ...initLane,
      id: laneId1,
      lane_number: 29,
      squad_id: squadId1,
      in_use: true,
    },
    {
      ...initLane,
      id: laneId2,
      lane_number: 30,
      squad_id: squadId1,
      in_use: true,
    },
    {
      ...initLane,
      id: laneId3,
      lane_number: 31,
      squad_id: squadId1,
      in_use: true,
    },
    {
      ...initLane,
      id: laneId4,
      lane_number: 32,
      squad_id: squadId1,
      in_use: true,
    },
  ],
  moneys: [
    {
      id: moneyId1,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "ADDED",
      flow: "IN",
      amount: 0,
      pot_id: null,
      brkt_id: null,
      elim_id: null,
      sort_order: 1,
    },
    {
      id: moneyId2,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "ENTRIES",
      flow: "IN",
      amount: 765,
      pot_id: null,
      brkt_id: null,
      elim_id: null,
      sort_order: 2,
    },
    {
      id: moneyId3,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "ENTRIES",
      flow: "IN",
      amount: 597,
      pot_id: null,
      brkt_id: null,
      elim_id: null,
      sort_order: 3,
    },
    {
      id: moneyId4,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "ENTRIES",
      flow: "IN",
      amount: 120,
      pot_id: potId1,
      brkt_id: null,
      elim_id: null,
      sort_order: 4,
    },
    {
      id: moneyId5,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "ENTRIES",
      flow: "IN",      
      amount: 60,
      pot_id: potId2,
      brkt_id: null,
      elim_id: null,
      sort_order: 5,
    },
    {
      id: moneyId6,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "ENTRIES",
      flow: "IN",      
      amount: 120,
      pot_id: potId3,
      brkt_id: null,
      elim_id: null,
      sort_order: 6,
    },
    {
      id: moneyId7,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "ENTRIES",
      flow: "IN",      
      amount: 60,
      pot_id: potId4,
      brkt_id: null,
      elim_id: null,
      sort_order: 7,
    },
    {
      id: moneyId8,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "ENTRIES",
      flow: "IN",
      amount: 330,
      pot_id: null,
      brkt_id: brktId1,
      elim_id: null,
      sort_order: 8,
    },
    {
      id: moneyId9,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "ENTRIES",
      flow: "IN",
      amount: 330,
      pot_id: null,
      brkt_id: brktId2,
      elim_id: null,
      sort_order: 9,
    },
    {
      id: moneyId10,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "ENTRIES",
      flow: "IN",
      amount: 320,
      pot_id: null,
      brkt_id: brktId3,
      elim_id: null,
      sort_order: 10,
    },
    {
      id: moneyId11,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "ENTRIES",
      flow: "IN",
      amount: 320,
      pot_id: null,
      brkt_id: brktId4,
      elim_id: null,
      sort_order: 11,
    },
    {
      id: moneyId12,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "ENTRIES",
      flow: "IN",
      amount: 40,
      pot_id: null,
      brkt_id: null,
      elim_id: elimId1,
      sort_order: 12,
    },
    {
      id: moneyId13,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "ENTRIES",
      flow: "IN",
      amount: 40,
      pot_id: null,
      brkt_id: null,
      elim_id: elimId2,
      sort_order: 13,
    },
    {
      id: moneyId14,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "ENTRIES",
      flow: "IN",
      amount: 40,
      pot_id: null,
      brkt_id: null,
      elim_id: elimId3,
      sort_order: 14,
    },
    {
      id: moneyId15,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "ENTRIES",
      flow: "IN",
      amount: 40,
      pot_id: null,
      brkt_id: null,
      elim_id: elimId4,
      sort_order: 15,
    },
    {
      id: moneyId16,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "LINEAGE",
      flow: "OUT",
      amount: 210,
      pot_id: null,
      brkt_id: null,
      elim_id: null,
      sort_order: 16,
    },
    {
      id: moneyId17,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "OTHER",
      flow: "OUT",
      amount: 18,
      pot_id: null,
      brkt_id: null,
      elim_id: null,
      sort_order: 17,
    },
    {
      id: moneyId18,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "EXPENSES",
      flow: "OUT",
      amount: 45,
      pot_id: null,
      brkt_id: null,
      elim_id: null,
      sort_order: 18,
    },
    {
      id: moneyId19,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "PRIZEFUND",
      flow: "OUT",
      amount: 513,
      pot_id: null,
      brkt_id: null,
      elim_id: null,
      sort_order: 19,
    },
    {
      id: moneyId20,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "OTHER",
      flow: "OUT",
      amount: 18,
      pot_id: null,
      brkt_id: null,
      elim_id: null,
      sort_order: 20,
    },
    {
      id: moneyId21,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "EXPENSES",
      flow: "OUT",
      amount: 45,
      pot_id: null,
      brkt_id: null,
      elim_id: null,
      sort_order: 21,
    },
    {
      id: moneyId22,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "PRIZEFUND",
      flow: "OUT",
      amount: 513,
      pot_id: null,
      brkt_id: null,
      elim_id: null,
      sort_order: 22,
    },
    {
      id: moneyId23,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "PRIZEFUND",
      flow: "OUT",
      amount: 90,
      pot_id: potId1,
      brkt_id: null,
      elim_id: null,
      sort_order: 23,
    },
    {
      id: moneyId24,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "EXPENSES",
      flow: "OUT",
      amount: 30,
      pot_id: potId1,
      brkt_id: null,
      elim_id: null,
      sort_order: 24,
    },
    {
      id: moneyId25,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "PRIZEFUND",
      flow: "OUT",
      amount: 55,
      pot_id: potId2,
      brkt_id: null,
      elim_id: null,
      sort_order: 25,
    },
    {
      id: moneyId26,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "EXPENSES",
      flow: "OUT",
      amount: 5,
      pot_id: potId2,
      brkt_id: null,
      elim_id: null,
      sort_order: 26,
    },
    {
      id: moneyId27,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "PRIZEFUND",
      flow: "OUT",
      amount: 90,
      pot_id: potId3,
      brkt_id: null,
      elim_id: null,
      sort_order: 27,
    },
    {
      id: moneyId28,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "EXPENSES",
      flow: "OUT",
      amount: 30,
      pot_id: potId3,
      brkt_id: null,
      elim_id: null,
      sort_order: 28,
    },
    {
      id: moneyId29,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "PRIZEFUND",
      flow: "OUT",
      amount: 55,
      pot_id: potId4,
      brkt_id: null,
      elim_id: null,
      sort_order: 29,
    },
    {
      id: moneyId30,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "EXPENSES",
      flow: "OUT",
      amount: 5,
      pot_id: potId4,
      brkt_id: null,
      elim_id: null,
      sort_order: 30,
    },
    {
      id: moneyId31,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "PRIZEFUND",
      flow: "OUT",
      amount: 25,
      pot_id: potId5,
      brkt_id: null,
      elim_id: null,
      sort_order: 31,
    },
    {
      id: moneyId32,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "EXPENSES",
      flow: "OUT",
      amount: 5,
      pot_id: potId5,
      brkt_id: null,
      elim_id: null,
      sort_order: 32,
    },
    {
      id: moneyId33,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "PRIZEFUND",
      flow: "OUT",
      amount: 280,
      pot_id: null,
      brkt_id: brktId1,
      elim_id: null,
      sort_order: 33,
    },
    {
      id: moneyId34,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "EXPENSES",
      flow: "OUT",
      amount: 45,
      pot_id: null,
      brkt_id: brktId1,
      elim_id: null,
      sort_order: 34,
    },
    {
      id: moneyId35,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "REFUNDS",
      flow: "OUT",
      amount: 5,
      pot_id: null,
      brkt_id: brktId1,
      elim_id: null,
      sort_order: 35,
    },
    {
      id: moneyId36,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "PRIZEFUND",
      flow: "OUT",
      amount: 280,
      pot_id: null,
      brkt_id: brktId2,
      elim_id: null,
      sort_order: 36,
    },
    {
      id: moneyId37,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "EXPENSES",
      flow: "OUT",
      amount: 45,
      pot_id: null,
      brkt_id: brktId2,
      elim_id: null,
      sort_order: 37,
    },
    {
      id: moneyId38,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "REFUNDS",
      flow: "OUT",
      amount: 5,
      pot_id: null,
      brkt_id: brktId2,
      elim_id: null,
      sort_order: 38,
    },
    {
      id: moneyId39,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "PRIZEFUND",
      flow: "OUT",
      amount: 280,
      pot_id: null,
      brkt_id: brktId3,
      elim_id: null,
      sort_order: 39,
    },
    {
      id: moneyId40,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "EXPENSES",
      flow: "OUT",
      amount: 40,
      pot_id: null,
      brkt_id: brktId3,
      elim_id: null,
      sort_order: 40,
    },
    {
      id: moneyId41,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "REFUNDS",
      flow: "OUT",
      amount: 0,
      pot_id: null,
      brkt_id: brktId3,
      elim_id: null,
      sort_order: 41,
    },
    {
      id: moneyId42,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "PRIZEFUND",
      flow: "OUT",
      amount: 280,
      pot_id: null,
      brkt_id: brktId4,
      elim_id: null,
      sort_order: 42,
    },
    {
      id: moneyId43,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "EXPENSES",
      flow: "OUT",
      amount: 40,
      pot_id: null,
      brkt_id: brktId4,
      elim_id: null,
      sort_order: 43,
    },
    {
      id: moneyId44,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "REFUNDS",
      flow: "OUT",
      amount: 0,
      pot_id: null,
      brkt_id: brktId4,
      elim_id: null,
      sort_order: 44,
    },
    {
      id: moneyId45,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "PRIZEFUND",
      flow: "OUT",
      amount: 35,
      pot_id: null,
      brkt_id: null,
      elim_id: elimId1,
      sort_order: 45,
    },
    {
      id: moneyId46,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "EXPENSES",
      flow: "OUT",
      amount: 5,
      pot_id: null,
      brkt_id: null,
      elim_id: elimId1,
      sort_order: 46,
    },
    {
      id: moneyId47,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "PRIZEFUND",
      flow: "OUT",
      amount: 35,      
      pot_id: null,
      brkt_id: null,
      elim_id: elimId2,
      sort_order: 47,
    },
    {
      id: moneyId48,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId1,
      category: "EXPENSES",
      flow: "OUT",
      amount: 5,
      pot_id: null,
      brkt_id: null,
      elim_id: elimId2,
      sort_order: 48,
    },
    {
      id: moneyId49,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "PRIZEFUND",
      flow: "OUT",
      amount: 35,
      pot_id: null,
      brkt_id: null,
      elim_id: elimId3,
      sort_order: 49,
    },
    {
      id: moneyId50,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "EXPENSES",
      flow: "OUT",
      amount: 5,
      pot_id: null,
      brkt_id: null,
      elim_id: elimId3,
      sort_order: 50,
    },
    {
      id: moneyId51,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "PRIZEFUND",
      flow: "OUT",
      amount: 35,
      pot_id: null,
      brkt_id: null,
      elim_id: elimId4,
      sort_order: 51,
    },
    {
      id: moneyId52,
      event_id: eventId1,
      squad_id: squadId1,
      div_id: divId2,
      category: "EXPENSES",
      flow: "OUT",
      amount: 5,
      pot_id: null,
      brkt_id: null,
      elim_id: elimId4,
      sort_order: 52,
    },
  ],
  oneBrkts: [
    // brkt 1 one brkts - scratch games 1-3
    {
      ...blankOneBrkt,
      id: oneBrktId1,
      brkt_id: brktId1,
      bindex: 0,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId2,
      brkt_id: brktId1,
      bindex: 1,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId3,
      brkt_id: brktId1,
      bindex: 2,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId4,
      brkt_id: brktId1,
      bindex: 3,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId5,
      brkt_id: brktId1,
      bindex: 4,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId6,
      brkt_id: brktId1,
      bindex: 5,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId7,
      brkt_id: brktId1,
      bindex: 6,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId8,
      brkt_id: brktId1,
      bindex: 7,
    },

    // brkt 2 one brkts - scratch games 4-6

    {
      ...blankOneBrkt,
      id: oneBrktId9,
      brkt_id: brktId2,
      bindex: 0,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId10,
      brkt_id: brktId2,
      bindex: 1,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId11,
      brkt_id: brktId2,
      bindex: 2,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId12,
      brkt_id: brktId2,
      bindex: 3,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId13,
      brkt_id: brktId2,
      bindex: 4,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId14,
      brkt_id: brktId2,
      bindex: 5,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId15,
      brkt_id: brktId2,
      bindex: 6,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId16,
      brkt_id: brktId2,
      bindex: 7,
    },

    // brkt 3 one brkts - handicap games 1-3

    {
      ...blankOneBrkt,
      id: oneBrktId17,
      brkt_id: brktId3,
      bindex: 0,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId18,
      brkt_id: brktId3,
      bindex: 1,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId19,
      brkt_id: brktId3,
      bindex: 2,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId20,
      brkt_id: brktId3,
      bindex: 3,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId21,
      brkt_id: brktId3,
      bindex: 4,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId22,
      brkt_id: brktId3,
      bindex: 5,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId23,
      brkt_id: brktId3,
      bindex: 6,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId24,
      brkt_id: brktId3,
      bindex: 7,
    },

    // brkt 4 one brkts - handicap games 4-6

    {
      ...blankOneBrkt,
      id: oneBrktId25,
      brkt_id: brktId4,
      bindex: 0,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId26,
      brkt_id: brktId4,
      bindex: 1,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId27,
      brkt_id: brktId4,
      bindex: 2,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId28,
      brkt_id: brktId4,
      bindex: 3,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId29,
      brkt_id: brktId4,
      bindex: 4,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId30,
      brkt_id: brktId4,
      bindex: 5,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId31,
      brkt_id: brktId4,
      bindex: 6,
    },
    {
      ...blankOneBrkt,
      id: oneBrktId32,
      brkt_id: brktId4,
      bindex: 7,
    },

  ],
  players: [
    {
      ...blankPlayer,
      id: playerId1,
      squad_id: squadId1,
      first_name: "John",
      last_name: "Doe",
      average: 220,
      lane: 29,
      position: "A",
    },
    {
      ...blankPlayer,
      id: playerId2,
      squad_id: squadId1,
      first_name: "Jane",
      last_name: "Doe",
      average: 210,
      lane: 29,
      position: "B",
    },
    {
      ...blankPlayer,
      id: playerId3,
      squad_id: squadId1,
      first_name: "Joe",
      last_name: "Doe",
      average: 200,
      lane: 30,
      position: "A",
    },
    {
      ...blankPlayer,
      id: playerId4,
      squad_id: squadId1,
      first_name: "Jill",
      last_name: "Doe",
      average: 190,
      lane: 30,
      position: "B",
    },
    {
      ...blankPlayer,
      id: playerId5,
      squad_id: squadId1,
      first_name: "Tom",
      last_name: "Smith",
      average: 221,
      lane: 31,
      position: "A",
    },
    {
      ...blankPlayer,
      id: playerId6,
      squad_id: squadId1,
      first_name: "Tony",
      last_name: "Smith",
      average: 211,
      lane: 31,
      position: "B",
    },
    {
      ...blankPlayer,
      id: playerId7,
      squad_id: squadId1,
      first_name: "Tina",
      last_name: "Smith",
      average: 201,
      lane: 32,
      position: "A",
    },
    {
      ...blankPlayer,
      id: playerId8,
      squad_id: squadId1,
      first_name: "Terri",
      last_name: "Smith",
      average: 191,
      lane: 32,
      position: "B",
    },
    {
      ...blankPlayer,
      id: playerId9,
      squad_id: squadId1,
      first_name: "Dave",
      last_name: "Johnson",
      average: 180,
      lane: 29,
      position: "C",
    },
    {
      ...blankPlayer,
      id: playerId10,
      squad_id: squadId1,
      first_name: "Dana",
      last_name: "Williams",
      average: 170,
      lane: 31,
      position: "C",
    }
  ],
  potEntries: [
    // scratch game
    {
      ...blankPotEntry,
      id: penId1,
      pot_id: potId1,
      player_id: playerId1,
      fee: "20",
    },
    {
      ...blankPotEntry,
      id: penId2,
      pot_id: potId1,
      player_id: playerId2,
      fee: "20",
    },
    {
      ...blankPotEntry,
      id: penId3,
      pot_id: potId1,
      player_id: playerId3,
      fee: "20",
    },
    {
      ...blankPotEntry,
      id: penId4,
      pot_id: potId1,
      player_id: playerId4,
      fee: "20",
    },
    {
      ...blankPotEntry,
      id: penId5,
      pot_id: potId1,
      player_id: playerId5,
      fee: "20",
    },
    {
      ...blankPotEntry,
      id: penId6,
      pot_id: potId1,
      player_id: playerId6,
      fee: "20",
    },
    // scratch last game
    {
      ...blankPotEntry,
      id: penId7,
      pot_id: potId2,
      player_id: playerId1,
      fee: "10",
    },
    {
      ...blankPotEntry,
      id: penId8,
      pot_id: potId2,
      player_id: playerId2,
      fee: "10",
    },
    {
      ...blankPotEntry,
      id: penId9,
      pot_id: potId2,
      player_id: playerId3,
      fee: "10",
    },
    {
      ...blankPotEntry,
      id: penId10,
      pot_id: potId2,
      player_id: playerId4,
      fee: "10",
    },
    {
      ...blankPotEntry,
      id: penId11,
      pot_id: potId2,
      player_id: playerId5,
      fee: "10",
    },
    {
      ...blankPotEntry,
      id: penId12,
      pot_id: potId2,
      player_id: playerId6,
      fee: "10",
    },
    // handicap game    
    {
      ...blankPotEntry,
      id: penId13,
      pot_id: potId3,
      player_id: playerId1,
      fee: "20",
    },
    {
      ...blankPotEntry,
      id: penId14,
      pot_id: potId3,
      player_id: playerId2,
      fee: "20",
    },
    {
      ...blankPotEntry,
      id: penId15,
      pot_id: potId3,
      player_id: playerId3,
      fee: "20",
    },
    {
      ...blankPotEntry,
      id: penId16,
      pot_id: potId3,
      player_id: playerId4,
      fee: "20",
    },
    {
      ...blankPotEntry,
      id: penId17,
      pot_id: potId3,
      player_id: playerId5,
      fee: "20",
    },
    {
      ...blankPotEntry,
      id: penId18,
      pot_id: potId3,
      player_id: playerId6,
      fee: "20",
    },
    // handicap last game
    {
      ...blankPotEntry,
      id: penId19,
      pot_id: potId4,
      player_id: playerId1,
      fee: "10",
    },
    {
      ...blankPotEntry,
      id: penId20,
      pot_id: potId4,
      player_id: playerId2,
      fee: "10",
    },
    {
      ...blankPotEntry,
      id: penId21,
      pot_id: potId4,
      player_id: playerId3,
      fee: "10",
    },
    {
      ...blankPotEntry,
      id: penId22,
      pot_id: potId4,
      player_id: playerId4,
      fee: "10",
    },
    {
      ...blankPotEntry,
      id: penId23,
      pot_id: potId4,
      player_id: playerId5,
      fee: "10",
    },
    {
      ...blankPotEntry,
      id: penId24,
      pot_id: potId4,
      player_id: playerId6,
      fee: "10",
    },
    // scratch series
    {
      ...blankPotEntry,
      id: penId25,
      pot_id: potId5,
      player_id: playerId1,
      fee: "5",
    },
    {
      ...blankPotEntry,
      id: penId26,
      pot_id: potId5,
      player_id: playerId2,
      fee: "5",
    },
    {
      ...blankPotEntry,
      id: penId27,
      pot_id: potId5,
      player_id: playerId3,
      fee: "5",
    },
    {
      ...blankPotEntry,
      id: penId28,
      pot_id: potId5,
      player_id: playerId4,
      fee: "5",
    },
    {
      ...blankPotEntry,
      id: penId29,
      pot_id: potId5,
      player_id: playerId5,
      fee: "5",
    },
    {
      ...blankPotEntry,
      id: penId30,
      pot_id: potId5,
      player_id: playerId6,
      fee: "5",
    },
  ],
  pots: [
    {
      ...initPot,
      id: potId1,
      squad_id: squadId1,
      div_id: divId1,
      sort_order: 1,
      fee: "20",
      pot_type: ptGame,
    },
    {
      ...initPot,
      id: potId2,
      squad_id: squadId1,
      div_id: divId1,
      sort_order: 2,
      fee: "10",
      pot_type: ptLastGame,
    },
    {
      ...initPot,
      id: potId3,
      squad_id: squadId1,
      div_id: divId2,
      sort_order: 3,
      fee: "20",
      pot_type: ptGame,
    },
    {
      ...initPot,
      id: potId4,
      squad_id: squadId1,
      div_id: divId2,
      sort_order: 4,
      fee: "10",
      pot_type: ptLastGame,
    },
    {
      ...initPot,
      id: potId5,
      squad_id: squadId1,
      div_id: divId1,
      sort_order: 5,
      fee: "5",
      pot_type: ptSeries,
    },
  ],
  squads: [
    {
      ...initSquad,
      id: squadId1,
      event_id: eventId1,
      squad_name: "Squad 1",
      squad_date_str: "2025-09-01",
      squad_time: null,
      games: 6,
      lane_count: 4,
      starting_lane: 29,
      sort_order: 1,
    },
  ],
  stage: {
    id: stageId1,
    squad_id: squadId1,
    stage: SquadStage.DEFINE,
    stage_set_at: "2025-09-01T00:00:00.000Z",
    scores_started_at: null,
    stage_override_enabled: false,
    stage_override_at: null,
    stage_override_reason: "",
  },
};

export const mockByePlayer: playerType = {
  ...initPlayer,
  id: byeId,
  squad_id: squadId1,
  first_name: "Bye",
  last_name: null as unknown as playerType["last_name"],
  lane: null as unknown as playerType["lane"],
  position: null as unknown as playerType["position"],
};

export const mockFullTmntStage: fullStageType = {
  id: stageId1,
  squad_id: squadId1,
  stage: SquadStage.DEFINE,
  stage_set_at: "2025-09-01T00:00:00.000Z",
  scores_started_at: null,
  stage_override_enabled: false,
  stage_override_at: null,
  stage_override_reason: "",
};

export const mockGames: gameType[] = [
  {
    id: gameId1,
    squad_id: squadId1,
    player_id: playerId1,
    game_num: 1,
    score: 201,
  },
  {
    id: gameId2,
    squad_id: squadId1,
    player_id: playerId1,
    game_num: 2,
    score: 202,
  },
  {
    id: gameId3,
    squad_id: squadId1,
    player_id: playerId1,
    game_num: 3,
    score: 203,
  },
  {
    id: gameId4,
    squad_id: squadId1,
    player_id: playerId1,
    game_num: 4,
    score: 252,
  },
  {
    id: gameId5,
    squad_id: squadId1,
    player_id: playerId1,
    game_num: 5,
    score: 182,
  },
  {
    id: gameId6,
    squad_id: squadId1,
    player_id: playerId1,
    game_num: 6,
    score: 185,
  },
  {
    id: gameId7,
    squad_id: squadId1,
    player_id: playerId2,
    game_num: 1,
    score: 210,
  },
  {
    id: gameId8,
    squad_id: squadId1,
    player_id: playerId2,
    game_num: 2,
    score: 211,
  },
  {
    id: gameId9,
    squad_id: squadId1,
    player_id: playerId2,
    game_num: 3,
    score: 212,
  },
  {
    id: gameId10,
    squad_id: squadId1,
    player_id: playerId2,
    game_num: 4,
    score: 265,
  },
  {
    id: gameId11,
    squad_id: squadId1,
    player_id: playerId2,
    game_num: 5,
    score: 202,
  },
  {
    id: gameId12,
    squad_id: squadId1,
    player_id: playerId2,
    game_num: 6,
    score: 186,
  },
  {
    id: gameId13,
    squad_id: squadId1,
    player_id: playerId3,
    game_num: 1,
    score: 195,
  },
  {
    id: gameId14,
    squad_id: squadId1,
    player_id: playerId3,
    game_num: 2,
    score: 196,
  },
  {
    id: gameId15,
    squad_id: squadId1,
    player_id: playerId3,
    game_num: 3,
    score: 197,
  },
  {
    id: gameId16,
    squad_id: squadId1,
    player_id: playerId3,
    game_num: 4,
    score: 264,
  },
  {
    id: gameId17,
    squad_id: squadId1,
    player_id: playerId3,
    game_num: 5,
    score: 242,
  },
  {
    id: gameId18,
    squad_id: squadId1,
    player_id: playerId3,
    game_num: 6,
    score: 207,
  },
  {
    id: gameId19,
    squad_id: squadId1,
    player_id: playerId4,
    game_num: 1,
    score: 205,
  },
  {
    id: gameId20,
    squad_id: squadId1,
    player_id: playerId4,
    game_num: 2,
    score: 206,
  },
  {
    id: gameId21,
    squad_id: squadId1,
    player_id: playerId4,
    game_num: 3,
    score: 207,
  },
  {
    id: gameId22,
    squad_id: squadId1,
    player_id: playerId4,
    game_num: 4,
    score: 181,
  },
  {
    id: gameId23,
    squad_id: squadId1,
    player_id: playerId4,
    game_num: 5,
    score: 188,
  },
  {
    id: gameId24,
    squad_id: squadId1,
    player_id: playerId4,
    game_num: 6,
    score: 195,
  },
  {
    id: gameId25,
    squad_id: squadId1,
    player_id: playerId5,
    game_num: 1,
    score: 225,
  },
  {
    id: gameId26,
    squad_id: squadId1,
    player_id: playerId5,
    game_num: 2,
    score: 226,
  },
  {
    id: gameId27,
    squad_id: squadId1,
    player_id: playerId5,
    game_num: 3,
    score: 227,
  },
  {
    id: gameId28,
    squad_id: squadId1,
    player_id: playerId5,
    game_num: 4,
    score: 228,
  },
  {
    id: gameId29,
    squad_id: squadId1,
    player_id: playerId5,
    game_num: 5,
    score: 182,
  },
  {
    id: gameId30,
    squad_id: squadId1,
    player_id: playerId5,
    game_num: 6,
    score: 224,
  },
  {
    id: gameId31,
    squad_id: squadId1,
    player_id: playerId6,
    game_num: 1,
    score: 229,
  },
  {
    id: gameId32,
    squad_id: squadId1,
    player_id: playerId6,
    game_num: 2,
    score: 216,
  },
  {
    id: gameId33,
    squad_id: squadId1,
    player_id: playerId6,
    game_num: 3,
    score: 217,
  },
  {
    id: gameId34,
    squad_id: squadId1,
    player_id: playerId6,
    game_num: 4,
    score: 222,
  },
  {
    id: gameId35,
    squad_id: squadId1,
    player_id: playerId6,
    game_num: 5,
    score: 183,
  },
  {
    id: gameId36,
    squad_id: squadId1,
    player_id: playerId6,
    game_num: 6,
    score: 213,
  },
  {
    id: gameId37,
    squad_id: squadId1,
    player_id: playerId7,
    game_num: 1,
    score: 190,
  },
  {
    id: gameId38,
    squad_id: squadId1,
    player_id: playerId7,
    game_num: 2,
    score: 191,
  },
  {
    id: gameId39,
    squad_id: squadId1,
    player_id: playerId7,
    game_num: 3,
    score: 192,
  },
  {
    id: gameId40,
    squad_id: squadId1,
    player_id: playerId7,
    game_num: 4,
    score: 193,
  },
  {
    id: gameId41,
    squad_id: squadId1,
    player_id: playerId7,
    game_num: 5,
    score: 228,
  },
  {
    id: gameId42,
    squad_id: squadId1,
    player_id: playerId7,
    game_num: 6,
    score: 199,
  },
  {
    id: gameId43,
    squad_id: squadId1,
    player_id: playerId8,
    game_num: 1,
    score: 230,
  },
  {
    id: gameId44,
    squad_id: squadId1,
    player_id: playerId8,
    game_num: 2,
    score: 231,
  },
  {
    id: gameId45,
    squad_id: squadId1,
    player_id: playerId8,
    game_num: 3,
    score: 232,
  },
  {
    id: gameId46,
    squad_id: squadId1,
    player_id: playerId8,
    game_num: 4,
    score: 263,
  },
  {
    id: gameId47,
    squad_id: squadId1,
    player_id: playerId8,
    game_num: 5,
    score: 261,
  },
  {
    id: gameId48,
    squad_id: squadId1,
    player_id: playerId8,
    game_num: 6,
    score: 239,
  },
  {
    id: gameId49,
    squad_id: squadId1,
    player_id: playerId9,
    game_num: 1,
    score: 180,
  },
  {
    id: gameId50,
    squad_id: squadId1,
    player_id: playerId9,
    game_num: 2,
    score: 169,
  },
  {
    id: gameId51,
    squad_id: squadId1,
    player_id: playerId9,
    game_num: 3,
    score: 197,
  },
  {
    id: gameId52,
    squad_id: squadId1,
    player_id: playerId9,
    game_num: 4,
    score: 217,
  },
  {
    id: gameId53,
    squad_id: squadId1,
    player_id: playerId9,
    game_num: 5,
    score: 188,
  },
  {
    id: gameId54,
    squad_id: squadId1,
    player_id: playerId9,
    game_num: 6,
    score: 199,
  },
  {
    id: gameId55,
    squad_id: squadId1,
    player_id: playerId10,
    game_num: 1,  
    score: 217,
  },
  {
    id: gameId56,
    squad_id: squadId1,
    player_id: playerId10,
    game_num: 2,
    score: 218,
  },
  {
    id: gameId57,
    squad_id: squadId1,
    player_id: playerId10,
    game_num: 3,
    score: 202,
  },
  {
    id: gameId58,
    squad_id: squadId1,
    player_id: playerId10,
    game_num: 4,
    score: 203,
  },
  { 
    id: gameId59,
    squad_id: squadId1,
    player_id: playerId10,
    game_num: 5,
    score: 214,
  },
  {
    id: gameId60,
    squad_id: squadId1,
    player_id: playerId10,
    game_num: 6,
    score: 235,
  },
];

export const mockDivPfs: divPfType[] = [
  {
    ...initDivPf,
    id: divPfId1,
    div_id: divId1,
    position: 1,
    amount: 273,
  },
  {
    id: divPfId2,
    div_id: divId1,
    position: 2,
    amount: 150,
  },
  {
    ...initDivPf,
    id: divPfId3,
    div_id: divId1,
    position: 3,
    amount: 90,
  },
  {
    ...initDivPf,
    id: divPfId4,
    div_id: divId2,
    position: 1,
    amount: 273,
  },
  {
    id: divPfId5,
    div_id: divId2,
    position: 2,
    amount: 150,
  },
  {
    ...initDivPf,
    id: divPfId6,
    div_id: divId2,
    position: 3,
    amount: 90,
  },
];

export const mockPotPfs: potPfType[] = [
  {
    ...initPotPf,
    id: potPfId1,
    pot_id: potId1,
    position: 1,
    amount: 15,
  },
  {
    ...initPotPf,
    id: potPfId2,
    pot_id: potId2,
    position: 1,
    amount: 45,
  },
  {
    ...initPotPf,
    id: potPfId3,
    pot_id: potId2,
    position: 2,
    amount: 10,
  },
  {
    ...initPotPf,
    id: potPfId4,
    pot_id: potId3,
    position: 1,
    amount: 14.5,
  },
  {
    ...initPotPf,
    id: potPfId5,
    pot_id: potId4,
    position: 1,
    amount: 45,
  },
  {
    ...initPotPf,
    id: potPfId6,
    pot_id: potId4,
    position: 2,
    amount: 10,
  },
  {
    ...initPotPf,
    id: potPfId7,
    pot_id: potId5,
    position: 1,
    amount: 25,
  }
];

export const mockElimPfs: elimPfType[] = [
  {
    ...initElimPf,
    id: elimPfId1,
    elim_id: elimId1,
    position: 1,
    amount: 25,
  },
  {
    ...initElimPf,
    id: elimPfId2,
    elim_id: elimId1,
    position: 2,
    amount: 10,
  },
  {
    ...initElimPf,
    id: elimPfId3,
    elim_id: elimId2,
    position: 1,
    amount: 25,
  },
  {
    ...initElimPf,
    id: elimPfId4,
    elim_id: elimId2,
    position: 2,
    amount: 10,
  },
  {
    ...initElimPf,
    id: elimPfId5,
    elim_id: elimId3,
    position: 1,
    amount: 25,
  },
  {
    ...initElimPf,
    id: elimPfId6,
    elim_id: elimId3,
    position: 2,
    amount: 10,
  },
  {
    ...initElimPf,
    id: elimPfId7,
    elim_id: elimId4,
    position: 1,
    amount: 25,
  },
  {
    ...initElimPf,
    id: elimPfId8,
    elim_id: elimId4,
    position: 2,
    amount: 10,
  },
];
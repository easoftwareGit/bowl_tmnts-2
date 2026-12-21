export type GameNum = `Game ${number}`;
export type GameHdcp = `Game ${number} + Hdcp`;

export const tgrGameKey = (n: number): GameNum => `Game ${n}`;
export const tgrHdcpKey = (n: number): GameHdcp => `Game ${n} + Hdcp`;

export const totalPlusHdcpSqlName = 'total + Hdcp';
// API/raw SQL name
export type tmntGameResult = {
  player_id: string;
  div_id: string;
  div_name: string;
  sort_order: number;
  tmnt_name: string;
  start_date: string;

  full_name: string;
  average: number;
  hdcp: number;
  total: number;
  total_hdcp: number;

  // API/raw SQL name
  "total + Hdcp"?: number;

  // dynamic game columns
  [key: GameNum]: number;
  [key: GameHdcp]: number;
};

export type tmntResultsGridRow = {
  id: string;
  player_id: string;
  full_name: string;
  average: number;
  hdcp: number;
  total: number;
  plus_minus: string;
  total_hdcp: number;
  total_plus_total_hdcp: number;

  [key: GameNum]: number;
  [key: GameHdcp]: number;
};

export type tmntStandingsTableRow = {
  id: string;
  position: number;
  player_id: string;
  full_name: string;
  average: number;
  hdcp: number;
  total: number;
  plus_minus: string;
  total_hdcp: number;
  total_plus_total_hdcp: number;
  prize: string;

  [key: GameNum]: number;
  [key: GameHdcp]: number;
};

export type brktGamesTableRow = {
  id: string;
  player_id: string;
  last_first: string;
  lane: number;
  in: number;
  cash: string;

  [key: GameNum]: number;
};

export type playerPayouts = {
  player_id: string;  
  div_id: string;
  div_sort_order: number;
  brkt_id: string;
  brkt_sort_order: number;
  pot_id: string;
  pot_sort_order: number;
  pot_game_num: number;
  elim_id: string;
  elim_sort_order: number;
  amount: number;  
}
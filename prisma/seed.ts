import "dotenv/config"; // make sure DATABASE_URL is loaded

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcrypt";
import {
  endOfDayFromString,
  nowOnDayFromString,
  startOfDayFromString,
} from "../src/lib/dateTools";
import { addDays, addMilliseconds, endOfDay, startOfDay } from "date-fns";
import { ptGame, ptLastGame, ptSeries } from "../src/lib/validation/constants";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set in the environment");
}

const adapter = new PrismaPg({ connectionString });

const prisma = new PrismaClient({ adapter });

async function userUpsert() {
  const testPasswordHash = await hash("Test123!", 10); // same as call to doHash()

  try {
    let user = await prisma.user.upsert({
      where: {
        id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
      },
      update: {
        email: "adam@email.com",
        password_hash: testPasswordHash,
        first_name: "Adam",
        last_name: "Smith",
        phone: "+18005551212",
        role: "ADMIN",
        failed_pwd_attempts: 0,
        pwd_locked_until: null as any,
      },
      create: {
        id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        email: "adam@email.com",
        password_hash: testPasswordHash,
        first_name: "Adam",
        last_name: "Smith",
        phone: "+18005551212",
        role: "ADMIN",
        failed_pwd_attempts: 0,
        pwd_locked_until: null as any,
      },
    });
    user = await prisma.user.upsert({
      where: {
        id: "usr_516a113083983234fc316e31fb695b85",
      },
      update: {
        email: "chad@email.com",
        password_hash: testPasswordHash,
        first_name: "Chad",
        last_name: "White",
        phone: "+18005557890",
        failed_pwd_attempts: 0,
        pwd_locked_until: null as any,
      },
      create: {
        id: "usr_516a113083983234fc316e31fb695b85",
        email: "chad@email.com",
        password_hash: testPasswordHash,
        first_name: "Chad",
        last_name: "White",
        phone: "+18005557890",
        failed_pwd_attempts: 0,
        pwd_locked_until: null as any,
      },
    });
    user = await prisma.user.upsert({
      where: {
        id: "usr_5735c309d480323662da31e13c35b91e",
      },
      update: {
        email: "doug@email.com",
        password_hash: testPasswordHash,
        first_name: "Doug",
        last_name: "Jones",
        phone: "+18005552211",
        failed_pwd_attempts: 0,
        pwd_locked_until: null as any,
      },
      create: {
        id: "usr_5735c309d480323662da31e13c35b91e",
        email: "doug@email.com",
        password_hash: testPasswordHash,
        first_name: "Doug",
        last_name: "Jones",
        phone: "+18005552211",
        failed_pwd_attempts: 0,
        pwd_locked_until: null as any,
      },
    });
    user = await prisma.user.upsert({
      where: {
        id: "usr_a24894ed10c5dd835d5cbbfea7ac6dca",
      },
      update: {
        email: "eric@email.com",
        password_hash: testPasswordHash,
        first_name: "Eric",
        last_name: "Johnson",
        phone: "+18005551234",
        role: "DIRECTOR",
        failed_pwd_attempts: 0,
        pwd_locked_until: null as any,
      },
      create: {
        id: "usr_a24894ed10c5dd835d5cbbfea7ac6dca",
        email: "eric@email.com",
        password_hash: testPasswordHash,
        first_name: "Eric",
        last_name: "Johnson",
        phone: "+18005551234",
        role: "DIRECTOR",
        failed_pwd_attempts: 0,
        pwd_locked_until: null as any,
      },
    });
    user = await prisma.user.upsert({
      where: {
        id: "usr_c8fcd7146f9a4c5fb4c42f386304e7a6",
      },
      update: {
        email: "easoftware@gmail.com",
        password_hash: null as any,
        first_name: "Eric",
        last_name: "Adolphson",
        phone: null as any,
        role: "DIRECTOR",
        failed_pwd_attempts: 0,
        pwd_locked_until: null as any,
      },
      create: {
        id: "usr_c8fcd7146f9a4c5fb4c42f386304e7a6",
        email: "easoftware@gmail.com",
        password_hash: null as any,
        first_name: "Eric",
        last_name: "Adolphson",
        phone: null as any,
        role: "DIRECTOR",
        failed_pwd_attempts: 0,
        pwd_locked_until: null as any,
      },
    });
    user = await prisma.user.upsert({
      where: {
        id: "usr_07de11929565179487c7a04759ff9866",
      },
      update: {
        email: "fred@email.com",
        password_hash: testPasswordHash,
        first_name: "Fred",
        last_name: "Green",
        phone: "+18005554321",
        failed_pwd_attempts: 0,
        pwd_locked_until: null as any,
      },
      create: {
        id: "usr_07de11929565179487c7a04759ff9866",
        email: "fred@email.com",
        password_hash: testPasswordHash,
        first_name: "Fred",
        last_name: "Green",
        phone: "+18005554321",
        failed_pwd_attempts: 0,
        pwd_locked_until: null as any,
      },
    });
    console.log("Upserted users:", 6);
    return 6;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function bowlUpsert() {
  try {
    let bowl = await prisma.bowl.upsert({
      where: {
        id: "bwl_561540bd64974da9abdd97765fdb3659",
      },
      update: {
        bowl_name: "Earl Anthony's Dublin Bowl",
        city: "Dublin",
        state: "CA",
        url: "https://www.earlanthonysdublinbowl.com",
      },
      create: {
        id: "bwl_561540bd64974da9abdd97765fdb3659",
        bowl_name: "Earl Anthony's Dublin Bowl",
        city: "Dublin",
        state: "CA",
        url: "https://www.earlanthonysdublinbowl.com",
      },
    });
    bowl = await prisma.bowl.upsert({
      where: {
        id: "bwl_8b4a5c35ad1247049532ff53a12def0a",
      },
      update: {
        bowl_name: "Yosemite Lanes",
        city: "Modesto",
        state: "CA",
        url: "http://yosemitelanes.com",
      },
      create: {
        id: "bwl_8b4a5c35ad1247049532ff53a12def0a",
        bowl_name: "Yosemite Lanes",
        city: "Modesto",
        state: "CA",
        url: "http://yosemitelanes.com",
      },
    });
    bowl = await prisma.bowl.upsert({
      where: {
        id: "bwl_ff4cd62b03f24017beea81c1d6e047e7",
      },
      update: {
        bowl_name: "Coconut Bowl",
        city: "Sparks",
        state: "NV",
        url: "https://wildisland.com/bowl",
      },
      create: {
        id: "bwl_ff4cd62b03f24017beea81c1d6e047e7",
        bowl_name: "Coconut Bowl",
        city: "Sparks",
        state: "NV",
        url: "https://wildisland.com/bowl",
      },
    });
    bowl = await prisma.bowl.upsert({
      where: {
        id: "bwl_91c6f24db58349e8856fe1d919e54b9e",
      },
      update: {
        bowl_name: "Diablo Lanes",
        city: "Concord",
        state: "CA",
        url: "http://diablolanes.com",
      },
      create: {
        id: "bwl_91c6f24db58349e8856fe1d919e54b9e",
        bowl_name: "Diablo Lanes",
        city: "Concord",
        state: "CA",
        url: "http://diablolanes.com",
      },
    });
    console.log("Upserted bowls:", 4);
    return 4;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function tmntUpsert() {
  try {
    let tmnt = await prisma.tmnt.upsert({
      where: {
        id: "tmt_fd99387c33d9c78aba290286576ddce5",
      },
      update: {
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "Gold Pin",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2022-10-23") as Date,
        end_date: startOfDayFromString("2022-10-23") as Date,
        max_score_300: false,
      },
      create: {
        id: "tmt_fd99387c33d9c78aba290286576ddce5",
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "Gold Pin",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2022-10-23") as Date,
        end_date: startOfDayFromString("2022-10-23") as Date,
        max_score_300: false,
      },
    });
    tmnt = await prisma.tmnt.upsert({
      where: {
        id: "tmt_56d916ece6b50e6293300248c6792316",
      },
      update: {
        user_id: "usr_516a113083983234fc316e31fb695b85",
        tmnt_name: "Yosemite 6 Gamer",
        bowl_id: "bwl_8b4a5c35ad1247049532ff53a12def0a",
        start_date: startOfDayFromString("2022-01-02") as Date,
        end_date: startOfDayFromString("2022-01-02") as Date,
        max_score_300: false,
      },
      create: {
        id: "tmt_56d916ece6b50e6293300248c6792316",
        user_id: "usr_516a113083983234fc316e31fb695b85",
        tmnt_name: "Yosemite 6 Gamer",
        bowl_id: "bwl_8b4a5c35ad1247049532ff53a12def0a",
        start_date: startOfDayFromString("2022-01-02") as Date,
        end_date: startOfDayFromString("2022-01-02") as Date,
        max_score_300: false,
      },
    });
    tmnt = await prisma.tmnt.upsert({
      where: {
        id: "tmt_d9b1af944d4941f65b2d2d4ac160cdea",
      },
      update: {
        user_id: "usr_a24894ed10c5dd835d5cbbfea7ac6dca",
        tmnt_name: "Coconut 5 Gamer",
        bowl_id: "bwl_ff4cd62b03f24017beea81c1d6e047e7",
        start_date: startOfDayFromString("2022-08-21") as Date,
        end_date: startOfDayFromString("2022-08-21") as Date,
        max_score_300: true,
      },
      create: {
        id: "tmt_d9b1af944d4941f65b2d2d4ac160cdea",
        user_id: "usr_a24894ed10c5dd835d5cbbfea7ac6dca",
        tmnt_name: "Coconut 5 Gamer",
        bowl_id: "bwl_ff4cd62b03f24017beea81c1d6e047e7",
        start_date: startOfDayFromString("2022-08-21") as Date,
        end_date: startOfDayFromString("2022-08-21") as Date,
        max_score_300: true,
      },
    });
    tmnt = await prisma.tmnt.upsert({
      where: {
        id: "tmt_467e51d71659d2e412cbc64a0d19ecb4",
      },
      update: {
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "Gold Pin",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2023-09-16") as Date,
        end_date: startOfDayFromString("2023-09-16") as Date,
        max_score_300: false,
      },
      create: {
        id: "tmt_467e51d71659d2e412cbc64a0d19ecb4",
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "Gold Pin",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2023-09-16") as Date,
        end_date: startOfDayFromString("2023-09-16") as Date,
        max_score_300: false,
      },
    });
    tmnt = await prisma.tmnt.upsert({
      where: {
        id: "tmt_02e9022687d13c2c922d43682e6b6a80",
      },
      update: {
        user_id: "usr_a24894ed10c5dd835d5cbbfea7ac6dca",
        tmnt_name: "Coconut Singles & Doubles",
        bowl_id: "bwl_ff4cd62b03f24017beea81c1d6e047e7",
        start_date: startOfDayFromString("2023-01-02") as Date,
        end_date: startOfDayFromString("2023-01-02") as Date,
        max_score_300: true,
      },
      create: {
        id: "tmt_02e9022687d13c2c922d43682e6b6a80",
        user_id: "usr_a24894ed10c5dd835d5cbbfea7ac6dca",
        tmnt_name: "Coconut Singles & Doubles",
        bowl_id: "bwl_ff4cd62b03f24017beea81c1d6e047e7",
        start_date: startOfDayFromString("2023-01-01") as Date,
        end_date: startOfDayFromString("2023-01-01") as Date,
        max_score_300: true,
      },
    });
    tmnt = await prisma.tmnt.upsert({
      where: {
        id: "tmt_a78f073789cc0f8a9a0de8c6e273eab1",
      },
      update: {
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "Gold Pin",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2023-01-02") as Date,
        end_date: startOfDayFromString("2023-01-02") as Date,
        max_score_300: false,
      },
      create: {
        id: "tmt_a78f073789cc0f8a9a0de8c6e273eab1",
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "Gold Pin",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2023-01-02") as Date,
        end_date: startOfDayFromString("2023-01-02") as Date,
        max_score_300: false,
      },
    });
    tmnt = await prisma.tmnt.upsert({
      where: {
        id: "tmt_9a34a65584f94f548f5ce3b3becbca19",
      },
      update: {
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "Masters",
        bowl_id: "bwl_8b4a5c35ad1247049532ff53a12def0a",
        start_date: startOfDayFromString("2024-01-05") as Date,
        end_date: startOfDayFromString("2024-01-05") as Date,
        max_score_300: false,
      },
      create: {
        id: "tmt_9a34a65584f94f548f5ce3b3becbca19",
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "Masters",
        bowl_id: "bwl_8b4a5c35ad1247049532ff53a12def0a",
        start_date: startOfDayFromString("2024-01-05") as Date,
        end_date: startOfDayFromString("2024-01-05") as Date,
        max_score_300: false,
      },
    });
    tmnt = await prisma.tmnt.upsert({
      where: {
        id: "tmt_fe8ac53dad0f400abe6354210a8f4cd1",
      },
      update: {
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "New Year's Eve 6 Gamer",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2023-12-31") as Date,
        end_date: startOfDayFromString("2023-12-31") as Date,
        max_score_300: true,
      },
      create: {
        id: "tmt_fe8ac53dad0f400abe6354210a8f4cd1",
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "New Year's Eve 6 Gamer",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2023-12-31") as Date,
        end_date: startOfDayFromString("2023-12-31") as Date,
        max_score_300: true,
      },
    });
    tmnt = await prisma.tmnt.upsert({
      where: {
        id: "tmt_718fe20f53dd4e539692c6c64f991bbe",
      },
      update: {
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "2-Day event",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2023-12-20") as Date,
        end_date: startOfDayFromString("2023-12-20") as Date,
        max_score_300: true,
      },
      create: {
        id: "tmt_718fe20f53dd4e539692c6c64f991bbe",
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "2-Day event",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2023-12-20") as Date,
        end_date: startOfDayFromString("2023-12-20") as Date,
        max_score_300: true,
      },
    });
    tmnt = await prisma.tmnt.upsert({
      where: {
        id: "tmt_2d494e9bb51f4b9abba428c3f37131c9",
      },
      update: {
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "Teams",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2024-12-20") as Date,
        end_date: startOfDayFromString("2024-12-20") as Date,
        max_score_300: true,
      },
      create: {
        id: "tmt_2d494e9bb51f4b9abba428c3f37131c9",
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "Teams",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2024-12-20") as Date,
        end_date: startOfDayFromString("2024-12-20") as Date,
        max_score_300: true,
      },
    });
    // full tmnt
    tmnt = await prisma.tmnt.upsert({
      where: {
        id: "tmt_d237a388a8fc4641a2e37233f1d6bebd",
      },
      update: {
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "Full Tournament",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2024-07-01") as Date,
        end_date: startOfDayFromString("2024-07-01") as Date,
        max_score_300: true,
      },
      create: {
        id: "tmt_d237a388a8fc4641a2e37233f1d6bebd",
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "Full Tournament",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2024-07-01") as Date,
        end_date: startOfDayFromString("2024-07-01") as Date,
        max_score_300: true,
      },
    });
    // New tmnt
    tmnt = await prisma.tmnt.upsert({
      where: {
        id: "tmt_a237a388a8fc4641a2e37233f1d6bebd",
      },
      update: {
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "New Tournament",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2024-12-01") as Date,
        end_date: startOfDayFromString("2024-12-01") as Date,
        max_score_300: true,
      },
      create: {
        id: "tmt_a237a388a8fc4641a2e37233f1d6bebd",
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "New Tournament",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2024-12-01") as Date,
        end_date: startOfDayFromString("2024-12-01") as Date,
        max_score_300: true,
      },
    });
    // new years eve 2025
    tmnt = await prisma.tmnt.upsert({
      where: {
        id: "tmt_ce35f0c119aa49fd9b89aa86cb980a6a",
      },
      update: {
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "New Years Eve 2025",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2025-12-31") as Date,
        end_date: startOfDayFromString("2025-12-31") as Date,
        max_score_300: true,
      },
      create: {
        id: "tmt_ce35f0c119aa49fd9b89aa86cb980a6a",
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "New Years Eve 2025",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2025-12-31") as Date,
        end_date: startOfDayFromString("2025-12-31") as Date,
        max_score_300: true,
      },
    });
    // tmnt to delete
    tmnt = await prisma.tmnt.upsert({
      where: {
        id: "tmt_e134ac14c5234d708d26037ae812ac33",
      },
      update: {
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "Gold Pin",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2026-08-19") as Date,
        end_date: startOfDayFromString("2026-08-19") as Date,
        max_score_300: false,
      },
      create: {
        id: "tmt_e134ac14c5234d708d26037ae812ac33",
        user_id: "usr_5bcefb5d314fff1ff5da6521a2fa7bde",
        tmnt_name: "Gold Pin",
        bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
        start_date: startOfDayFromString("2026-08-19") as Date,
        end_date: startOfDayFromString("2026-08-19") as Date,
        max_score_300: false,
      },
    });
    console.log("Upserted tmnts:", 13);
    return 13;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function eventUpsert() {
  try {
    let event = await prisma.event.upsert({
      where: {
        id: "evt_cb97b73cb538418ab993fc867f860510",
      },
      update: {
        tmnt_id: "tmt_fd99387c33d9c78aba290286576ddce5",
        event_name: "Singles",
        team_size: 1,
        games: 6,
        entry_fee: 80,
        lineage: 18,
        prize_fund: 55,
        other: 2,
        expenses: 5,
        added_money: 0,
        sort_order: 1,
      },
      create: {
        id: "evt_cb97b73cb538418ab993fc867f860510",
        tmnt_id: "tmt_fd99387c33d9c78aba290286576ddce5",
        event_name: "Singles",
        team_size: 1,
        games: 6,
        entry_fee: 80,
        lineage: 18,
        prize_fund: 55,
        other: 2,
        expenses: 5,
        added_money: 0,
        sort_order: 1,
      },
    });
    event = await prisma.event.upsert({
      where: {
        id: "evt_dadfd0e9c11a4aacb87084f1609a0afd",
      },
      update: {
        tmnt_id: "tmt_56d916ece6b50e6293300248c6792316",
        event_name: "Singles",
        team_size: 1,
        games: 6,
        entry_fee: 60,
        lineage: 15,
        prize_fund: 45,
        other: 0,
        expenses: 0,
        added_money: 0,
        sort_order: 1,
      },
      create: {
        id: "evt_dadfd0e9c11a4aacb87084f1609a0afd",
        tmnt_id: "tmt_56d916ece6b50e6293300248c6792316",
        event_name: "Singles",
        team_size: 1,
        games: 6,
        entry_fee: 60,
        lineage: 15,
        prize_fund: 45,
        other: 0,
        expenses: 0,
        added_money: 0,
        sort_order: 1,
      },
    });
    event = await prisma.event.upsert({
      where: {
        id: "evt_06055deb80674bd592a357a4716d8ef2",
      },
      update: {
        tmnt_id: "tmt_d9b1af944d4941f65b2d2d4ac160cdea",
        event_name: "Singles",
        team_size: 1,
        games: 5,
        entry_fee: 70,
        lineage: 15,
        prize_fund: 50,
        other: 0,
        expenses: 5,
        added_money: 0,
        sort_order: 1,
      },
      create: {
        id: "evt_06055deb80674bd592a357a4716d8ef2",
        tmnt_id: "tmt_d9b1af944d4941f65b2d2d4ac160cdea",
        event_name: "Singles",
        team_size: 1,
        games: 5,
        entry_fee: 70,
        lineage: 15,
        prize_fund: 50,
        other: 0,
        expenses: 5,
        added_money: 0,
        sort_order: 1,
      },
    });
    event = await prisma.event.upsert({
      where: {
        id: "evt_9a58f0a486cb4e6c92ca3348702b1a62",
      },
      update: {
        tmnt_id: "tmt_fe8ac53dad0f400abe6354210a8f4cd1",
        event_name: "Singles",
        team_size: 1,
        games: 6,
        entry_fee: 80,
        lineage: 18,
        prize_fund: 55,
        other: 2,
        expenses: 5,
        added_money: 0,
        sort_order: 1,
      },
      create: {
        id: "evt_9a58f0a486cb4e6c92ca3348702b1a62",
        tmnt_id: "tmt_fe8ac53dad0f400abe6354210a8f4cd1",
        event_name: "Singles",
        team_size: 1,
        games: 6,
        entry_fee: 80,
        lineage: 18,
        prize_fund: 55,
        other: 2,
        expenses: 5,
        added_money: 0,
        sort_order: 1,
      },
    });
    event = await prisma.event.upsert({
      where: {
        id: "evt_cb55703a8a084acb86306e2944320e8d",
      },
      update: {
        tmnt_id: "tmt_2d494e9bb51f4b9abba428c3f37131c9",
        event_name: "Doubles",
        team_size: 2,
        games: 6,
        entry_fee: 160,
        lineage: 36,
        prize_fund: 110,
        other: 4,
        expenses: 10,
        added_money: 0,
        sort_order: 1,
      },
      create: {
        id: "evt_cb55703a8a084acb86306e2944320e8d",
        tmnt_id: "tmt_2d494e9bb51f4b9abba428c3f37131c9",
        event_name: "Doubles",
        team_size: 2,
        games: 6,
        entry_fee: 160,
        lineage: 36,
        prize_fund: 110,
        other: 4,
        expenses: 10,
        added_money: 0,
        sort_order: 1,
      },
    });
    event = await prisma.event.upsert({
      where: {
        id: "evt_adfcff4846474a25ad2936aca121bd37",
      },
      update: {
        tmnt_id: "tmt_2d494e9bb51f4b9abba428c3f37131c9",
        event_name: "Trios",
        team_size: 3,
        games: 3,
        entry_fee: 160,
        lineage: 36,
        prize_fund: 110,
        other: 4,
        expenses: 10,
        added_money: 0,
        sort_order: 2,
      },
      create: {
        id: "evt_adfcff4846474a25ad2936aca121bd37",
        tmnt_id: "tmt_2d494e9bb51f4b9abba428c3f37131c9",
        event_name: "Trios",
        team_size: 3,
        games: 3,
        entry_fee: 160,
        lineage: 36,
        prize_fund: 110,
        other: 4,
        expenses: 10,
        added_money: 0,
        sort_order: 2,
      },
    });
    event = await prisma.event.upsert({
      where: {
        id: "evt_c0b2bb31d647414a9bea003bd835f3a0",
      },
      update: {
        tmnt_id: "tmt_9a34a65584f94f548f5ce3b3becbca19",
        event_name: "Singles",
        team_size: 1,
        games: 6,
        entry_fee: 80,
        lineage: 18,
        prize_fund: 55,
        other: 2,
        expenses: 5,
        added_money: 0,
        sort_order: 1,
      },
      create: {
        id: "evt_c0b2bb31d647414a9bea003bd835f3a0",
        tmnt_id: "tmt_9a34a65584f94f548f5ce3b3becbca19",
        event_name: "Singles",
        team_size: 1,
        games: 6,
        entry_fee: 80,
        lineage: 18,
        prize_fund: 55,
        other: 2,
        expenses: 5,
        added_money: 0,
        sort_order: 1,
      },
    });
    // full tmnt event
    event = await prisma.event.upsert({
      where: {
        id: "evt_4ff710c8493f4a218d2e2b045442974a",
      },
      update: {
        tmnt_id: "tmt_d237a388a8fc4641a2e37233f1d6bebd",
        event_name: "Singles",
        team_size: 1,
        games: 6,
        entry_fee: 90,
        lineage: 21,
        prize_fund: 62,
        other: 2,
        expenses: 5,
        added_money: 0,
        sort_order: 1,
      },
      create: {
        id: "evt_4ff710c8493f4a218d2e2b045442974a",
        tmnt_id: "tmt_d237a388a8fc4641a2e37233f1d6bebd",
        event_name: "Singles",
        team_size: 1,
        games: 6,
        entry_fee: 90,
        lineage: 21,
        prize_fund: 62,
        other: 2,
        expenses: 5,
        added_money: 0,
        sort_order: 1,
      },
    });
    // new tmnt event
    event = await prisma.event.upsert({
      where: {
        id: "evt_aff710c8493f4a218d2e2b045442974a",
      },
      update: {
        tmnt_id: "tmt_a237a388a8fc4641a2e37233f1d6bebd",
        event_name: "Singles",
        team_size: 1,
        games: 6,
        entry_fee: 85,
        lineage: 21,
        prize_fund: 57,
        other: 2,
        expenses: 5,
        added_money: 0,
        sort_order: 1,
      },
      create: {
        id: "evt_aff710c8493f4a218d2e2b045442974a",
        tmnt_id: "tmt_a237a388a8fc4641a2e37233f1d6bebd",
        event_name: "Singles",
        team_size: 1,
        games: 6,
        entry_fee: 85,
        lineage: 21,
        prize_fund: 57,
        other: 2,
        expenses: 5,
        added_money: 0,
        sort_order: 1,
      },
    });
    // event to delete
    event = await prisma.event.upsert({
      where: {
        id: "evt_bd63777a6aee43be8372e4d008c1d6d0",
      },
      update: {
        tmnt_id: "tmt_467e51d71659d2e412cbc64a0d19ecb4",
        event_name: "Singles",
        team_size: 1,
        games: 6,
        entry_fee: 80,
        lineage: 18,
        prize_fund: 55,
        other: 2,
        expenses: 5,
        added_money: 0,
        sort_order: 1,
      },
      create: {
        id: "evt_bd63777a6aee43be8372e4d008c1d6d0",
        tmnt_id: "tmt_467e51d71659d2e412cbc64a0d19ecb4",
        event_name: "Singles",
        team_size: 1,
        games: 6,
        entry_fee: 80,
        lineage: 18,
        prize_fund: 55,
        other: 2,
        expenses: 5,
        added_money: 0,
        sort_order: 1,
      },
    });

    console.log("Upserted events:", 10);
    return 10;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function divUpsert() {
  try {
    // gold pin
    let div = await prisma.div.upsert({
      where: {
        id: "div_f30aea2c534f4cfe87f4315531cef8ef",
      },
      update: {
        tmnt_id: "tmt_fd99387c33d9c78aba290286576ddce5",
        div_name: "Scratch",
        hdcp_per: 0,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 1,
      },
      create: {
        id: "div_f30aea2c534f4cfe87f4315531cef8ef",
        tmnt_id: "tmt_fd99387c33d9c78aba290286576ddce5",
        div_name: "Scratch",
        hdcp_per: 0,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 1,
      },
    });
    div = await prisma.div.upsert({
      where: {
        id: "div_1f42042f9ef24029a0a2d48cc276a087",
      },
      update: {
        tmnt_id: "tmt_56d916ece6b50e6293300248c6792316",
        div_name: "Scratch",
        hdcp_per: 0,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 1,
      },
      create: {
        id: "div_1f42042f9ef24029a0a2d48cc276a087",
        tmnt_id: "tmt_56d916ece6b50e6293300248c6792316",
        div_name: "Scratch",
        hdcp_per: 0,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 1,
      },
    });
    div = await prisma.div.upsert({
      where: {
        id: "div_29b9225d8dd44a4eae276f8bde855729",
      },
      update: {
        tmnt_id: "tmt_56d916ece6b50e6293300248c6792316",
        div_name: "50+ Scratch",
        hdcp_per: 0,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 2,
      },
      create: {
        id: "div_29b9225d8dd44a4eae276f8bde855729",
        tmnt_id: "tmt_56d916ece6b50e6293300248c6792316",
        div_name: "50+ Scratch",
        hdcp_per: 0,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 2,
      },
    });
    div = await prisma.div.upsert({
      where: {
        id: "div_621bfee84e774d5a9dc2e9b6bdc5d31c",
      },
      update: {
        tmnt_id: "tmt_2d494e9bb51f4b9abba428c3f37131c9",
        div_name: "Scratch",
        hdcp_per: 0,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 1,
      },
      create: {
        id: "div_621bfee84e774d5a9dc2e9b6bdc5d31c",
        tmnt_id: "tmt_2d494e9bb51f4b9abba428c3f37131c9",
        div_name: "Scratch",
        hdcp_per: 0,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 1,
      },
    });
    div = await prisma.div.upsert({
      where: {
        id: "div_18997d3fd7ef4eb7ad2b53a9e93f9ce5",
      },
      update: {
        tmnt_id: "tmt_d9b1af944d4941f65b2d2d4ac160cdea",
        div_name: "Scratch",
        hdcp_per: 0,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 1,
      },
      create: {
        id: "div_18997d3fd7ef4eb7ad2b53a9e93f9ce5",
        tmnt_id: "tmt_d9b1af944d4941f65b2d2d4ac160cdea",
        div_name: "Scratch",
        hdcp_per: 0,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 1,
      },
    });
    div = await prisma.div.upsert({
      where: {
        id: "div_367309aa1444446ea9ab23d2e4aae98f",
      },
      update: {
        tmnt_id: "tmt_d9b1af944d4941f65b2d2d4ac160cdea",
        div_name: "Hdcp",
        hdcp_per: 0.9,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 2,
      },
      create: {
        id: "div_367309aa1444446ea9ab23d2e4aae98f",
        tmnt_id: "tmt_d9b1af944d4941f65b2d2d4ac160cdea",
        div_name: "Hdcp",
        hdcp_per: 0.9,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 2,
      },
    });
    // new years
    div = await prisma.div.upsert({
      where: {
        id: "div_578834e04e5e4885bbae79229d8b96e8",
      },
      update: {
        tmnt_id: "tmt_fe8ac53dad0f400abe6354210a8f4cd1",
        div_name: "Scratch",
        hdcp_per: 0,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 1,
      },
      create: {
        id: "div_578834e04e5e4885bbae79229d8b96e8",
        tmnt_id: "tmt_fe8ac53dad0f400abe6354210a8f4cd1",
        div_name: "Scratch",
        hdcp_per: 0,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 1,
      },
    });
    div = await prisma.div.upsert({
      where: {
        id: "div_fe72ab97edf8407186c8e6df7f7fb741",
      },
      update: {
        tmnt_id: "tmt_fe8ac53dad0f400abe6354210a8f4cd1",
        div_name: "Hdcp",
        hdcp_per: 0.9,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 2,
      },
      create: {
        id: "div_fe72ab97edf8407186c8e6df7f7fb741",
        tmnt_id: "tmt_fe8ac53dad0f400abe6354210a8f4cd1",
        div_name: "Hdcp",
        hdcp_per: 0.9,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 2,
      },
    });
    div = await prisma.div.upsert({
      where: {
        id: "div_24b1cd5dee0542038a1244fc2978e862",
      },
      update: {
        tmnt_id: "tmt_fe8ac53dad0f400abe6354210a8f4cd1",
        div_name: "Hdcp 50+",
        hdcp_per: 0.9,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 3,
      },
      create: {
        id: "div_24b1cd5dee0542038a1244fc2978e862",
        tmnt_id: "tmt_fe8ac53dad0f400abe6354210a8f4cd1",
        div_name: "Hdcp 50+",
        hdcp_per: 0.9,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 3,
      },
    });
    // full tmnt div
    div = await prisma.div.upsert({
      where: {
        id: "div_99a3cae28786485bb7a036935f0f6a0a",
      },
      update: {
        tmnt_id: "tmt_d237a388a8fc4641a2e37233f1d6bebd",
        div_name: "Scratch",
        hdcp_per: 0,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 1,
      },
      create: {
        id: "div_99a3cae28786485bb7a036935f0f6a0a",
        tmnt_id: "tmt_d237a388a8fc4641a2e37233f1d6bebd",
        div_name: "Scratch",
        hdcp_per: 0,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 1,
      },
    });
    div = await prisma.div.upsert({
      where: {
        id: "div_99a3cae28786485bb7a036935f0f6a0b",
      },
      update: {
        tmnt_id: "tmt_d237a388a8fc4641a2e37233f1d6bebd",
        div_name: "Handicap",
        hdcp_per: 0.9,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 2,
      },
      create: {
        id: "div_99a3cae28786485bb7a036935f0f6a0b",
        tmnt_id: "tmt_d237a388a8fc4641a2e37233f1d6bebd",
        div_name: "Handicap",
        hdcp_per: 0.9,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 2,
      },
    });
    // new tmnt div
    div = await prisma.div.upsert({
      where: {
        id: "div_a9a3cae28786485bb7a036935f0f6a0a",
      },
      update: {
        tmnt_id: "tmt_a237a388a8fc4641a2e37233f1d6bebd",
        div_name: "Scratch",
        hdcp_per: 0,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 1,
      },
      create: {
        id: "div_a9a3cae28786485bb7a036935f0f6a0a",
        tmnt_id: "tmt_a237a388a8fc4641a2e37233f1d6bebd",
        div_name: "Scratch",
        hdcp_per: 0,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 1,
      },
    });
    // div to delete
    div = await prisma.div.upsert({
      where: {
        id: "div_66d39a83d7a84a8c85d28d8d1b2c7a90",
      },
      update: {
        tmnt_id: "tmt_9a34a65584f94f548f5ce3b3becbca19",
        div_name: "Women's",
        hdcp_per: 0.9,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 4,
      },
      create: {
        id: "div_66d39a83d7a84a8c85d28d8d1b2c7a90",
        tmnt_id: "tmt_9a34a65584f94f548f5ce3b3becbca19",
        div_name: "Women's",
        hdcp_per: 0.9,
        hdcp_from: 230,
        int_hdcp: true,
        hdcp_for: "Game",
        sort_order: 4,
      },
    });
    console.log("Upserted divs:", 12);
    return 12;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function squadUpsert() {
  try {
    let squad = await prisma.squad.upsert({
      where: {
        id: "sqd_7116ce5f80164830830a7157eb093396",
      },
      update: {
        event_id: "evt_cb97b73cb538418ab993fc867f860510",
        squad_name: "Squad 1",
        squad_date: startOfDayFromString("2022-10-23") as Date,
        squad_time: null,
        games: 6,
        lane_count: 12,
        starting_lane: 29,
        sort_order: 1,
      },
      create: {
        id: "sqd_7116ce5f80164830830a7157eb093396",
        event_id: "evt_cb97b73cb538418ab993fc867f860510",
        squad_name: "Squad 1",
        squad_date: startOfDayFromString("2022-10-23") as Date,
        squad_time: null,
        games: 6,
        lane_count: 12,
        starting_lane: 29,
        sort_order: 1,
      },
    });
    squad = await prisma.squad.upsert({
      where: {
        id: "sqd_42be0f9d527e4081972ce8877190489d",
      },
      update: {
        event_id: "evt_06055deb80674bd592a357a4716d8ef2",
        squad_name: "A Squad",
        squad_date: startOfDayFromString("2022-08-21") as Date,
        squad_time: "10:00 AM",
        games: 6,
        lane_count: 10,
        starting_lane: 1,
        sort_order: 1,
      },
      create: {
        id: "sqd_42be0f9d527e4081972ce8877190489d",
        event_id: "evt_06055deb80674bd592a357a4716d8ef2",
        squad_name: "A Squad",
        squad_date: startOfDayFromString("2022-08-21") as Date,
        squad_time: "10:00 AM",
        games: 6,
        lane_count: 10,
        starting_lane: 1,
        sort_order: 1,
      },
    });
    squad = await prisma.squad.upsert({
      where: {
        id: "sqd_796c768572574019a6fa79b3b1c8fa57",
      },
      update: {
        event_id: "evt_06055deb80674bd592a357a4716d8ef2",
        squad_name: "B Squad",
        squad_date: startOfDayFromString("2022-08-21") as Date,
        squad_time: "02:00 PM",
        games: 6,
        lane_count: 10,
        starting_lane: 1,
        sort_order: 2,
      },
      create: {
        id: "sqd_796c768572574019a6fa79b3b1c8fa57",
        event_id: "evt_06055deb80674bd592a357a4716d8ef2",
        squad_name: "B Squad",
        squad_date: startOfDayFromString("2022-08-21") as Date,
        squad_time: "02:00 PM",
        games: 6,
        lane_count: 10,
        starting_lane: 1,
        sort_order: 2,
      },
    });
    squad = await prisma.squad.upsert({
      where: {
        id: "sqd_1234ec18b3d44c0189c83f6ac5fd4ad6",
      },
      update: {
        event_id: "evt_06055deb80674bd592a357a4716d8ef2",
        squad_name: "C Squad",
        squad_date: startOfDayFromString("2022-08-21") as Date,
        squad_time: "04:30 PM",
        games: 3,
        lane_count: 24,
        starting_lane: 1,
        sort_order: 3,
      },
      create: {
        id: "sqd_1234ec18b3d44c0189c83f6ac5fd4ad6",
        event_id: "evt_06055deb80674bd592a357a4716d8ef2",
        squad_name: "C Squad",
        squad_date: startOfDayFromString("2022-08-21") as Date,
        squad_time: "04:30 PM",
        games: 3,
        lane_count: 24,
        starting_lane: 1,
        sort_order: 3,
      },
    });
    squad = await prisma.squad.upsert({
      where: {
        id: "sqd_3397da1adc014cf58c44e07c19914f71",
      },
      update: {
        event_id: "evt_9a58f0a486cb4e6c92ca3348702b1a62",
        squad_name: "Squad 1",
        squad_date: startOfDayFromString("2023-03-01") as Date,
        squad_time: "08:00 AM",
        games: 6,
        lane_count: 6,
        starting_lane: 1,
        sort_order: 1,
      },
      create: {
        id: "sqd_3397da1adc014cf58c44e07c19914f71",
        event_id: "evt_9a58f0a486cb4e6c92ca3348702b1a62",
        squad_name: "Squad 1",
        squad_date: startOfDayFromString("2023-03-01") as Date,
        squad_time: "08:00 AM",
        games: 6,
        lane_count: 6,
        starting_lane: 1,
        sort_order: 1,
      },
    });
    squad = await prisma.squad.upsert({
      where: {
        id: "sqd_bb2de887bf274242af5d867476b029b8",
      },
      update: {
        event_id: "evt_c0b2bb31d647414a9bea003bd835f3a0",
        squad_name: "Squad 1",
        squad_date: startOfDayFromString("2023-09-18") as Date,
        squad_time: "01:00 PM",
        games: 6,
        lane_count: 24,
        starting_lane: 1,
        sort_order: 1,
      },
      create: {
        id: "sqd_bb2de887bf274242af5d867476b029b8",
        event_id: "evt_c0b2bb31d647414a9bea003bd835f3a0",
        squad_name: "Squad 1",
        squad_date: startOfDayFromString("2023-09-18") as Date,
        squad_time: "01:00 PM",
        games: 6,
        lane_count: 24,
        starting_lane: 1,
        sort_order: 1,
      },
    });
    squad = await prisma.squad.upsert({
      where: {
        id: "sqd_853edbcc963745b091829e3eadfcf064",
      },
      update: {
        event_id: "evt_cb55703a8a084acb86306e2944320e8d",
        squad_name: "Doubles Squad",
        squad_date: startOfDayFromString("2024-12-20") as Date,
        squad_time: "10:00 AM",
        games: 3,
        lane_count: 24,
        starting_lane: 1,
        sort_order: 1,
      },
      create: {
        id: "sqd_853edbcc963745b091829e3eadfcf064",
        event_id: "evt_cb55703a8a084acb86306e2944320e8d",
        squad_name: "Doubles Squad",
        squad_date: startOfDayFromString("2024-12-20") as Date,
        squad_time: "10:00 AM",
        games: 3,
        lane_count: 24,
        starting_lane: 1,
        sort_order: 1,
      },
    });
    squad = await prisma.squad.upsert({
      where: {
        id: "sqd_a8daec18b3d44c0189c83f6ac5fd4ad6",
      },
      update: {
        event_id: "evt_adfcff4846474a25ad2936aca121bd37",
        squad_name: "Trios Squad",
        squad_date: startOfDayFromString("2024-12-20") as Date,
        squad_time: "12:30 PM",
        games: 3,
        lane_count: 24,
        starting_lane: 1,
        sort_order: 2,
      },
      create: {
        id: "sqd_a8daec18b3d44c0189c83f6ac5fd4ad6",
        event_id: "evt_adfcff4846474a25ad2936aca121bd37",
        squad_name: "Trios Squad",
        squad_date: startOfDayFromString("2024-12-20") as Date,
        squad_time: "12:30 PM",
        games: 3,
        lane_count: 24,
        starting_lane: 1,
        sort_order: 2,
      },
    });
    // new years
    squad = await prisma.squad.upsert({
      where: {
        id: "sqd_1a6c885ee19a49489960389193e8f819",
      },
      update: {
        event_id: "evt_dadfd0e9c11a4aacb87084f1609a0afd",
        squad_name: "Squad 1",
        squad_date: startOfDayFromString("2023-12-31") as Date,
        squad_time: null,
        games: 6,
        lane_count: 24,
        starting_lane: 9,
        sort_order: 1,
      },
      create: {
        id: "sqd_1a6c885ee19a49489960389193e8f819",
        event_id: "evt_dadfd0e9c11a4aacb87084f1609a0afd",
        squad_name: "Squad 1",
        squad_date: startOfDayFromString("2023-12-31") as Date,
        squad_time: null,
        games: 6,
        lane_count: 24,
        starting_lane: 9,
        sort_order: 1,
      },
    });
    // whole tmnt squad
    squad = await prisma.squad.upsert({
      where: {
        id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
      },
      update: {
        event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
        squad_name: "Squad 1",
        squad_date: startOfDayFromString("2024-07-01") as Date,
        squad_time: null,
        games: 6,
        lane_count: 20,
        starting_lane: 21,
        sort_order: 1,
      },
      create: {
        id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
        squad_name: "Squad 1",
        squad_date: startOfDayFromString("2024-07-01") as Date,
        squad_time: null,
        games: 6,
        lane_count: 20,
        starting_lane: 21,
        sort_order: 1,
      },
    });
    // new tmnt squad
    squad = await prisma.squad.upsert({
      where: {
        id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
      },
      update: {
        event_id: "evt_aff710c8493f4a218d2e2b045442974a",
        squad_name: "Squad 1",
        squad_date: startOfDayFromString("2024-12-01") as Date,
        squad_time: null,
        games: 6,
        lane_count: 12,
        starting_lane: 29,
        sort_order: 1,
      },
      create: {
        id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
        event_id: "evt_aff710c8493f4a218d2e2b045442974a",
        squad_name: "Squad 1",
        squad_date: startOfDayFromString("2024-12-01") as Date,
        squad_time: null,
        games: 6,
        lane_count: 12,
        starting_lane: 29,
        sort_order: 1,
      },
    });
    // squad to delete
    squad = await prisma.squad.upsert({
      where: {
        id: "sqd_3397da1adc014cf58c44e07c19914f72",
      },
      update: {
        event_id: "evt_c0b2bb31d647414a9bea003bd835f3a0",
        squad_name: "Squad X",
        squad_date: startOfDayFromString("2023-09-16") as Date,
        squad_time: "02:00 PM",
        games: 6,
        lane_count: 24,
        starting_lane: 1,
        sort_order: 3,
      },
      create: {
        id: "sqd_3397da1adc014cf58c44e07c19914f72",
        event_id: "evt_c0b2bb31d647414a9bea003bd835f3a0",
        squad_name: "Squad X",
        squad_date: startOfDayFromString("2023-09-16") as Date,
        squad_time: "02:00 PM",
        games: 6,
        lane_count: 24,
        starting_lane: 1,
        sort_order: 3,
      },
    });
    console.log("Upserted squads:", 12);
    return 12;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function laneUpsert() {
  async function laneUpsert_GoldPin() {
    try {
      let lane = await prisma.lane.upsert({
        where: {
          id: "lan_7b5b9d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 29,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
        create: {
          id: "lan_7b5b9d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 29,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_8590d9693f8e45558b789a6595b1675b",
        },
        update: {
          lane_number: 30,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
        create: {
          id: "lan_8590d9693f8e45558b789a6595b1675b",
          lane_number: 30,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 31,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
        create: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 31,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6123",
        },
        update: {
          lane_number: 32,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
        create: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6123",
          lane_number: 32,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6234",
        },
        update: {
          lane_number: 33,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
        create: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6234",
          lane_number: 33,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6345",
        },
        update: {
          lane_number: 34,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
        create: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6345",
          lane_number: 34,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6456",
        },
        update: {
          lane_number: 35,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
        create: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6456",
          lane_number: 35,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6567",
        },
        update: {
          lane_number: 36,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
        create: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6567",
          lane_number: 36,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6678",
        },
        update: {
          lane_number: 37,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
        create: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6678",
          lane_number: 37,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6789",
        },
        update: {
          lane_number: 38,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
        create: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6789",
          lane_number: 38,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6890",
        },
        update: {
          lane_number: 39,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
        create: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6890",
          lane_number: 39,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6abc",
        },
        update: {
          lane_number: 40,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
        create: {
          id: "lan_8b78890d8b8e4c5b9f6b7d9e7f9b6abc",
          lane_number: 40,
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          in_use: true,
        },
      });
      return 12;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function laneUpsert_YosemiteLanes() {
    try {
      let lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a126a2",
        },
        update: {
          lane_number: 9,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a126a2",
          lane_number: 9,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11234",
        },
        update: {
          lane_number: 10,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11234",
          lane_number: 10,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11235",
        },
        update: {
          lane_number: 11,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11235",
          lane_number: 11,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11236",
        },
        update: {
          lane_number: 12,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11236",
          lane_number: 12,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11237",
        },
        update: {
          lane_number: 13,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11237",
          lane_number: 13,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11238",
        },
        update: {
          lane_number: 14,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11238",
          lane_number: 14,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11239",
        },
        update: {
          lane_number: 15,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11239",
          lane_number: 15,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11240",
        },
        update: {
          lane_number: 16,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11240",
          lane_number: 16,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11241",
        },
        update: {
          lane_number: 17,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11241",
          lane_number: 17,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11242",
        },
        update: {
          lane_number: 18,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11242",
          lane_number: 18,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11243",
        },
        update: {
          lane_number: 19,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11243",
          lane_number: 19,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11244",
        },
        update: {
          lane_number: 20,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11244",
          lane_number: 20,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11245",
        },
        update: {
          lane_number: 21,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11245",
          lane_number: 21,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11246",
        },
        update: {
          lane_number: 22,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11246",
          lane_number: 22,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11247",
        },
        update: {
          lane_number: 23,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11247",
          lane_number: 23,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11248",
        },
        update: {
          lane_number: 24,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11248",
          lane_number: 24,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11249",
        },
        update: {
          lane_number: 25,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11249",
          lane_number: 25,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11250",
        },
        update: {
          lane_number: 26,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11250",
          lane_number: 26,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11251",
        },
        update: {
          lane_number: 27,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11251",
          lane_number: 27,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11252",
        },
        update: {
          lane_number: 28,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11252",
          lane_number: 28,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11253",
        },
        update: {
          lane_number: 29,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11253",
          lane_number: 29,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11254",
        },
        update: {
          lane_number: 30,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11254",
          lane_number: 30,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11255",
        },
        update: {
          lane_number: 31,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11255",
          lane_number: 31,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11256",
        },
        update: {
          lane_number: 32,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
        create: {
          id: "lan_4e24c5cc04f6463d89f24e6e19a11256",
          lane_number: 32,
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          in_use: true,
        },
      });

      return 24;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function laneUpsert_AandB() {
    try {
      let lane = await prisma.lane.upsert({
        where: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12601",
        },
        update: {
          lane_number: 1,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
        create: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12601",
          lane_number: 1,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12602",
        },
        update: {
          lane_number: 2,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
        create: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12602",
          lane_number: 2,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12603",
        },
        update: {
          lane_number: 3,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
        create: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12603",
          lane_number: 3,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12604",
        },
        update: {
          lane_number: 4,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
        create: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12604",
          lane_number: 4,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12605",
        },
        update: {
          lane_number: 5,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
        create: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12605",
          lane_number: 5,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12606",
        },
        update: {
          lane_number: 6,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
        create: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12606",
          lane_number: 6,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12607",
        },
        update: {
          lane_number: 7,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
        create: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12607",
          lane_number: 7,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12608",
        },
        update: {
          lane_number: 8,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
        create: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12608",
          lane_number: 8,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12609",
        },
        update: {
          lane_number: 9,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
        create: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12609",
          lane_number: 9,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12610",
        },
        update: {
          lane_number: 10,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
        create: {
          id: "lan_ae24c5cc04f6463d89f24e6e19a12610",
          lane_number: 10,
          squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12601",
        },
        update: {
          lane_number: 1,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
        create: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12601",
          lane_number: 1,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12602",
        },
        update: {
          lane_number: 2,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
        create: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12602",
          lane_number: 2,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12603",
        },
        update: {
          lane_number: 3,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
        create: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12603",
          lane_number: 3,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12604",
        },
        update: {
          lane_number: 4,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
        create: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12604",
          lane_number: 4,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12605",
        },
        update: {
          lane_number: 5,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
        create: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12605",
          lane_number: 5,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12606",
        },
        update: {
          lane_number: 6,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
        create: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12606",
          lane_number: 6,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12607",
        },
        update: {
          lane_number: 7,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
        create: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12607",
          lane_number: 7,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12608",
        },
        update: {
          lane_number: 8,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
        create: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12608",
          lane_number: 8,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12609",
        },
        update: {
          lane_number: 9,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
        create: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12609",
          lane_number: 9,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12610",
        },
        update: {
          lane_number: 10,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
        create: {
          id: "lan_be24c5cc04f6463d89f24e6e19a12610",
          lane_number: 10,
          squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
          in_use: true,
        },
      });

      return 20;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function laneUpsert_NewYears() {
    try {
      let lane = await prisma.lane.upsert({
        where: {
          id: "lan_01ad95cd82aa45fa8bad1bcfdd804e90",
        },
        update: {
          lane_number: 29,
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          in_use: true,
        },
        create: {
          id: "lan_01ad95cd82aa45fa8bad1bcfdd804e90",
          lane_number: 29,
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_02ad95cd82aa45fa8bad1bcfdd804e90",
        },
        update: {
          lane_number: 30,
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          in_use: true,
        },
        create: {
          id: "lan_02ad95cd82aa45fa8bad1bcfdd804e90",
          lane_number: 30,
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_03ad95cd82aa45fa8bad1bcfdd804e90",
        },
        update: {
          lane_number: 31,
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          in_use: true,
        },
        create: {
          id: "lan_03ad95cd82aa45fa8bad1bcfdd804e90",
          lane_number: 31,
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_04ad95cd82aa45fa8bad1bcfdd804e90",
        },
        update: {
          lane_number: 32,
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          in_use: true,
        },
        create: {
          id: "lan_04ad95cd82aa45fa8bad1bcfdd804e90",
          lane_number: 32,
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_05ad95cd82aa45fa8bad1bcfdd804e90",
        },
        update: {
          lane_number: 33,
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          in_use: true,
        },
        create: {
          id: "lan_05ad95cd82aa45fa8bad1bcfdd804e90",
          lane_number: 33,
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_06ad95cd82aa45fa8bad1bcfdd804e90",
        },
        update: {
          lane_number: 34,
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          in_use: true,
        },
        create: {
          id: "lan_06ad95cd82aa45fa8bad1bcfdd804e90",
          lane_number: 34,
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          in_use: true,
        },
      });
      return 6;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function laneUpsert_FullTmnt() {
    try {
      let lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab219d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 21,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab219d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 21,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab229d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 22,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab229d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 22,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab239d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 23,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab239d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 23,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab249d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 24,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab249d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 24,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab259d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 25,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab259d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 25,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab269d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 26,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab269d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 26,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab279d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 27,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab279d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 27,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab289d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 28,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab289d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 28,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });

      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab299d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 29,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab299d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 29,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab309d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 30,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab309d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 30,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab319d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 31,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab319d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 31,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab329d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 32,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab329d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 32,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab339d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 33,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab339d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 33,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab349d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 34,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab349d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 34,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab359d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 35,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab359d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 35,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab369d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 36,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab369d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 36,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab379d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 37,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab379d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 37,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab389d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 38,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab389d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 38,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab399d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 39,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab399d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 39,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_ab409d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 40,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_ab409d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 40,
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      return 20;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function laneUpsert_NewTmnt() {
    try {
      let lane = await prisma.lane.upsert({
        where: {
          id: "lan_aa019d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 29,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_aa019d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 29,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_aa029d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 30,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_aa029d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 30,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_aa039d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 31,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_aa039d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 31,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_aa049d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 32,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_aa049d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 32,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_aa059d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 33,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_aa059d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 33,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_aa069d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 34,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_aa069d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 34,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_aa079d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 35,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_aa079d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 35,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_aa089d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 36,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_aa089d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 36,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_aa099d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 37,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_aa099d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 37,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_aa109d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 38,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_aa109d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 38,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_aa119d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 39,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_aa119d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 39,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      lane = await prisma.lane.upsert({
        where: {
          id: "lan_aa129d9e6b6e4c5b9f6b7d9e7f9b6c5d",
        },
        update: {
          lane_number: 40,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
        create: {
          id: "lan_aa129d9e6b6e4c5b9f6b7d9e7f9b6c5d",
          lane_number: 40,
          squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
          in_use: true,
        },
      });
      return 12;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function laneUpsert_ToDelete() {
    try {
      let lane = await prisma.lane.upsert({
        where: {
          id: "lan_255dd3b8755f4dea956445e7a3511d91",
        },
        update: {
          lane_number: 99,
          squad_id: "sqd_bb2de887bf274242af5d867476b029b8",
          in_use: true,
        },
        create: {
          id: "lan_255dd3b8755f4dea956445e7a3511d91",
          lane_number: 99,
          squad_id: "sqd_bb2de887bf274242af5d867476b029b8",
          in_use: true,
        },
      });
      return 1;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  try {
    const gpCount = await laneUpsert_GoldPin();
    const yCount = await laneUpsert_YosemiteLanes();
    const abCount = await laneUpsert_AandB();
    const nyCount = await laneUpsert_NewYears();
    const ftCount = await laneUpsert_FullTmnt();
    const ntCount = await laneUpsert_NewTmnt();
    const delCount = await laneUpsert_ToDelete();
    console.log(
      "Upserted lanes: ",
      gpCount + yCount + abCount + nyCount + ftCount + +ntCount + delCount,
    );
    // 12 + 24 + 20 + 6 + 12 + 20 + 1 = 95
    return gpCount + yCount + abCount + nyCount + ftCount + +ntCount + delCount;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function stageUpsert() {
  try {
    let stage = await prisma.stage.upsert({
      where: {
        id: "stg_c5f562c4c4304d919ac43fead73123e2",
      },
      update: {
        squad_id: "sqd_7116ce5f80164830830a7157eb093396",
        stage: "DEFINE",
        stage_set_at: new Date("2022-10-23"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
      create: {
        id: "stg_c5f562c4c4304d919ac43fead73123e2",
        squad_id: "sqd_7116ce5f80164830830a7157eb093396",
        stage: "DEFINE",
        stage_set_at: new Date("2022-10-23"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
    });
    stage = await prisma.stage.upsert({
      where: {
        id: "stg_871153863c474511867e819c2340896e",
      },
      update: {
        squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
        stage: "DEFINE",
        stage_set_at: new Date("2022-08-21"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
      create: {
        id: "stg_871153863c474511867e819c2340896e",
        squad_id: "sqd_42be0f9d527e4081972ce8877190489d",
        stage: "DEFINE",
        stage_set_at: new Date("2022-08-21"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
    });
    stage = await prisma.stage.upsert({
      where: {
        id: "stg_14f46508a34c400997466f28945537e3",
      },
      update: {
        squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
        stage: "DEFINE",
        stage_set_at: new Date("2022-08-21"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
      create: {
        id: "stg_14f46508a34c400997466f28945537e3",
        squad_id: "sqd_796c768572574019a6fa79b3b1c8fa57",
        stage: "DEFINE",
        stage_set_at: new Date("2022-08-21"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
    });
    stage = await prisma.stage.upsert({
      where: {
        id: "stg_97deedf4c4d34f63a0b6a450d4a8d737",
      },
      update: {
        squad_id: "sqd_1234ec18b3d44c0189c83f6ac5fd4ad6",
        stage: "DEFINE",
        stage_set_at: new Date("2022-08-21"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
      create: {
        id: "stg_97deedf4c4d34f63a0b6a450d4a8d737",
        squad_id: "sqd_1234ec18b3d44c0189c83f6ac5fd4ad6",
        stage: "DEFINE",
        stage_set_at: new Date("2022-08-21"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
    });
    stage = await prisma.stage.upsert({
      where: {
        id: "stg_23be66bbfe194ce0b7edb325655f8bb4",
      },
      update: {
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        stage: "DEFINE",
        stage_set_at: new Date("2023-03-01"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
      create: {
        id: "stg_23be66bbfe194ce0b7edb325655f8bb4",
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        stage: "DEFINE",
        stage_set_at: new Date("2023-03-01"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
    });
    stage = await prisma.stage.upsert({
      where: {
        id: "stg_1ad9ecc413624cfc88d8845f0086486b",
      },
      update: {
        squad_id: "sqd_bb2de887bf274242af5d867476b029b8",
        stage: "DEFINE",
        stage_set_at: new Date("2023-09-18"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
      create: {
        id: "stg_1ad9ecc413624cfc88d8845f0086486b",
        squad_id: "sqd_bb2de887bf274242af5d867476b029b8",
        stage: "DEFINE",
        stage_set_at: new Date("2023-09-18"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
    });
    stage = await prisma.stage.upsert({
      where: {
        id: "stg_d4e03ef02a1b4e64aaae3d73cfdbb2ae",
      },
      update: {
        squad_id: "sqd_853edbcc963745b091829e3eadfcf064",
        stage: "DEFINE",
        stage_set_at: new Date("2024-12-20"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
      create: {
        id: "stg_d4e03ef02a1b4e64aaae3d73cfdbb2ae",
        squad_id: "sqd_853edbcc963745b091829e3eadfcf064",
        stage: "DEFINE",
        stage_set_at: new Date("2024-12-20"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
    });
    stage = await prisma.stage.upsert({
      where: {
        id: "stg_823fb3d06a7a4f29b42a6a6e1dd43273",
      },
      update: {
        squad_id: "sqd_a8daec18b3d44c0189c83f6ac5fd4ad6",
        stage: "DEFINE",
        stage_set_at: new Date("2024-12-20"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
      create: {
        id: "stg_823fb3d06a7a4f29b42a6a6e1dd43273",
        squad_id: "sqd_a8daec18b3d44c0189c83f6ac5fd4ad6",
        stage: "DEFINE",
        stage_set_at: new Date("2024-12-20"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
    });
    // new years
    stage = await prisma.stage.upsert({
      where: {
        id: "stg_510e257cbcdf494e8ca002087b31c175",
      },
      update: {
        squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
        stage: "DEFINE",
        stage_set_at: new Date("2023-12-31"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
      create: {
        id: "stg_510e257cbcdf494e8ca002087b31c175",
        squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
        stage: "DEFINE",
        stage_set_at: new Date("2023-12-31"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
    });
    // full tmnt squad
    stage = await prisma.stage.upsert({
      where: {
        id: "stg_124dd9efc30f4352b691dfd93d1e284e",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        // stage: "ENTRIES",
        stage: "SCORES",
        stage_set_at: new Date("2024-07-01"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
      create: {
        id: "stg_124dd9efc30f4352b691dfd93d1e284e",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        // stage: "ENTRIES",
        stage: "SCORES",
        stage_set_at: new Date("2024-07-01"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
    });
    // new tmnt squad
    stage = await prisma.stage.upsert({
      where: {
        id: "stg_dd11c8a65dee4e5db60ee5353a7f0b26",
      },
      update: {
        squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
        stage: "DEFINE",
        stage_set_at: new Date("2024-12-01"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
      create: {
        id: "stg_dd11c8a65dee4e5db60ee5353a7f0b26",
        squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
        stage: "DEFINE",
        stage_set_at: new Date("2024-12-01"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
    });
    // stage to delete
    stage = await prisma.stage.upsert({
      where: {
        id: "stg_57f542b0c5664845a631be0148bc8b89",
      },
      update: {
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f72",
        stage: "DEFINE",
        stage_set_at: new Date("2023-09-16"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
      create: {
        id: "stg_57f542b0c5664845a631be0148bc8b89",
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f72",
        stage: "DEFINE",
        stage_set_at: new Date("2023-09-16"),
        scores_started_at: null,
        stage_override_enabled: false,
        stage_override_at: null,
        stage_override_reason: null,
      },
    });
    console.log("Upserted stages:", 12);
    return 12;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function potsUpsert() {
  try {
    // gold pin
    let pot = await prisma.pot.upsert({
      where: {
        id: "pot_b2a7b02d761b4f5ab5438be84f642c3b",
      },
      update: {
        squad_id: "sqd_7116ce5f80164830830a7157eb093396",
        div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
        sort_order: 1,
        fee: 20,
        pot_type: ptGame,
      },
      create: {
        id: "pot_b2a7b02d761b4f5ab5438be84f642c3b",
        squad_id: "sqd_7116ce5f80164830830a7157eb093396",
        div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
        sort_order: 1,
        fee: 20,
        pot_type: ptGame,
      },
    });
    // yosemite 6 gamer
    pot = await prisma.pot.upsert({
      where: {
        id: "pot_98b3a008619b43e493abf17d9f462a65",
      },
      update: {
        squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
        div_id: "div_1f42042f9ef24029a0a2d48cc276a087",
        sort_order: 1,
        fee: 10,
        pot_type: ptGame,
      },
      create: {
        id: "pot_98b3a008619b43e493abf17d9f462a65",
        squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
        div_id: "div_1f42042f9ef24029a0a2d48cc276a087",
        sort_order: 1,
        fee: 10,
        pot_type: ptGame,
      },
    });
    pot = await prisma.pot.upsert({
      where: {
        id: "pot_ab80213899ea424b938f52a062deacfe",
      },
      update: {
        squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
        div_id: "div_1f42042f9ef24029a0a2d48cc276a087",
        sort_order: 2,
        fee: 10,
        pot_type: ptLastGame,
      },
      create: {
        id: "pot_ab80213899ea424b938f52a062deacfe",
        squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
        div_id: "div_1f42042f9ef24029a0a2d48cc276a087",
        sort_order: 2,
        fee: 10,
        pot_type: ptLastGame,
      },
    });
    // new years eve
    pot = await prisma.pot.upsert({
      where: {
        id: "pot_791fb6d8a9a04cb4b3372e212da2a3b0",
      },
      update: {
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_578834e04e5e4885bbae79229d8b96e8",
        sort_order: 1,
        fee: 20,
        pot_type: ptGame,
      },
      create: {
        id: "pot_791fb6d8a9a04cb4b3372e212da2a3b0",
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_578834e04e5e4885bbae79229d8b96e8",
        sort_order: 1,
        fee: 20,
        pot_type: ptGame,
      },
    });
    pot = await prisma.pot.upsert({
      where: {
        id: "pot_781fb6d8a9a04cb4b3372e212da2a3b0",
      },
      update: {
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_578834e04e5e4885bbae79229d8b96e8",
        sort_order: 2,
        fee: 10,
        pot_type: ptLastGame,
      },
      create: {
        id: "pot_781fb6d8a9a04cb4b3372e212da2a3b0",
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_578834e04e5e4885bbae79229d8b96e8",
        sort_order: 2,
        fee: 10,
        pot_type: ptLastGame,
      },
    });
    pot = await prisma.pot.upsert({
      where: {
        id: "pot_771fb6d8a9a04cb4b3372e212da2a3b0",
      },
      update: {
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
        sort_order: 3,
        fee: 20,
        pot_type: ptGame,
      },
      create: {
        id: "pot_771fb6d8a9a04cb4b3372e212da2a3b0",
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
        sort_order: 3,
        fee: 20,
        pot_type: ptGame,
      },
    });
    pot = await prisma.pot.upsert({
      where: {
        id: "pot_761fb6d8a9a04cb4b3372e212da2a3b0",
      },
      update: {
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
        sort_order: 4,
        fee: 10,
        pot_type: ptLastGame,
      },
      create: {
        id: "pot_761fb6d8a9a04cb4b3372e212da2a3b0",
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
        sort_order: 4,
        fee: 10,
        pot_type: ptLastGame,
      },
    });
    // full tmnt pots
    pot = await prisma.pot.upsert({
      where: {
        id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
        sort_order: 1,
        fee: 20,
        pot_type: ptGame,
      },
      create: {
        id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
        sort_order: 1,
        fee: 20,
        pot_type: ptGame,
      },
    });
    pot = await prisma.pot.upsert({
      where: {
        id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
        sort_order: 2,
        fee: 10,
        pot_type: ptLastGame,
      },
      create: {
        id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
        sort_order: 2,
        fee: 10,
        pot_type: ptLastGame,
      },
    });
    pot = await prisma.pot.upsert({
      where: {
        id: "pot_89fd8f787de942a1a92aaa2df3e7c186",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
        sort_order: 3,
        fee: 10,
        pot_type: ptSeries,
      },
      create: {
        id: "pot_89fd8f787de942a1a92aaa2df3e7c186",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
        sort_order: 3,
        fee: 10,
        pot_type: ptSeries,
      },
    });
    pot = await prisma.pot.upsert({
      where: {
        id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
        sort_order: 4,
        fee: 20,
        pot_type: ptGame,
      },
      create: {
        id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
        sort_order: 4,
        fee: 20,
        pot_type: ptGame,
      },
    });
    pot = await prisma.pot.upsert({
      where: {
        id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
        sort_order: 5,
        fee: 10,
        pot_type: ptLastGame,
      },
      create: {
        id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
        sort_order: 5,
        fee: 10,
        pot_type: ptLastGame,
      },
    });
    // new tmnt pot
    pot = await prisma.pot.upsert({
      where: {
        id: "pot_a9fd8f787de942a1a92aaa2df3e7c185",
      },
      update: {
        squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
        div_id: "div_a9a3cae28786485bb7a036935f0f6a0a",
        sort_order: 1,
        fee: 20,
        pot_type: ptGame,
      },
      create: {
        id: "pot_a9fd8f787de942a1a92aaa2df3e7c185",
        squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
        div_id: "div_a9a3cae28786485bb7a036935f0f6a0a",
        sort_order: 1,
        fee: 20,
        pot_type: ptGame,
      },
    });
    // pot to delete
    pot = await prisma.pot.upsert({
      where: {
        id: "pot_e3758d99c5494efabb3b0d273cf22e7a",
      },
      update: {
        squad_id: "sqd_853edbcc963745b091829e3eadfcf064",
        div_id: "div_621bfee84e774d5a9dc2e9b6bdc5d31c",
        sort_order: 1,
        fee: 20,
        pot_type: ptGame,
      },
      create: {
        id: "pot_e3758d99c5494efabb3b0d273cf22e7a",
        squad_id: "sqd_853edbcc963745b091829e3eadfcf064",
        div_id: "div_621bfee84e774d5a9dc2e9b6bdc5d31c",
        sort_order: 1,
        fee: 20,
        pot_type: ptGame,
      },
    });

    console.log("Upserted pots:", 11);
    return 11;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function brktUpsert() {
  try {
    let brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_5109b54c2cc44ff9a3721de42c80c8c1",
      },
      update: {
        squad_id: "sqd_7116ce5f80164830830a7157eb093396",
        div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
        sort_order: 1,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_5109b54c2cc44ff9a3721de42c80c8c1",
        squad_id: "sqd_7116ce5f80164830830a7157eb093396",
        div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
        sort_order: 1,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });
    brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_6ede2512c7d4409ca7b055505990a499",
      },
      update: {
        squad_id: "sqd_7116ce5f80164830830a7157eb093396",
        div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
        sort_order: 2,
        start: 4,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_6ede2512c7d4409ca7b055505990a499",
        squad_id: "sqd_7116ce5f80164830830a7157eb093396",
        div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
        sort_order: 2,
        start: 4,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });
    brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_aa3da3a411b346879307831b6fdadd5f",
      },
      update: {
        squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
        div_id: "div_1f42042f9ef24029a0a2d48cc276a087",
        sort_order: 1,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_aa3da3a411b346879307831b6fdadd5f",
        squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
        div_id: "div_1f42042f9ef24029a0a2d48cc276a087",
        sort_order: 1,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });
    brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_37345eb6049946ad83feb9fdbb43a307",
      },
      update: {
        squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
        div_id: "div_1f42042f9ef24029a0a2d48cc276a087",
        sort_order: 2,
        start: 4,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_37345eb6049946ad83feb9fdbb43a307",
        squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
        div_id: "div_1f42042f9ef24029a0a2d48cc276a087",
        sort_order: 2,
        start: 4,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });
    brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_e67f4698f47e4d64935547923e2bdbfb",
      },
      update: {
        squad_id: "sqd_a8daec18b3d44c0189c83f6ac5fd4ad6",
        div_id: "div_621bfee84e774d5a9dc2e9b6bdc5d31c",
        sort_order: 1,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_e67f4698f47e4d64935547923e2bdbfb",
        squad_id: "sqd_a8daec18b3d44c0189c83f6ac5fd4ad6",
        div_id: "div_621bfee84e774d5a9dc2e9b6bdc5d31c",
        sort_order: 1,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });
    brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_12344698f47e4d64935547923e2bdbfb",
      },
      update: {
        squad_id: "sqd_1234ec18b3d44c0189c83f6ac5fd4ad6",
        div_id: "div_18997d3fd7ef4eb7ad2b53a9e93f9ce5",
        sort_order: 1,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_12344698f47e4d64935547923e2bdbfb",
        squad_id: "sqd_1234ec18b3d44c0189c83f6ac5fd4ad6",
        div_id: "div_18997d3fd7ef4eb7ad2b53a9e93f9ce5",
        sort_order: 1,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });
    // new years
    brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_d017ea07dbc6453a8a705f4bb7599ed4",
      },
      update: {
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_578834e04e5e4885bbae79229d8b96e8",
        sort_order: 1,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_d017ea07dbc6453a8a705f4bb7599ed4",
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_578834e04e5e4885bbae79229d8b96e8",
        sort_order: 1,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });
    brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_d027ea07dbc6453a8a705f4bb7599ed4",
      },
      update: {
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_578834e04e5e4885bbae79229d8b96e8",
        sort_order: 1,
        start: 4,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_d027ea07dbc6453a8a705f4bb7599ed4",
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_578834e04e5e4885bbae79229d8b96e8",
        sort_order: 1,
        start: 4,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });
    brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_d037ea07dbc6453a8a705f4bb7599ed4",
      },
      update: {
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
        sort_order: 1,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_d037ea07dbc6453a8a705f4bb7599ed4",
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
        sort_order: 1,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });
    brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_d047ea07dbc6453a8a705f4bb7599ed4",
      },
      update: {
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
        sort_order: 1,
        start: 4,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_d047ea07dbc6453a8a705f4bb7599ed4",
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
        sort_order: 1,
        start: 4,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });

    // full tmnt brkts
    brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
        sort_order: 1,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
        sort_order: 1,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });
    brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
        sort_order: 2,
        start: 4,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
        sort_order: 2,
        start: 4,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });
    brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
        sort_order: 3,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
        sort_order: 3,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });
    brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
        sort_order: 4,
        start: 4,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
        sort_order: 4,
        start: 4,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });

    // new tmnt brkts
    brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_ae6bf51cc1ca4748ad5e8abab88277e0",
      },
      update: {
        squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
        div_id: "div_a9a3cae28786485bb7a036935f0f6a0a",
        sort_order: 1,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_ae6bf51cc1ca4748ad5e8abab88277e0",
        squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
        div_id: "div_a9a3cae28786485bb7a036935f0f6a0a",
        sort_order: 1,
        start: 1,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });
    brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_ad88cd2f5a164e8c8f758daae18bfc83",
      },
      update: {
        squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
        div_id: "div_a9a3cae28786485bb7a036935f0f6a0a",
        sort_order: 2,
        start: 4,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_ad88cd2f5a164e8c8f758daae18bfc83",
        squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
        div_id: "div_a9a3cae28786485bb7a036935f0f6a0a",
        sort_order: 2,
        start: 4,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });
    // bracket to delete
    brkt = await prisma.brkt.upsert({
      where: {
        id: "brk_400737cab3584ab7a59b7a4411da4474",
      },
      update: {
        squad_id: "sqd_853edbcc963745b091829e3eadfcf064",
        div_id: "div_621bfee84e774d5a9dc2e9b6bdc5d31c",
        sort_order: 3,
        start: 2,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
      create: {
        id: "brk_400737cab3584ab7a59b7a4411da4474",
        squad_id: "sqd_853edbcc963745b091829e3eadfcf064",
        div_id: "div_621bfee84e774d5a9dc2e9b6bdc5d31c",
        sort_order: 3,
        start: 2,
        games: 3,
        players: 8,
        fee: 5,
        first: 25,
        second: 10,
        admin: 5,
      },
    });
    console.log("Upserted brackets:", 17);
    return 17;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function elimUpsert() {
  try {
    // gold pin
    let elim = await prisma.elim.upsert({
      where: {
        id: "elm_45d884582e7042bb95b4818ccdd9974c",
      },
      update: {
        squad_id: "sqd_7116ce5f80164830830a7157eb093396",
        div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
        sort_order: 1,
        start: 1,
        games: 3,
        fee: 5,
      },
      create: {
        id: "elm_45d884582e7042bb95b4818ccdd9974c",
        squad_id: "sqd_7116ce5f80164830830a7157eb093396",
        div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
        sort_order: 1,
        start: 1,
        games: 3,
        fee: 5,
      },
    });
    elim = await prisma.elim.upsert({
      where: {
        id: "elm_9d01015272b54962a375cf3c91007a12",
      },
      update: {
        squad_id: "sqd_7116ce5f80164830830a7157eb093396",
        div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
        sort_order: 2,
        start: 4,
        games: 3,
        fee: 5,
      },
      create: {
        id: "elm_9d01015272b54962a375cf3c91007a12",
        squad_id: "sqd_7116ce5f80164830830a7157eb093396",
        div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
        sort_order: 2,
        start: 4,
        games: 3,
        fee: 5,
      },
    });
    elim = await prisma.elim.upsert({
      where: {
        id: "elm_b4c3939adca140898b1912b75b3725f8",
      },
      update: {
        squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
        div_id: "div_1f42042f9ef24029a0a2d48cc276a087",
        sort_order: 1,
        start: 1,
        games: 3,
        fee: 5,
      },
      create: {
        id: "elm_b4c3939adca140898b1912b75b3725f8",
        squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
        div_id: "div_1f42042f9ef24029a0a2d48cc276a087",
        sort_order: 1,
        start: 1,
        games: 3,
        fee: 5,
      },
    });
    elim = await prisma.elim.upsert({
      where: {
        id: "elm_4f176545e4294a0292732cccada91b9d",
      },
      update: {
        squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
        div_id: "div_1f42042f9ef24029a0a2d48cc276a087",
        sort_order: 2,
        start: 4,
        games: 3,
        fee: 5,
      },
      create: {
        id: "elm_4f176545e4294a0292732cccada91b9d",
        squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
        div_id: "div_1f42042f9ef24029a0a2d48cc276a087",
        sort_order: 2,
        start: 4,
        games: 3,
        fee: 5,
      },
    });

    // new years
    elim = await prisma.elim.upsert({
      where: {
        id: "elm_c01077494c2d4d9da166d697c08c28d2",
      },
      update: {
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_578834e04e5e4885bbae79229d8b96e8",
        sort_order: 1,
        start: 1,
        games: 3,
        fee: 5,
      },
      create: {
        id: "elm_c01077494c2d4d9da166d697c08c28d2",
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_578834e04e5e4885bbae79229d8b96e8",
        sort_order: 1,
        start: 1,
        games: 3,
        fee: 5,
      },
    });
    elim = await prisma.elim.upsert({
      where: {
        id: "elm_c02077494c2d4d9da166d697c08c28d2",
      },
      update: {
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_578834e04e5e4885bbae79229d8b96e8",
        sort_order: 2,
        start: 4,
        games: 3,
        fee: 5,
      },
      create: {
        id: "elm_c02077494c2d4d9da166d697c08c28d2",
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_578834e04e5e4885bbae79229d8b96e8",
        sort_order: 2,
        start: 4,
        games: 3,
        fee: 5,
      },
    });
    elim = await prisma.elim.upsert({
      where: {
        id: "elm_c03077494c2d4d9da166d697c08c28d2",
      },
      update: {
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
        sort_order: 2,
        start: 1,
        games: 3,
        fee: 5,
      },
      create: {
        id: "elm_c03077494c2d4d9da166d697c08c28d2",
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
        sort_order: 3,
        start: 1,
        games: 3,
        fee: 5,
      },
    });
    elim = await prisma.elim.upsert({
      where: {
        id: "elm_c04077494c2d4d9da166d697c08c28d2",
      },
      update: {
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
        sort_order: 4,
        start: 4,
        games: 3,
        fee: 5,
      },
      create: {
        id: "elm_c04077494c2d4d9da166d697c08c28d2",
        squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
        div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
        sort_order: 4,
        start: 4,
        games: 3,
        fee: 5,
      },
    });

    // full tmnt elims
    elim = await prisma.elim.upsert({
      where: {
        id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
        sort_order: 1,
        start: 1,
        games: 3,
        fee: 5,
      },
      create: {
        id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
        sort_order: 1,
        start: 1,
        games: 3,
        fee: 5,
      },
    });
    elim = await prisma.elim.upsert({
      where: {
        id: "elm_461eece3c50241e9925e9a520730ac7e",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
        sort_order: 2,
        start: 4,
        games: 3,
        fee: 5,
      },
      create: {
        id: "elm_461eece3c50241e9925e9a520730ac7e",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
        sort_order: 2,
        start: 4,
        games: 3,
        fee: 5,
      },
    });
    elim = await prisma.elim.upsert({
      where: {
        id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
        sort_order: 3,
        start: 1,
        games: 3,
        fee: 5,
      },
      create: {
        id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
        sort_order: 3,
        start: 1,
        games: 3,
        fee: 5,
      },
    });
    elim = await prisma.elim.upsert({
      where: {
        id: "elm_461eece3c50241e9925e9a520730ac7f",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
        sort_order: 4,
        start: 4,
        games: 3,
        fee: 5,
      },
      create: {
        id: "elm_461eece3c50241e9925e9a520730ac7f",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
        sort_order: 4,
        start: 4,
        games: 3,
        fee: 5,
      },
    });

    // new tmnt elims
    elim = await prisma.elim.upsert({
      where: {
        id: "elm_a47a4ec07f824b0e93169ae78e8b4b1e",
      },
      update: {
        squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
        div_id: "div_a9a3cae28786485bb7a036935f0f6a0a",
        sort_order: 1,
        start: 1,
        games: 3,
        fee: 5,
      },
      create: {
        id: "elm_a47a4ec07f824b0e93169ae78e8b4b1e",
        squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
        div_id: "div_a9a3cae28786485bb7a036935f0f6a0a",
        sort_order: 1,
        start: 1,
        games: 3,
        fee: 5,
      },
    });
    elim = await prisma.elim.upsert({
      where: {
        id: "elm_a61eece3c50241e9925e9a520730ac7e",
      },
      update: {
        squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
        div_id: "div_a9a3cae28786485bb7a036935f0f6a0a",
        sort_order: 2,
        start: 4,
        games: 3,
        fee: 5,
      },
      create: {
        id: "elm_a61eece3c50241e9925e9a520730ac7e",
        squad_id: "sqd_ae4266e1174642c7a1bcec47a50f275f",
        div_id: "div_a9a3cae28786485bb7a036935f0f6a0a",
        sort_order: 2,
        start: 4,
        games: 3,
        fee: 5,
      },
    });
    // elim to delete
    elim = await prisma.elim.upsert({
      where: {
        id: "elm_4c5aad9baa7246c19e07f215561e58c4",
      },
      update: {
        squad_id: "sqd_1234ec18b3d44c0189c83f6ac5fd4ad6",
        div_id: "div_18997d3fd7ef4eb7ad2b53a9e93f9ce5",
        sort_order: 1,
        start: 1,
        games: 3,
        fee: 10,
      },
      create: {
        id: "elm_4c5aad9baa7246c19e07f215561e58c4",
        squad_id: "sqd_1234ec18b3d44c0189c83f6ac5fd4ad6",
        div_id: "div_18997d3fd7ef4eb7ad2b53a9e93f9ce5",
        sort_order: 1,
        start: 1,
        games: 3,
        fee: 10,
      },
    });

    console.log("Upserted eliminators:", 15);
    return 15;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function playersUpsert() {
  async function playerUpsert_GoldPin() {
    try {
      let player = await prisma.player.upsert({
        where: {
          id: "ply_88be0472be3d476ea1caa99dd05953fa",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "John",
          last_name: "Doe",
          average: 220,
          lane: 1,
          position: "A",
        },
        create: {
          id: "ply_88be0472be3d476ea1caa99dd05953fa",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "John",
          last_name: "Doe",
          average: 220,
          lane: 1,
          position: "A",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_be57bef21fc64d199c2f6de4408bd136",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "James",
          last_name: "Bennett",
          average: 221,
          lane: 1,
          position: "B",
        },
        create: {
          id: "ply_be57bef21fc64d199c2f6de4408bd136",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "James",
          last_name: "Bennett",
          average: 221,
          lane: 1,
          position: "B",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "Olivia",
          last_name: "Morgan",
          average: 210,
          lane: 1,
          position: "C",
        },
        create: {
          id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "Olivia",
          last_name: "Morgan",
          average: 210,
          lane: 1,
          position: "C",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_89be0472be3d476ea1caa99dd05953fa",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "Joan",
          last_name: "Doe",
          average: 200,
          lane: 1,
          position: "D",
        },
        create: {
          id: "ply_89be0472be3d476ea1caa99dd05953fa",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "Joan",
          last_name: "Doe",
          average: 200,
          lane: 1,
          position: "D",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_8b0fd8bbd9e34d34a7fa90b4111c6e40",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "William",
          last_name: "Harris",
          average: 211,
          lane: 2,
          position: "E",
        },
        create: {
          id: "ply_8b0fd8bbd9e34d34a7fa90b4111c6e40",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "William",
          last_name: "Harris",
          average: 211,
          lane: 2,
          position: "E",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "John",
          last_name: "Dope",
          average: 219,
          lane: 2,
          position: "F",
        },
        create: {
          id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "John",
          last_name: "Dope",
          average: 219,
          lane: 2,
          position: "F",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_bb1fd8bbd9e34d34a7fa90b4111c6e40",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "Jane",
          last_name: "Dope",
          average: 201,
          lane: 2,
          position: "G",
        },
        create: {
          id: "ply_bb1fd8bbd9e34d34a7fa90b4111c6e40",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "Jane",
          last_name: "Dope",
          average: 201,
          lane: 2,
          position: "G",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_bb2fd8bbd9e34d34a7fa90b4111c6e40",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "Bob",
          last_name: "Smith",
          average: 222,
          lane: 2,
          position: "H",
        },
        create: {
          id: "ply_bb2fd8bbd9e34d34a7fa90b4111c6e40",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "Bob",
          last_name: "Smith",
          average: 222,
          lane: 2,
          position: "H",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "bye_ad8539071682476db842c59a4ec62dc7",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "Bye",
          last_name: null as any,
          average: 0,
          lane: null as any,
          position: null as any,
        },
        create: {
          id: "bye_ad8539071682476db842c59a4ec62dc7",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          first_name: "Bye",
          last_name: null as any,
          average: 0,
          lane: null as any,
          position: null as any,
        },
      });
      return 9;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function playersUpsert_FullTmnt() {
    try {
      let player = await prisma.player.upsert({
        where: {
          id: "ply_83f5f5b7c8e445308af77f7216b86752",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Amy",
          last_name: "Clark",
          average: 191,
          lane: 21,
          position: "A",
        },
        create: {
          id: "ply_83f5f5b7c8e445308af77f7216b86752",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Amy",
          last_name: "Clark",
          average: 191,
          lane: 21,
          position: "A",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_b0c36fc6ac014301b2462e5c076416ad",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Ben",
          last_name: "Lewis",
          average: 193,
          lane: 21,
          position: "B",
        },
        create: {
          id: "ply_b0c36fc6ac014301b2462e5c076416ad",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Ben",
          last_name: "Lewis",
          average: 193,
          lane: 21,
          position: "B",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_538a7220343549209f1bff5e6cc8ad2e",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Cathy",
          last_name: "Walker",
          average: 170,
          lane: 21,
          position: "C",
        },
        create: {
          id: "ply_538a7220343549209f1bff5e6cc8ad2e",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Cathy",
          last_name: "Walker",
          average: 170,
          lane: 21,
          position: "C",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_15f4e265bddf43efb8f8dd70677a7435",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Dan",
          last_name: "Hall",
          average: 189,
          lane: 22,
          position: "D",
        },
        create: {
          id: "ply_15f4e265bddf43efb8f8dd70677a7435",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Dan",
          last_name: "Hall",
          average: 189,
          lane: 22,
          position: "D",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_73388c9f8eeb4270994d763ca37df4b5",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Ella",
          last_name: "Young",
          average: 186,
          lane: 22,
          position: "E",
        },
        create: {
          id: "ply_73388c9f8eeb4270994d763ca37df4b5",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Ella",
          last_name: "Young",
          average: 186,
          lane: 22,
          position: "E",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_7c957b2aea0c4a54af93ccc46ff4c1f1",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Frank",
          last_name: "King",
          average: 172,
          lane: 22,
          position: "F",
        },
        create: {
          id: "ply_7c957b2aea0c4a54af93ccc46ff4c1f1",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Frank",
          last_name: "King",
          average: 172,
          lane: 22,
          position: "F",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_1769199259424c6da78ebd6909da44d6",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Grace",
          last_name: "Wright",
          average: 173,
          lane: 23,
          position: "A",
        },
        create: {
          id: "ply_1769199259424c6da78ebd6909da44d6",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Grace",
          last_name: "Wright",
          average: 173,
          lane: 23,
          position: "A",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Henry",
          last_name: "Scott",
          average: 176,
          lane: 23,
          position: "B",
        },
        create: {
          id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Henry",
          last_name: "Scott",
          average: 176,
          lane: 23,
          position: "B",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_b7c5399a9313464c8332f095146825e7",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Ivy",
          last_name: "Green",
          average: 178,
          lane: 23,
          position: "C",
        },
        create: {
          id: "ply_b7c5399a9313464c8332f095146825e7",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Ivy",
          last_name: "Green",
          average: 178,
          lane: 23,
          position: "C",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Jack",
          last_name: "Baker",
          average: 191,
          lane: 24,
          position: "D",
        },
        create: {
          id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Jack",
          last_name: "Baker",
          average: 191,
          lane: 24,
          position: "D",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Karen",
          last_name: "Adams",
          average: 182,
          lane: 24,
          position: "E",
        },
        create: {
          id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Karen",
          last_name: "Adams",
          average: 182,
          lane: 24,
          position: "E",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_b3b4f230c89348788d79a8af88c290a3",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Leo",
          last_name: "Nelson",
          average: 184,
          lane: 24,
          position: "F",
        },
        create: {
          id: "ply_b3b4f230c89348788d79a8af88c290a3",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Leo",
          last_name: "Nelson",
          average: 184,
          lane: 24,
          position: "F",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_143e2f631ca54357a90f9e3a837465be",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Mia",
          last_name: "Carter",
          average: 194,
          lane: 25,
          position: "A",
        },
        create: {
          id: "ply_143e2f631ca54357a90f9e3a837465be",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Mia",
          last_name: "Carter",
          average: 194,
          lane: 25,
          position: "A",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_95a0bbfcee284c91952482fb73b26643",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Nick",
          last_name: "Mitchell",
          average: 177,
          lane: 25,
          position: "B",
        },
        create: {
          id: "ply_95a0bbfcee284c91952482fb73b26643",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Nick",
          last_name: "Mitchell",
          average: 177,
          lane: 25,
          position: "B",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_85e3703169ca48e3aff25b2a692631ad",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Olivia",
          last_name: "Perez",
          average: 175,
          lane: 25,
          position: "C",
        },
        create: {
          id: "ply_85e3703169ca48e3aff25b2a692631ad",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Olivia",
          last_name: "Perez",
          average: 175,
          lane: 25,
          position: "C",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Pete",
          last_name: "Roberts",
          average: 191,
          lane: 26,
          position: "D",
        },
        create: {
          id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Pete",
          last_name: "Roberts",
          average: 191,
          lane: 26,
          position: "D",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_b50c41e70fb847db90c3977e40e6fad3",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Quinn",
          last_name: "Turner",
          average: 190,
          lane: 26,
          position: "E",
        },
        create: {
          id: "ply_b50c41e70fb847db90c3977e40e6fad3",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Quinn",
          last_name: "Turner",
          average: 190,
          lane: 26,
          position: "E",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_f2c2c26d8ceb4508b2d926e6b6d850cb",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Rick",
          last_name: "Phillips",
          average: 171,
          lane: 26,
          position: "F",
        },
        create: {
          id: "ply_f2c2c26d8ceb4508b2d926e6b6d850cb",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Rick",
          last_name: "Phillips",
          average: 171,
          lane: 26,
          position: "F",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_f341276ce60540b9abaa3e376fca4610",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Sara",
          last_name: "Campbell",
          average: 179,
          lane: 27,
          position: "A",
        },
        create: {
          id: "ply_f341276ce60540b9abaa3e376fca4610",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Sara",
          last_name: "Campbell",
          average: 179,
          lane: 27,
          position: "A",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_84a7f01c3d9840738737be028fd63138",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Tony",
          last_name: "Parker",
          average: 180,
          lane: 27,
          position: "B",
        },
        create: {
          id: "ply_84a7f01c3d9840738737be028fd63138",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Tony",
          last_name: "Parker",
          average: 180,
          lane: 27,
          position: "B",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Uma",
          last_name: "Evans",
          average: 170,
          lane: 27,
          position: "C",
        },
        create: {
          id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Uma",
          last_name: "Evans",
          average: 170,
          lane: 27,
          position: "C",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Vince",
          last_name: "Edwards",
          average: 181,
          lane: 28,
          position: "D",
        },
        create: {
          id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Vince",
          last_name: "Edwards",
          average: 181,
          lane: 28,
          position: "D",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_5134bb97330540c291ea0fd199e5bc44",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Wendy",
          last_name: "Collins",
          average: 193,
          lane: 28,
          position: "E",
        },
        create: {
          id: "ply_5134bb97330540c291ea0fd199e5bc44",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Wendy",
          last_name: "Collins",
          average: 193,
          lane: 28,
          position: "E",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_4b9dd90153254e5da0a8bbcd924055da",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Zane",
          last_name: "Stewart",
          average: 189,
          lane: 28,
          position: "F",
        },
        create: {
          id: "ply_4b9dd90153254e5da0a8bbcd924055da",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Zane",
          last_name: "Stewart",
          average: 189,
          lane: 28,
          position: "F",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Al",
          last_name: "Davis",
          average: 213,
          lane: 29,
          position: "A",
        },
        create: {
          id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Al",
          last_name: "Davis",
          average: 213,
          lane: 29,
          position: "A",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Bob",
          last_name: "Smith",
          average: 205,
          lane: 29,
          position: "B",
        },
        create: {
          id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Bob",
          last_name: "Smith",
          average: 205,
          lane: 29,
          position: "B",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Curt",
          last_name: "Johnson",
          average: 210,
          lane: 29,
          position: "C",
        },
        create: {
          id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Curt",
          last_name: "Johnson",
          average: 210,
          lane: 29,
          position: "C",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Don",
          last_name: "Brown",
          average: 200,
          lane: 30,
          position: "D",
        },
        create: {
          id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Don",
          last_name: "Brown",
          average: 200,
          lane: 30,
          position: "D",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Ed",
          last_name: "Taylor",
          average: 195,
          lane: 30,
          position: "E",
        },
        create: {
          id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Ed",
          last_name: "Taylor",
          average: 195,
          lane: 30,
          position: "E",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Fred",
          last_name: "Anderson",
          average: 215,
          lane: 30,
          position: "F",
        },
        create: {
          id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Fred",
          last_name: "Anderson",
          average: 215,
          lane: 30,
          position: "F",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Greg",
          last_name: "Smith",
          average: 214,
          lane: 31,
          position: "A",
        },
        create: {
          id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Greg",
          last_name: "Smith",
          average: 214,
          lane: 31,
          position: "A",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Hal",
          last_name: "Johnson",
          average: 218,
          lane: 31,
          position: "B",
        },
        create: {
          id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Hal",
          last_name: "Johnson",
          average: 218,
          lane: 31,
          position: "B",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Ian",
          last_name: "Brown",
          average: 200,
          lane: 31,
          position: "C",
        },
        create: {
          id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Ian",
          last_name: "Brown",
          average: 200,
          lane: 31,
          position: "C",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Jim",
          last_name: "Williams",
          average: 199,
          lane: 32,
          position: "D",
        },
        create: {
          id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Jim",
          last_name: "Williams",
          average: 199,
          lane: 32,
          position: "D",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Kyle",
          last_name: "Jones",
          average: 211,
          lane: 32,
          position: "E",
        },
        create: {
          id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Kyle",
          last_name: "Jones",
          average: 211,
          lane: 32,
          position: "E",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Lou",
          last_name: "Miller",
          average: 202,
          lane: 32,
          position: "F",
        },
        create: {
          id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Lou",
          last_name: "Miller",
          average: 202,
          lane: 32,
          position: "F",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a13758cff1cc4bab9d9133e661bd49af",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Mike",
          last_name: "Davis",
          average: 209,
          lane: 33,
          position: "A",
        },
        create: {
          id: "ply_a13758cff1cc4bab9d9133e661bd49af",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Mike",
          last_name: "Davis",
          average: 209,
          lane: 33,
          position: "A",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Nate",
          last_name: "Smith",
          average: 215,
          lane: 33,
          position: "Z",
        },
        create: {
          id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Nate",
          last_name: "Smith",
          average: 215,
          lane: 33,
          position: "Z",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Otto",
          last_name: "Johnson",
          average: 220,
          lane: 33,
          position: "B",
        },
        create: {
          id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Otto",
          last_name: "Johnson",
          average: 220,
          lane: 33,
          position: "B",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Pat",
          last_name: "Brown",
          average: 210,
          lane: 33,
          position: "C",
        },
        create: {
          id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Pat",
          last_name: "Brown",
          average: 210,
          lane: 33,
          position: "C",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Quincy",
          last_name: "Williams",
          average: 192,
          lane: 34,
          position: "D",
        },
        create: {
          id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Quincy",
          last_name: "Williams",
          average: 192,
          lane: 34,
          position: "D",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Paul",
          last_name: "Jones",
          average: 198,
          lane: 34,
          position: "E",
        },
        create: {
          id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Paul",
          last_name: "Jones",
          average: 198,
          lane: 34,
          position: "E",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Ray",
          last_name: "Garcia",
          average: 204,
          lane: 34,
          position: "F",
        },
        create: {
          id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Ray",
          last_name: "Garcia",
          average: 204,
          lane: 34,
          position: "F",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Sam",
          last_name: "Smith",
          average: 215,
          lane: 35,
          position: "A",
        },
        create: {
          id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Sam",
          last_name: "Smith",
          average: 215,
          lane: 35,
          position: "A",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Tom",
          last_name: "Johnson",
          average: 220,
          lane: 35,
          position: "B",
        },
        create: {
          id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Tom",
          last_name: "Johnson",
          average: 220,
          lane: 35,
          position: "B",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Uri",
          last_name: "Brown",
          average: 210,
          lane: 35,
          position: "C",
        },
        create: {
          id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Uri",
          last_name: "Brown",
          average: 210,
          lane: 35,
          position: "C",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Vic",
          last_name: "Williams",
          average: 192,
          lane: 36,
          position: "D",
        },
        create: {
          id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Vic",
          last_name: "Williams",
          average: 192,
          lane: 36,
          position: "D",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Wes",
          last_name: "Jones",
          average: 198,
          lane: 36,
          position: "E",
        },
        create: {
          id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Wes",
          last_name: "Jones",
          average: 198,
          lane: 36,
          position: "E",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Xavier",
          last_name: "Garcia",
          average: 204,
          lane: 36,
          position: "F",
        },
        create: {
          id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Xavier",
          last_name: "Garcia",
          average: 204,
          lane: 36,
          position: "F",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Yates",
          last_name: "Martinez",
          average: 210,
          lane: 37,
          position: "A",
        },
        create: {
          id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Yates",
          last_name: "Martinez",
          average: 210,
          lane: 37,
          position: "A",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Zack",
          last_name: "Smith",
          average: 216,
          lane: 37,
          position: "B",
        },
        create: {
          id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Zack",
          last_name: "Smith",
          average: 216,
          lane: 37,
          position: "B",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Abby",
          last_name: "Brown",
          average: 210,
          lane: 37,
          position: "C",
        },
        create: {
          id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Abby",
          last_name: "Brown",
          average: 210,
          lane: 37,
          position: "C",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Beth",
          last_name: "Johnson",
          average: 214,
          lane: 38,
          position: "D",
        },
        create: {
          id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Beth",
          last_name: "Johnson",
          average: 214,
          lane: 38,
          position: "D",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Carol",
          last_name: "Williams",
          average: 218,
          lane: 38,
          position: "E",
        },
        create: {
          id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Carol",
          last_name: "Williams",
          average: 218,
          lane: 38,
          position: "E",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Debra",
          last_name: "Davis",
          average: 217,
          lane: 38,
          position: "F",
        },
        create: {
          id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Debra",
          last_name: "Davis",
          average: 217,
          lane: 38,
          position: "F",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a31758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Emily",
          last_name: "Garcia",
          average: 219,
          lane: 39,
          position: "A",
        },
        create: {
          id: "ply_a31758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Emily",
          last_name: "Garcia",
          average: 219,
          lane: 39,
          position: "A",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a32758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Faith",
          last_name: "Hopkins",
          average: 213,
          lane: 39,
          position: "B",
        },
        create: {
          id: "ply_a32758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Faith",
          last_name: "Hopkins",
          average: 213,
          lane: 39,
          position: "B",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a33758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Gail",
          last_name: "Smith",
          average: 216,
          lane: 39,
          position: "C",
        },
        create: {
          id: "ply_a33758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Gail",
          last_name: "Smith",
          average: 216,
          lane: 39,
          position: "C",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Helen",
          last_name: "Brown",
          average: 210,
          lane: 40,
          position: "D",
        },
        create: {
          id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Helen",
          last_name: "Brown",
          average: 210,
          lane: 40,
          position: "D",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a35758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Jackie",
          last_name: "Johnson",
          average: 214,
          lane: 40,
          position: "E",
        },
        create: {
          id: "ply_a35758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Jackie",
          last_name: "Johnson",
          average: 214,
          lane: 40,
          position: "E",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Kay",
          last_name: "Williams",
          average: 218,
          lane: 40,
          position: "F",
        },
        create: {
          id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          first_name: "Kay",
          last_name: "Williams",
          average: 218,
          lane: 40,
          position: "F",
        },
      });
      return 61;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function playersUpsert_NewYearsEve() {
    try {
      let player = await prisma.player.upsert({
        where: {
          id: "ply_da674926088d4f739c69c2c72a465ccd",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          first_name: "Al",
          last_name: "Davis",
          average: 213,
          lane: 29,
          position: "A",
        },
        create: {
          id: "ply_da674926088d4f739c69c2c72a465ccd",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          first_name: "Al",
          last_name: "Davis",
          average: 213,
          lane: 29,
          position: "A",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_8ffe9406fcc046508aa4b214ef16f647",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          first_name: "Bob",
          last_name: "Smith",
          average: 205,
          lane: 29,
          position: "B",
        },
        create: {
          id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          first_name: "Bob",
          last_name: "Smith",
          average: 205,
          lane: 29,
          position: "B",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_b830099ed18a4e9da06e345ec2320848",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          first_name: "Curt",
          last_name: "Johnson",
          average: 210,
          lane: 29,
          position: "C",
        },
        create: {
          id: "ply_b830099ed18a4e9da06e345ec2320848",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          first_name: "Curt",
          last_name: "Johnson",
          average: 210,
          lane: 29,
          position: "C",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_92670d50aa7f44a487a172412bef8af5",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          first_name: "Don",
          last_name: "Brown",
          average: 200,
          lane: 30,
          position: "D",
        },
        create: {
          id: "ply_92670d50aa7f44a487a172412bef8af5",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          first_name: "Don",
          last_name: "Brown",
          average: 200,
          lane: 30,
          position: "D",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_f57669391b4c4405a4a4e0f40284712f",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          first_name: "Ed",
          last_name: "Taylor",
          average: 195,
          lane: 30,
          position: "E",
        },
        create: {
          id: "ply_f57669391b4c4405a4a4e0f40284712f",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          first_name: "Ed",
          last_name: "Taylor",
          average: 195,
          lane: 30,
          position: "E",
        },
      });
      player = await prisma.player.upsert({
        where: {
          id: "ply_9fff21de787b4637beb65a1936967071",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          first_name: "Fred",
          last_name: "Ames",
          average: 212,
          lane: 30,
          position: "F",
        },
        create: {
          id: "ply_9fff21de787b4637beb65a1936967071",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          first_name: "Fred",
          last_name: "Ames",
          average: 212,
          lane: 30,
          position: "F",
        },
      });
      return 6;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function playersUpsert_ToDelete() {
    try {
      let player = await prisma.player.upsert({
        where: {
          id: "ply_91c5aa1c14644e03b6735abd1480ee32",
        },
        update: {
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          first_name: "Mia",
          last_name: "Clark",
          average: 190,
          lane: 1,
          position: "Y",
        },
        create: {
          id: "ply_91c5aa1c14644e03b6735abd1480ee32",
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          first_name: "Mia",
          last_name: "Clark",
          average: 190,
          lane: 1,
          position: "Y",
        },
      });
      return 1;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  try {
    const gpCount = await playerUpsert_GoldPin();
    const ftCount = await playersUpsert_FullTmnt();
    const nyCount = await playersUpsert_NewYearsEve();
    const delCount = await playersUpsert_ToDelete();
    console.log("Upserted players: ", gpCount + ftCount + nyCount + delCount);
    // 9 + 37 + 6 + 1 = 53
    return gpCount + ftCount + nyCount + delCount;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function divEntryUpsert() {
  async function divEntryUpsert_GoldPin() {
    try {
      let divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_652fc6c5556e407291c4b5666b2dccd7",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          fee: 80,
        },
        create: {
          id: "den_652fc6c5556e407291c4b5666b2dccd7",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          fee: 80,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_ef36111c721147f7a2bf2702056947ce",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          fee: 80,
        },
        create: {
          id: "den_ef36111c721147f7a2bf2702056947ce",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          fee: 80,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_856cce7a69644e26911e65cd02ee1b23",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          fee: 80,
        },
        create: {
          id: "den_856cce7a69644e26911e65cd02ee1b23",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          fee: 80,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_4da45cadb7b84cfba255fc0ce36e9add",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
          player_id: "ply_8b0fd8bbd9e34d34a7fa90b4111c6e40",
          fee: 80,
        },
        create: {
          id: "den_4da45cadb7b84cfba255fc0ce36e9add",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
          player_id: "ply_8b0fd8bbd9e34d34a7fa90b4111c6e40",
          fee: 80,
        },
      });
      return 4;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function divEntriesUpsert_FullTmnt() {
    try {
      let divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a01631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a01631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a02631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a02631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a03631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a03631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a04631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a04631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a05631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a05631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a06631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a06631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a07631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a07631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a08631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a08631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a09631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a09631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a10631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a10631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a11631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a11631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a12631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a12631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a13631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a13631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a14631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a14631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a15631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a15631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a16631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a16631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a17631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a17631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a18631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a18631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a19631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a19631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a20631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a20631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a21631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a21631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a22631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a22631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a23631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a23631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a24631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a24631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a25631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a25631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a26631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a26631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a27631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a27631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a28631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a28631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a29631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a29631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a30631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a30631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a31631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a31758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a31631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a31758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a32631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a32758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a32631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a32758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a33631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a33758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a33631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a33758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a34631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a34631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a35631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a35758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a35631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a35758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a36631c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
        create: {
          id: "den_a36631c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_b34567c1c94d4627bde16fad72e5e5d4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
          fee: 90,
        },
        create: {
          id: "den_b34567c1c94d4627bde16fad72e5e5d4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
          fee: 90,
        },
      });
      // lanes 29-40 players also entered in div ...6f0a0b (fee 69)
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_63ad5de67a5146f78cef5447cf59833b",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_63ad5de67a5146f78cef5447cf59833b",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_5b89739849b84265b0f709bfcd67ca43",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_5b89739849b84265b0f709bfcd67ca43",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_092aa96528574cd5886288b466657e89",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_092aa96528574cd5886288b466657e89",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_3b46df1b840d4c0ab42d28e4203bb5ce",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_3b46df1b840d4c0ab42d28e4203bb5ce",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_9049b9afa5884a0aa9f49f1b0c0e3fc0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_9049b9afa5884a0aa9f49f1b0c0e3fc0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_e59b1bc586b3488c973581d840c9f190",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_e59b1bc586b3488c973581d840c9f190",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_72a22a8ace1b4b55b6bb3a276c4f99f4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_72a22a8ace1b4b55b6bb3a276c4f99f4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_10052ebd12d14fa1ab315f30c40707c8",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_10052ebd12d14fa1ab315f30c40707c8",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_44d21d59ac634591a5c3c7fc567983db",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_44d21d59ac634591a5c3c7fc567983db",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_0036ad542dc04966b2f76c2f04246394",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_0036ad542dc04966b2f76c2f04246394",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_35d6dbe088ce4866be895849a0646334",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
          fee: 69,
        },
        create: {
          id: "den_35d6dbe088ce4866be895849a0646334",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_1e54dcb1e09643cc88e4b231eff6a7e2",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_1e54dcb1e09643cc88e4b231eff6a7e2",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_0c88d2d754eb419c983b7d97fc90586b",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_0c88d2d754eb419c983b7d97fc90586b",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_9086eb9d5bb8494aa383871768358f7f",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_9086eb9d5bb8494aa383871768358f7f",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_3e8d5b3f6b284e02ba15aba7bd82e722",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_3e8d5b3f6b284e02ba15aba7bd82e722",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_53faa8e429c54fbea2e5d90b16fa0092",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_53faa8e429c54fbea2e5d90b16fa0092",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_7e5b4d5755f54ad5a48227aeb88297d5",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_7e5b4d5755f54ad5a48227aeb88297d5",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_507b634c0c7444e18fcfcdb8f21651a4",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
        create: {
          id: "den_507b634c0c7444e18fcfcdb8f21651a4",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
          fee: 69,
        },
      });
      // lanes 21-28 players entered in div ...6f0a0b (fee 90)
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_4b524b5263e247979ecaa76629dfeb22",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
          fee: 90,
        },
        create: {
          id: "den_4b524b5263e247979ecaa76629dfeb22",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_7a65ad35b4c8409fab0b2c345eaf5cad",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
          fee: 90,
        },
        create: {
          id: "den_7a65ad35b4c8409fab0b2c345eaf5cad",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_5d32c2289c284f399f610d17a56c4ba6",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
          fee: 90,
        },
        create: {
          id: "den_5d32c2289c284f399f610d17a56c4ba6",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_694783a2dec042a2b74065fa433c924c",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
          fee: 90,
        },
        create: {
          id: "den_694783a2dec042a2b74065fa433c924c",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_311c445c3b2a494bb0bfa6561c721ba0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
          fee: 90,
        },
        create: {
          id: "den_311c445c3b2a494bb0bfa6561c721ba0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_0f3b9735f58b4d3a942f71d4a0f1decb",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_7c957b2aea0c4a54af93ccc46ff4c1f1",
          fee: 90,
        },
        create: {
          id: "den_0f3b9735f58b4d3a942f71d4a0f1decb",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_7c957b2aea0c4a54af93ccc46ff4c1f1",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_f66829d8b27c42c0be9ec222d33514e2",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_1769199259424c6da78ebd6909da44d6",
          fee: 90,
        },
        create: {
          id: "den_f66829d8b27c42c0be9ec222d33514e2",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_1769199259424c6da78ebd6909da44d6",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_4fada9059c614e90a98c21bbfcd02e5b",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
          fee: 90,
        },
        create: {
          id: "den_4fada9059c614e90a98c21bbfcd02e5b",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_21ef59c6efd046a6a81fe4ae851d9c65",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_b7c5399a9313464c8332f095146825e7",
          fee: 90,
        },
        create: {
          id: "den_21ef59c6efd046a6a81fe4ae851d9c65",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_b7c5399a9313464c8332f095146825e7",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_d33d3916252a4400bf7db8e22cca2842",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
          fee: 90,
        },
        create: {
          id: "den_d33d3916252a4400bf7db8e22cca2842",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_38a70b0b5d9b49ec923b0e4d364109a0",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
          fee: 90,
        },
        create: {
          id: "den_38a70b0b5d9b49ec923b0e4d364109a0",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_b6bfa863523146e6997a4a7a300c62c9",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_b3b4f230c89348788d79a8af88c290a3",
          fee: 90,
        },
        create: {
          id: "den_b6bfa863523146e6997a4a7a300c62c9",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_b3b4f230c89348788d79a8af88c290a3",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_7ce75ad6c2cf48478b59a0cc4ac2caf1",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_143e2f631ca54357a90f9e3a837465be",
          fee: 90,
        },
        create: {
          id: "den_7ce75ad6c2cf48478b59a0cc4ac2caf1",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_143e2f631ca54357a90f9e3a837465be",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_0b77268f527641a38be3dcd04545c88c",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_95a0bbfcee284c91952482fb73b26643",
          fee: 90,
        },
        create: {
          id: "den_0b77268f527641a38be3dcd04545c88c",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_95a0bbfcee284c91952482fb73b26643",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_1a9db968195b4d3d85d75bb2cc274337",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
          fee: 90,
        },
        create: {
          id: "den_1a9db968195b4d3d85d75bb2cc274337",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_bbe24a1031b94c6aaff52f8231cce493",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
          fee: 90,
        },
        create: {
          id: "den_bbe24a1031b94c6aaff52f8231cce493",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_18586251ca384e66bdccc46ecb191bcf",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
          fee: 90,
        },
        create: {
          id: "den_18586251ca384e66bdccc46ecb191bcf",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_54fc589d97d14c53b74946e45fb85c40",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_f2c2c26d8ceb4508b2d926e6b6d850cb",
          fee: 90,
        },
        create: {
          id: "den_54fc589d97d14c53b74946e45fb85c40",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_f2c2c26d8ceb4508b2d926e6b6d850cb",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a119a9e2bd684298ac72e11f268122f2",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_f341276ce60540b9abaa3e376fca4610",
          fee: 90,
        },
        create: {
          id: "den_a119a9e2bd684298ac72e11f268122f2",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_f341276ce60540b9abaa3e376fca4610",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_94c851af7d9d4f258b3b3b6af9e458ae",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_84a7f01c3d9840738737be028fd63138",
          fee: 90,
        },
        create: {
          id: "den_94c851af7d9d4f258b3b3b6af9e458ae",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_84a7f01c3d9840738737be028fd63138",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_8d0e451de5d4424c93619716e946e462",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
          fee: 90,
        },
        create: {
          id: "den_8d0e451de5d4424c93619716e946e462",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_46e21897f64f4c3eaf99596f84d47e36",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
          fee: 90,
        },
        create: {
          id: "den_46e21897f64f4c3eaf99596f84d47e36",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_4442ea1380f04e6c8a95dff0ea2abba3",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
          fee: 90,
        },
        create: {
          id: "den_4442ea1380f04e6c8a95dff0ea2abba3",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
          fee: 90,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a5fa16ee55ad4d08957718425aa19f93",
        },
        update: {
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_4b9dd90153254e5da0a8bbcd924055da",
          fee: 90,
        },
        create: {
          id: "den_a5fa16ee55ad4d08957718425aa19f93",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          player_id: "ply_4b9dd90153254e5da0a8bbcd924055da",
          fee: 90,
        },
      });
      return 79;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function divEntriesUpsert_NewYearEve() {
    try {
      let divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_183ae3dd33954da59b29fcd5e6ae40f0",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_578834e04e5e4885bbae79229d8b96e8",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 80,
        },
        create: {
          id: "den_183ae3dd33954da59b29fcd5e6ae40f0",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_578834e04e5e4885bbae79229d8b96e8",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 80,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_198269b3a7e84208b25532a160f2be6d",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 60,
        },
        create: {
          id: "den_198269b3a7e84208b25532a160f2be6d",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 60,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_d303c754069a4857959a45718f84526b",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_578834e04e5e4885bbae79229d8b96e8",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          fee: 80,
        },
        create: {
          id: "den_d303c754069a4857959a45718f84526b",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_578834e04e5e4885bbae79229d8b96e8",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          fee: 80,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_25f8398426ad4105ab752e1ec0a32d02",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          fee: 60,
        },
        create: {
          id: "den_25f8398426ad4105ab752e1ec0a32d02",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          fee: 60,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_2b98116d990046a2ac032102ba42e3a3",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_578834e04e5e4885bbae79229d8b96e8",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          fee: 80,
        },
        create: {
          id: "den_2b98116d990046a2ac032102ba42e3a3",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_578834e04e5e4885bbae79229d8b96e8",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          fee: 80,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_f06b8a73a9894e058c17cc0a4fd012be",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          fee: 80,
        },
        create: {
          id: "den_f06b8a73a9894e058c17cc0a4fd012be",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          fee: 80,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_f406329dfc44497f9769ae515cb2a0db",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
          player_id: "ply_f57669391b4c4405a4a4e0f40284712f",
          fee: 80,
        },
        create: {
          id: "den_f406329dfc44497f9769ae515cb2a0db",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
          player_id: "ply_f57669391b4c4405a4a4e0f40284712f",
          fee: 80,
        },
      });
      divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_84dd57459e2340ab8808417719ae994e",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_578834e04e5e4885bbae79229d8b96e8",
          player_id: "ply_9fff21de787b4637beb65a1936967071",
          fee: 80,
        },
        create: {
          id: "den_84dd57459e2340ab8808417719ae994e",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_578834e04e5e4885bbae79229d8b96e8",
          player_id: "ply_9fff21de787b4637beb65a1936967071",
          fee: 80,
        },
      });

      return 8;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function divEntriesUpsert_ToDelete() {
    try {
      let divEntry = await prisma.div_Entry.upsert({
        where: {
          id: "den_a55c6cd27d1b482aa0ff248d5fb496ed",
        },
        update: {
          squad_id: "sqd_bb2de887bf274242af5d867476b029b8",
          div_id: "div_1f42042f9ef24029a0a2d48cc276a087",
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
          fee: 80,
        },
        create: {
          id: "den_a55c6cd27d1b482aa0ff248d5fb496ed",
          squad_id: "sqd_bb2de887bf274242af5d867476b029b8",
          div_id: "div_1f42042f9ef24029a0a2d48cc276a087",
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
          fee: 80,
        },
      });
      return 1;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  try {
    const gpCount = await divEntryUpsert_GoldPin();
    const ftCount = await divEntriesUpsert_FullTmnt();
    const nyCount = await divEntriesUpsert_NewYearEve();
    const delCount = await divEntriesUpsert_ToDelete();
    console.log(
      "Upserted DivEntries: ",
      gpCount + ftCount + nyCount + delCount,
    );
    // 4 + 61 + 8 + 1 = 74
    return gpCount + ftCount + delCount;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function potEntriesUpsert() {
  async function potEntryUpsert_GoldPin() {
    try {
      let potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_648e5b64809d441c99815929cf7c66e0",
        },
        update: {
          pot_id: "pot_b2a7b02d761b4f5ab5438be84f642c3b",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          fee: 20,
        },
        create: {
          id: "pen_648e5b64809d441c99815929cf7c66e0",
          pot_id: "pot_b2a7b02d761b4f5ab5438be84f642c3b",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_4aea7a841d464fb1b7b07c66a5b08cde",
        },
        update: {
          pot_id: "pot_b2a7b02d761b4f5ab5438be84f642c3b",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          fee: 20,
        },
        create: {
          id: "pen_4aea7a841d464fb1b7b07c66a5b08cde",
          pot_id: "pot_b2a7b02d761b4f5ab5438be84f642c3b",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_4d9729b59b844d448be85e4cb61ba47a",
        },
        update: {
          pot_id: "pot_b2a7b02d761b4f5ab5438be84f642c3b",
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          fee: 20,
        },
        create: {
          id: "pen_4d9729b59b844d448be85e4cb61ba47a",
          pot_id: "pot_b2a7b02d761b4f5ab5438be84f642c3b",
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_6bbbeae1989b4bdaa6880c873cbe02ba",
        },
        update: {
          pot_id: "pot_b2a7b02d761b4f5ab5438be84f642c3b",
          player_id: "ply_8b0fd8bbd9e34d34a7fa90b4111c6e40",
          fee: 20,
        },
        create: {
          id: "pen_6bbbeae1989b4bdaa6880c873cbe02ba",
          pot_id: "pot_b2a7b02d761b4f5ab5438be84f642c3b",
          player_id: "ply_8b0fd8bbd9e34d34a7fa90b4111c6e40",
          fee: 20,
        },
      });
      return 4;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function potEntryUpsert_FullTmnt() {
    try {
      let potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b0126ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b0126ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b0226ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b0226ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b0326ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b0326ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b0426ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b0426ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b0526ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b0526ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b0626ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b0626ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b0726ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b0726ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b0826ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b0826ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b0926ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b0926ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b1026ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b1026ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b1126ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b1126ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b1226ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b1226ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b1326ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b1326ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b1426ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b1426ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b1526ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b1526ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b1626ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b1626ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b1726ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b1726ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b1826ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b1826ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b1926ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b1926ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b2026ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b2026ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b2126ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b2126ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b2226ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b2226ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b2326ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b2326ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b2426ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b2426ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b2526ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b2526ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b2626ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b2626ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b2726ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b2726ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b2826ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b2826ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b2926ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b2926ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b3026ba58d3f4a7d950101a5674ce595",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_b3026ba58d3f4a7d950101a5674ce595",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          player_id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });

      /** last game */

      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_c5dd7ce6725d4db1be69e5ea11b63fe5",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_c5dd7ce6725d4db1be69e5ea11b63fe5",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b4961fa8c1654e309a196682689d38e9",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_b4961fa8c1654e309a196682689d38e9",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_12e42e6e28064cecb31aebdd241f1747",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_12e42e6e28064cecb31aebdd241f1747",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_731708348f774e7e96ae66494aaff8e8",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_731708348f774e7e96ae66494aaff8e8",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_343d4f799ee442258a15b503b9f0313e",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_343d4f799ee442258a15b503b9f0313e",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_67255e063e6f45dcad037053938aebfd",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_67255e063e6f45dcad037053938aebfd",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b0ea413c21424cc7a52d60e4dc268d5d",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_b0ea413c21424cc7a52d60e4dc268d5d",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_eace15ae5ee74080a63da4a3c101d880",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_eace15ae5ee74080a63da4a3c101d880",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });

      /** series */

      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_c5dd7ce6725d4db1be69e5ea11b63fe6",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c186",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_c5dd7ce6725d4db1be69e5ea11b63fe6",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c186",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b4961fa8c1654e309a196682689d38ef",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c186",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_b4961fa8c1654e309a196682689d38ef",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c186",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });

      /** lanes 29-40 players in div ...6f0a0b: pot_89fd8f787de942a1a92aaa2df3e7c187 (fee 20) */

      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_921e35cf399a46c1a7ae594dafddaeb1",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_921e35cf399a46c1a7ae594dafddaeb1",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_1ff8a1dd49f94f89997ef08b3ab0c1ea",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_1ff8a1dd49f94f89997ef08b3ab0c1ea",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_40df6c8553d342ada04e7b97f3b51a19",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_40df6c8553d342ada04e7b97f3b51a19",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_3d766233f59c4616ba3b8ea60ab72c48",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_3d766233f59c4616ba3b8ea60ab72c48",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_dfad99f14c644496818be002ef9fb876",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_dfad99f14c644496818be002ef9fb876",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_138a299f9e6e4a5883f2cfd22e57c30f",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_138a299f9e6e4a5883f2cfd22e57c30f",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_36c0e6be5010417ea4108f7af4434b98",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_36c0e6be5010417ea4108f7af4434b98",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_becccbc05a56407291cad86a8f68905b",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_becccbc05a56407291cad86a8f68905b",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_cefa651c97f647fc91d88a2b1c186f7d",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_cefa651c97f647fc91d88a2b1c186f7d",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_e33815fbcba341e4ba9044ad9a8e7471",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_e33815fbcba341e4ba9044ad9a8e7471",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_a845178775eb4fee8d9232adcc1081d7",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
          fee: 20,
        },
        create: {
          id: "pen_a845178775eb4fee8d9232adcc1081d7",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_232525310e174d2ab69b4bd2b9ee1406",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_232525310e174d2ab69b4bd2b9ee1406",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_13bb4901800b466aa64cbe0c5d720693",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_13bb4901800b466aa64cbe0c5d720693",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_d7c424ccb4314be8b46594f6d6066d46",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_d7c424ccb4314be8b46594f6d6066d46",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_cb84619bfcb14195978651faf89ba356",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_cb84619bfcb14195978651faf89ba356",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_e7ae1084af8345a68b05caed448fd996",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_e7ae1084af8345a68b05caed448fd996",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_91b58fe36d8c411f87050111af1f07a6",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_91b58fe36d8c411f87050111af1f07a6",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_f0cefe07336b4d0c8eb00600d10a6b72",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
        create: {
          id: "pen_f0cefe07336b4d0c8eb00600d10a6b72",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
          fee: 20,
        },
      });

      /** lanes 29-40 players in div ...6f0a0b: pot_aa5268ed78ad4a1599675b6a85d193b2 (fee 10) */

      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_1aae5be349cc43b9a741d6ac21dde6ec",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_1aae5be349cc43b9a741d6ac21dde6ec",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_7c97659e15534dcba3f43211ac550339",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_7c97659e15534dcba3f43211ac550339",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_00575ee372564a70b032964b626137c8",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_00575ee372564a70b032964b626137c8",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_d962a406314e40e5b9b29f7dc6ad1f21",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_d962a406314e40e5b9b29f7dc6ad1f21",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_bb80c00b827f4e50b321facd031e5d97",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_bb80c00b827f4e50b321facd031e5d97",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_290fedc1c7cd46faab40815e30c97cc6",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_290fedc1c7cd46faab40815e30c97cc6",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_ed7190ecc0744a488c87e58588e6afe1",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_ed7190ecc0744a488c87e58588e6afe1",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_01f555681ec6423bb021253e3611fc1b",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_01f555681ec6423bb021253e3611fc1b",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_e83d55e2557d49899028360d8b067c77",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_e83d55e2557d49899028360d8b067c77",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_29743295b40b476f97fba42334b12f15",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_29743295b40b476f97fba42334b12f15",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_0c53d33259624efcb8712ba0a9ce7e4c",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
          fee: 10,
        },
        create: {
          id: "pen_0c53d33259624efcb8712ba0a9ce7e4c",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_9f22328c8e8f490e922e48c3ef004ac6",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_9f22328c8e8f490e922e48c3ef004ac6",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_89ec92a7951d4b2783b08d19c0bd778a",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_89ec92a7951d4b2783b08d19c0bd778a",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_c3aa6e32ed1a49ad84f8bd3a77c9b7c9",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_c3aa6e32ed1a49ad84f8bd3a77c9b7c9",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_3810ce99dab04885a4411a0e63867c6b",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_3810ce99dab04885a4411a0e63867c6b",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_3633cfe40b874e2d97be821e0783e255",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_3633cfe40b874e2d97be821e0783e255",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_26f52cab270d474bb20bc756f0e088f6",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_26f52cab270d474bb20bc756f0e088f6",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_76bc336ba023461b8022fc6d5e5fd27d",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
        create: {
          id: "pen_76bc336ba023461b8022fc6d5e5fd27d",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
          fee: 10,
        },
      });

      /** lanes 21-28 players (positions A,B,D,E) in div ...6f0a0b: pot_89fd8f787de942a1a92aaa2df3e7c187 (fee 20) */

      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_75d1a204f4184477b337fc5993ab3d24",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
          fee: 20,
        },
        create: {
          id: "pen_75d1a204f4184477b337fc5993ab3d24",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_88d4945a28fc463aa8600d429ff67993",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
          fee: 20,
        },
        create: {
          id: "pen_88d4945a28fc463aa8600d429ff67993",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_5c9026d6f9624c25896b9ae202ef5fd3",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
          fee: 20,
        },
        create: {
          id: "pen_5c9026d6f9624c25896b9ae202ef5fd3",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_3a184e833ba44146859e17550580719a",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
          fee: 20,
        },
        create: {
          id: "pen_3a184e833ba44146859e17550580719a",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_43f6f2f1a04d4ffcbac73a85423e5356",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_1769199259424c6da78ebd6909da44d6",
          fee: 20,
        },
        create: {
          id: "pen_43f6f2f1a04d4ffcbac73a85423e5356",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_1769199259424c6da78ebd6909da44d6",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_b8aa9c176d6e430b80d3237ef0b9cfb7",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
          fee: 20,
        },
        create: {
          id: "pen_b8aa9c176d6e430b80d3237ef0b9cfb7",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_40555ec084954b12b7397686d8244a8e",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
          fee: 20,
        },
        create: {
          id: "pen_40555ec084954b12b7397686d8244a8e",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_3ec3afe1f3824421880a88e0bd5721bf",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
          fee: 20,
        },
        create: {
          id: "pen_3ec3afe1f3824421880a88e0bd5721bf",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_a6cdcb6af5224909a3ee2a4d0e5a80d0",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_143e2f631ca54357a90f9e3a837465be",
          fee: 20,
        },
        create: {
          id: "pen_a6cdcb6af5224909a3ee2a4d0e5a80d0",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_143e2f631ca54357a90f9e3a837465be",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_952c5f5fce4b4131b1b3aa60b30ed228",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_95a0bbfcee284c91952482fb73b26643",
          fee: 20,
        },
        create: {
          id: "pen_952c5f5fce4b4131b1b3aa60b30ed228",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_95a0bbfcee284c91952482fb73b26643",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_04b82a9b57a64074a19c552e1d6c19cc",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
          fee: 20,
        },
        create: {
          id: "pen_04b82a9b57a64074a19c552e1d6c19cc",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_32911cee9e66481baf6dabf1a615d2d2",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
          fee: 20,
        },
        create: {
          id: "pen_32911cee9e66481baf6dabf1a615d2d2",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_5016dca8174949a4ab92c6eca406172a",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_f341276ce60540b9abaa3e376fca4610",
          fee: 20,
        },
        create: {
          id: "pen_5016dca8174949a4ab92c6eca406172a",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_f341276ce60540b9abaa3e376fca4610",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_3e62a6db1d0a4be4a609ae987ae7e551",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_84a7f01c3d9840738737be028fd63138",
          fee: 20,
        },
        create: {
          id: "pen_3e62a6db1d0a4be4a609ae987ae7e551",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_84a7f01c3d9840738737be028fd63138",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_d2edf64cc0064411ac480ef90ae8bfe4",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
          fee: 20,
        },
        create: {
          id: "pen_d2edf64cc0064411ac480ef90ae8bfe4",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_153613e951cb47e787cad2a063ff4292",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
          fee: 20,
        },
        create: {
          id: "pen_153613e951cb47e787cad2a063ff4292",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
          fee: 20,
        },
      });

      /** lanes 21-28 players (positions A,B,D,E) in div ...6f0a0b: pot_aa5268ed78ad4a1599675b6a85d193b2 (fee 10) */

      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_ba20f33d9d314c17a1f199d305f22954",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
          fee: 10,
        },
        create: {
          id: "pen_ba20f33d9d314c17a1f199d305f22954",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_1965c83357fd4234b9746246493b12a5",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
          fee: 10,
        },
        create: {
          id: "pen_1965c83357fd4234b9746246493b12a5",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_3981e54dc8af449d9fb31e3edc112889",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
          fee: 10,
        },
        create: {
          id: "pen_3981e54dc8af449d9fb31e3edc112889",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_6562bbe506a94168b08c1b5a386b1b94",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
          fee: 10,
        },
        create: {
          id: "pen_6562bbe506a94168b08c1b5a386b1b94",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_4d87c179749e4bd7b5d132325b4b4196",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_1769199259424c6da78ebd6909da44d6",
          fee: 10,
        },
        create: {
          id: "pen_4d87c179749e4bd7b5d132325b4b4196",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_1769199259424c6da78ebd6909da44d6",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_391a3dcd1ba74d35b6976eaa0b4c194f",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
          fee: 10,
        },
        create: {
          id: "pen_391a3dcd1ba74d35b6976eaa0b4c194f",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_57a5e8981ca14ffb882290e070d67949",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
          fee: 10,
        },
        create: {
          id: "pen_57a5e8981ca14ffb882290e070d67949",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_e9225d7a7b9340c4983efee87a9c79ed",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
          fee: 10,
        },
        create: {
          id: "pen_e9225d7a7b9340c4983efee87a9c79ed",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_4bc71029f6d54474adaf4b4d6596fda6",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_143e2f631ca54357a90f9e3a837465be",
          fee: 10,
        },
        create: {
          id: "pen_4bc71029f6d54474adaf4b4d6596fda6",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_143e2f631ca54357a90f9e3a837465be",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_a55ab564bec4425cac927e33ed762806",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_95a0bbfcee284c91952482fb73b26643",
          fee: 10,
        },
        create: {
          id: "pen_a55ab564bec4425cac927e33ed762806",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_95a0bbfcee284c91952482fb73b26643",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_5b951cc64dd648d4a4767dae1976d4fb",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
          fee: 10,
        },
        create: {
          id: "pen_5b951cc64dd648d4a4767dae1976d4fb",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_30f136629bc1464c91b00a2a1a044a98",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
          fee: 10,
        },
        create: {
          id: "pen_30f136629bc1464c91b00a2a1a044a98",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_9ce0ee3b1e0646cdb652e6f120ca0eae",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_f341276ce60540b9abaa3e376fca4610",
          fee: 10,
        },
        create: {
          id: "pen_9ce0ee3b1e0646cdb652e6f120ca0eae",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_f341276ce60540b9abaa3e376fca4610",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_a36f12c367b04081a9c06dfb4fabfe1d",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_84a7f01c3d9840738737be028fd63138",
          fee: 10,
        },
        create: {
          id: "pen_a36f12c367b04081a9c06dfb4fabfe1d",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_84a7f01c3d9840738737be028fd63138",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_49513915210b484f9314843dd60806da",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
          fee: 10,
        },
        create: {
          id: "pen_49513915210b484f9314843dd60806da",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_f2e4d235511f414a956838ecb5e6e7f9",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
          fee: 10,
        },
        create: {
          id: "pen_f2e4d235511f414a956838ecb5e6e7f9",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
          fee: 10,
        },
      });
      return 109;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function potEntryUpsert_NewYear() {
    try {
      let potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_f0122807d8e5414aa905aaa4d0d0552c",
        },
        update: {
          pot_id: "pot_791fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 20,
        },
        create: {
          id: "pen_f0122807d8e5414aa905aaa4d0d0552c",
          pot_id: "pot_791fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_f0222807d8e5414aa905aaa4d0d0552c",
        },
        update: {
          pot_id: "pot_781fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 10,
        },
        create: {
          id: "pen_f0222807d8e5414aa905aaa4d0d0552c",
          pot_id: "pot_781fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_f0322807d8e5414aa905aaa4d0d0552c",
        },
        update: {
          pot_id: "pot_771fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 20,
        },
        create: {
          id: "pen_f0322807d8e5414aa905aaa4d0d0552c",
          pot_id: "pot_771fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_f0422807d8e5414aa905aaa4d0d0552c",
        },
        update: {
          pot_id: "pot_761fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 10,
        },
        create: {
          id: "pen_f0422807d8e5414aa905aaa4d0d0552c",
          pot_id: "pot_761fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_f0522807d8e5414aa905aaa4d0d0552c",
        },
        update: {
          pot_id: "pot_791fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          fee: 20,
        },
        create: {
          id: "pen_f0522807d8e5414aa905aaa4d0d0552c",
          pot_id: "pot_791fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_f0622807d8e5414aa905aaa4d0d0552c",
        },
        update: {
          pot_id: "pot_781fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          fee: 10,
        },
        create: {
          id: "pen_f0622807d8e5414aa905aaa4d0d0552c",
          pot_id: "pot_781fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          fee: 10,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_f0722807d8e5414aa905aaa4d0d0552c",
        },
        update: {
          pot_id: "pot_771fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_f57669391b4c4405a4a4e0f40284712f",
          fee: 20,
        },
        create: {
          id: "pen_f0722807d8e5414aa905aaa4d0d0552c",
          pot_id: "pot_771fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_f57669391b4c4405a4a4e0f40284712f",
          fee: 20,
        },
      });
      potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_f0822807d8e5414aa905aaa4d0d0552c",
        },
        update: {
          pot_id: "pot_761fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_f57669391b4c4405a4a4e0f40284712f",
          fee: 10,
        },
        create: {
          id: "pen_f0822807d8e5414aa905aaa4d0d0552c",
          pot_id: "pot_761fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_f57669391b4c4405a4a4e0f40284712f",
          fee: 10,
        },
      });

      return 8;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function potEntryUpsert_ToDelete() {
    try {
      let potEntry = await prisma.pot_Entry.upsert({
        where: {
          id: "pen_8c8b607b7ebb4e84a0753307afce256e",
        },
        update: {
          pot_id: "pot_791fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
          fee: 20,
        },
        create: {
          id: "pen_8c8b607b7ebb4e84a0753307afce256e",
          pot_id: "pot_791fb6d8a9a04cb4b3372e212da2a3b0",
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
          fee: 20,
        },
      });
      return 1;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  try {
    const gpCount = await potEntryUpsert_GoldPin();
    const ftCount = await potEntryUpsert_FullTmnt();
    const nyCount = await potEntryUpsert_NewYear();
    const delCount = await potEntryUpsert_ToDelete();
    console.log(
      "Upserted potEntries: ",
      gpCount + ftCount + nyCount + delCount,
    );
    // 4 + 109 + 8 + 1 = 122
    return gpCount + ftCount + nyCount + delCount;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function brktEntriesUpsert() {
  async function brktEntryUpsert_GoldPin() {
    try {
      let brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_bc4c581d7b1c4fc99dbdbd46f4f7210a",
        },
        update: {
          brkt_id: "brk_5109b54c2cc44ff9a3721de42c80c8c1",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          num_brackets: 8,
        },
        create: {
          id: "ben_bc4c581d7b1c4fc99dbdbd46f4f7210a",
          brkt_id: "brk_5109b54c2cc44ff9a3721de42c80c8c1",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          num_brackets: 8,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_8f039ee00dfa445c9e3aee0ca9a6391b",
        },
        update: {
          brkt_id: "brk_6ede2512c7d4409ca7b055505990a499",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          num_brackets: 8,
        },
        create: {
          id: "ben_8f039ee00dfa445c9e3aee0ca9a6391b",
          brkt_id: "brk_6ede2512c7d4409ca7b055505990a499",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          num_brackets: 8,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_2291bb31e72b4dc6b6fe9e76d135493d",
        },
        update: {
          brkt_id: "brk_5109b54c2cc44ff9a3721de42c80c8c1",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          num_brackets: 8,
        },
        create: {
          id: "ben_2291bb31e72b4dc6b6fe9e76d135493d",
          brkt_id: "brk_5109b54c2cc44ff9a3721de42c80c8c1",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          num_brackets: 8,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_0a6938d0a5b94dd789bd3b8663d1ee53",
        },
        update: {
          brkt_id: "brk_6ede2512c7d4409ca7b055505990a499",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          num_brackets: 8,
        },
        create: {
          id: "ben_0a6938d0a5b94dd789bd3b8663d1ee53",
          brkt_id: "brk_6ede2512c7d4409ca7b055505990a499",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          num_brackets: 8,
        },
      });

      return 4;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function brktEntryUpsert_FullTmnt() {
    try {
      let brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c0126ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 10,
        },
        create: {
          id: "ben_c0126ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 10,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c0226ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 10,
        },
        create: {
          id: "ben_c0226ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 10,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c0326ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 8,
        },
        create: {
          id: "ben_c0326ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 8,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c0426ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 8,
        },
        create: {
          id: "ben_c0426ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 8,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c0526ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_c0526ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c0626ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_c0626ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c0726ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 7,
        },
        create: {
          id: "ben_c0726ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 7,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c0826ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 7,
        },
        create: {
          id: "ben_c0826ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 7,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c0926ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_c0926ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c1026ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_c1026ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c1126ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 4,
        },
        create: {
          id: "ben_c1126ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 4,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c1226ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 4,
        },
        create: {
          id: "ben_c1226ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 4,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c1326ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_c1326ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c1426ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_c1426ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c1526ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
        create: {
          id: "ben_c1526ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c1626ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
        create: {
          id: "ben_c1626ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c1726ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_c1726ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c1826ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_c1826ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c1926ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 3,
        },
        create: {
          id: "ben_c1926ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 3,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c2026ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 3,
        },
        create: {
          id: "ben_c2026ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 3,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c2126ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 21,
        },
        create: {
          id: "ben_c2126ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 21,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c2226ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 21,
        },
        create: {
          id: "ben_c2226ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 21,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c2326ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 2,
        },
        create: {
          id: "ben_c2326ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 2,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c2426ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 2,
        },
        create: {
          id: "ben_c2426ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 2,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c2526ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_c2526ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c2626ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_c2626ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c2726ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
        create: {
          id: "ben_c2726ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c2826ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
        create: {
          id: "ben_c2826ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c2926ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 3,
        },
        create: {
          id: "ben_c2926ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 3,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c3026ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 3,
        },
        create: {
          id: "ben_c3026ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 3,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c3126ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 7,
        },
        create: {
          id: "ben_c3126ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 7,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c3226ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 7,
        },
        create: {
          id: "ben_c3226ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 7,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c3326ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 4,
        },
        create: {
          id: "ben_c3326ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 4,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c3426ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 4,
        },
        create: {
          id: "ben_c3426ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 4,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c3526ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
        create: {
          id: "ben_c3526ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c3626ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
        create: {
          id: "ben_c3626ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c3726ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_c3726ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c3826ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_c3826ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c3926ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 2,
        },
        create: {
          id: "ben_c3926ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 2,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c4026ba58d3f4a7d950101a5674ce595",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 2,
        },
        create: {
          id: "ben_c4026ba58d3f4a7d950101a5674ce595",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 2,
        },
      });

      /** lanes 29-40 players in div ...6f0a0b, same num_brackets as brk ...77e0 */

      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_f29eae78a0044866b6a796e6b8ed4e93",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 10,
        },
        create: {
          id: "ben_f29eae78a0044866b6a796e6b8ed4e93",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 10,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_b439027ea85d44b49b9819e769ba5049",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 10,
        },
        create: {
          id: "ben_b439027ea85d44b49b9819e769ba5049",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 10,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_2b14e5367de64582ab8c6574111c4dc1",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 8,
        },
        create: {
          id: "ben_2b14e5367de64582ab8c6574111c4dc1",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 8,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_73d07526b6924dcbb8adc53b55c19af7",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 8,
        },
        create: {
          id: "ben_73d07526b6924dcbb8adc53b55c19af7",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 8,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_0c16ca2602944d18942095a7ff16ef17",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_0c16ca2602944d18942095a7ff16ef17",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_596d0bc4772c42ebb71b92bf2ce67444",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_596d0bc4772c42ebb71b92bf2ce67444",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_7e4bd1ae94804be992295737601c778b",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 7,
        },
        create: {
          id: "ben_7e4bd1ae94804be992295737601c778b",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 7,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_822f70c707084f7090e66ad65b2b1618",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 7,
        },
        create: {
          id: "ben_822f70c707084f7090e66ad65b2b1618",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 7,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_f61d7c8a66a94267902087ad05da90f9",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_f61d7c8a66a94267902087ad05da90f9",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_00b87c628159453381889fdc16bd78bb",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_00b87c628159453381889fdc16bd78bb",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_710d6854aa574d8e8bc0f83576630488",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 4,
        },
        create: {
          id: "ben_710d6854aa574d8e8bc0f83576630488",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 4,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_2b3ad99731154cce9e7413f52d66ac5e",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 4,
        },
        create: {
          id: "ben_2b3ad99731154cce9e7413f52d66ac5e",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 4,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_a8943691385b4d1b8e47d32c7938c009",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_a8943691385b4d1b8e47d32c7938c009",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_cbb565c72015475ca922506b7529e926",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_cbb565c72015475ca922506b7529e926",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_4cacaec8b89240c08c9ac9ee03156018",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
        create: {
          id: "ben_4cacaec8b89240c08c9ac9ee03156018",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_0e279b46b2374d9ba12d0fba17577cb0",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
        create: {
          id: "ben_0e279b46b2374d9ba12d0fba17577cb0",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_667a875aae7344a48ceed43cb9f50a57",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_667a875aae7344a48ceed43cb9f50a57",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_f1779aa31ddf4338977debf67fb0c375",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_f1779aa31ddf4338977debf67fb0c375",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_f28a71b1c311403fac8db90bfec50b6d",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 4,
        },
        create: {
          id: "ben_f28a71b1c311403fac8db90bfec50b6d",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 4,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_77b6c22eb4524cbfae3d888900e456ac",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 4,
        },
        create: {
          id: "ben_77b6c22eb4524cbfae3d888900e456ac",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 4,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_db752f2d66744957b1375f3458850318",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_db752f2d66744957b1375f3458850318",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_b3de48d9a68e4e63ac3b584cefe5a783",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
        create: {
          id: "ben_b3de48d9a68e4e63ac3b584cefe5a783",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_8b6b7a613ba144aeb7176fde205135b1",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
        create: {
          id: "ben_8b6b7a613ba144aeb7176fde205135b1",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_4d591303cf3149d9acbac13f66c59260",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
        create: {
          id: "ben_4d591303cf3149d9acbac13f66c59260",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
          num_brackets: 9,
        },
      });

      /** lanes 21-28 players (positions A,B,C,D) in div ...6f0a0b, random num_brackets 4-8 */

      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_0583a0fc42e64208823976ebecd94683",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
          num_brackets: 7,
        },
        create: {
          id: "ben_0583a0fc42e64208823976ebecd94683",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
          num_brackets: 7,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_c770215b92b541ecacced63fdc895dc7",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
          num_brackets: 7,
        },
        create: {
          id: "ben_c770215b92b541ecacced63fdc895dc7",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
          num_brackets: 7,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_692f72a572fe4595ad0f91a19ee4fef0",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
          num_brackets: 5,
        },
        create: {
          id: "ben_692f72a572fe4595ad0f91a19ee4fef0",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
          num_brackets: 5,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_ba0f2ed224994b46957f05fb152ec52f",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
          num_brackets: 5,
        },
        create: {
          id: "ben_ba0f2ed224994b46957f05fb152ec52f",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
          num_brackets: 5,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_674f0585744a4ea7ae0709c2035d0b75",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
          num_brackets: 4,
        },
        create: {
          id: "ben_674f0585744a4ea7ae0709c2035d0b75",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
          num_brackets: 4,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_50f1fe849c62461eb32f3cdfcfbd83e7",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
          num_brackets: 4,
        },
        create: {
          id: "ben_50f1fe849c62461eb32f3cdfcfbd83e7",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
          num_brackets: 4,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_49f8f5259447448593811d66ac3d0b70",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
          num_brackets: 5,
        },
        create: {
          id: "ben_49f8f5259447448593811d66ac3d0b70",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
          num_brackets: 5,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_ab24e8e8a9c44e6581cb8c6ebedd722d",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
          num_brackets: 5,
        },
        create: {
          id: "ben_ab24e8e8a9c44e6581cb8c6ebedd722d",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
          num_brackets: 5,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_577403870554499abbfa5197963c0034",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_1769199259424c6da78ebd6909da44d6",
          num_brackets: 5,
        },
        create: {
          id: "ben_577403870554499abbfa5197963c0034",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_1769199259424c6da78ebd6909da44d6",
          num_brackets: 5,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_946ed651963b48b9b27abe8247ca866e",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_1769199259424c6da78ebd6909da44d6",
          num_brackets: 5,
        },
        create: {
          id: "ben_946ed651963b48b9b27abe8247ca866e",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_1769199259424c6da78ebd6909da44d6",
          num_brackets: 5,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_480043d7320c4530bc381259e281ecc1",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
          num_brackets: 5,
        },
        create: {
          id: "ben_480043d7320c4530bc381259e281ecc1",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
          num_brackets: 5,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_d39690b95c13426887b26edf72e4755f",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
          num_brackets: 5,
        },
        create: {
          id: "ben_d39690b95c13426887b26edf72e4755f",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
          num_brackets: 5,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_5b2b6e97608746aabb382928bbb7351e",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_b7c5399a9313464c8332f095146825e7",
          num_brackets: 4,
        },
        create: {
          id: "ben_5b2b6e97608746aabb382928bbb7351e",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_b7c5399a9313464c8332f095146825e7",
          num_brackets: 4,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_3747e46ae0634df8934eed5e69e39109",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_b7c5399a9313464c8332f095146825e7",
          num_brackets: 4,
        },
        create: {
          id: "ben_3747e46ae0634df8934eed5e69e39109",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_b7c5399a9313464c8332f095146825e7",
          num_brackets: 4,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_560d3e55080a4b47bfc5ee488c755345",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
          num_brackets: 8,
        },
        create: {
          id: "ben_560d3e55080a4b47bfc5ee488c755345",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
          num_brackets: 8,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_9fedc9620d244d3c8cb6f732f7dd6a97",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
          num_brackets: 8,
        },
        create: {
          id: "ben_9fedc9620d244d3c8cb6f732f7dd6a97",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
          num_brackets: 8,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_758b2375c811446eb35a4e53419884f8",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_143e2f631ca54357a90f9e3a837465be",
          num_brackets: 8,
        },
        create: {
          id: "ben_758b2375c811446eb35a4e53419884f8",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_143e2f631ca54357a90f9e3a837465be",
          num_brackets: 8,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_5625176731ae452ab8ce57f4f0474932",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_143e2f631ca54357a90f9e3a837465be",
          num_brackets: 8,
        },
        create: {
          id: "ben_5625176731ae452ab8ce57f4f0474932",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_143e2f631ca54357a90f9e3a837465be",
          num_brackets: 8,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_fb0354f96eee48a39585a3e7007c9289",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_95a0bbfcee284c91952482fb73b26643",
          num_brackets: 6,
        },
        create: {
          id: "ben_fb0354f96eee48a39585a3e7007c9289",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_95a0bbfcee284c91952482fb73b26643",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_a77145bff26b4d7c9630da7c3c1de4d2",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_95a0bbfcee284c91952482fb73b26643",
          num_brackets: 6,
        },
        create: {
          id: "ben_a77145bff26b4d7c9630da7c3c1de4d2",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_95a0bbfcee284c91952482fb73b26643",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_695fbabf1b124bc3ae023f29bfc4c6ae",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
          num_brackets: 6,
        },
        create: {
          id: "ben_695fbabf1b124bc3ae023f29bfc4c6ae",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_355b4b7cc14f40f7a7e570e31b22793f",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
          num_brackets: 6,
        },
        create: {
          id: "ben_355b4b7cc14f40f7a7e570e31b22793f",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_affedbf7dfbf427396c1e59f2cd33aef",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
          num_brackets: 7,
        },
        create: {
          id: "ben_affedbf7dfbf427396c1e59f2cd33aef",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
          num_brackets: 7,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_250cd4f9c9134da09c91702eb7439e33",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
          num_brackets: 7,
        },
        create: {
          id: "ben_250cd4f9c9134da09c91702eb7439e33",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
          num_brackets: 7,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_9b33ee6963cd40bd950cf298d949ed79",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_f341276ce60540b9abaa3e376fca4610",
          num_brackets: 6,
        },
        create: {
          id: "ben_9b33ee6963cd40bd950cf298d949ed79",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_f341276ce60540b9abaa3e376fca4610",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_4de8dab85eee471a88e153e0a223a6b4",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_f341276ce60540b9abaa3e376fca4610",
          num_brackets: 6,
        },
        create: {
          id: "ben_4de8dab85eee471a88e153e0a223a6b4",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_f341276ce60540b9abaa3e376fca4610",
          num_brackets: 6,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_beabaf87667d466c924c6166a0fb4ae2",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_84a7f01c3d9840738737be028fd63138",
          num_brackets: 4,
        },
        create: {
          id: "ben_beabaf87667d466c924c6166a0fb4ae2",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_84a7f01c3d9840738737be028fd63138",
          num_brackets: 4,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_71e9df0b08cd4abbbe4b5eaa90341faf",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_84a7f01c3d9840738737be028fd63138",
          num_brackets: 4,
        },
        create: {
          id: "ben_71e9df0b08cd4abbbe4b5eaa90341faf",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_84a7f01c3d9840738737be028fd63138",
          num_brackets: 4,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_e5449f8b23b944339a625fc2492d2402",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
          num_brackets: 8,
        },
        create: {
          id: "ben_e5449f8b23b944339a625fc2492d2402",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
          num_brackets: 8,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_40faca89f64a4b73ad81aad945010e74",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
          num_brackets: 8,
        },
        create: {
          id: "ben_40faca89f64a4b73ad81aad945010e74",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
          num_brackets: 8,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_d60186d1e31a4db4b21afe84e8396c0d",
        },
        update: {
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
          num_brackets: 5,
        },
        create: {
          id: "ben_d60186d1e31a4db4b21afe84e8396c0d",
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
          num_brackets: 5,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_fcaab3c3c5544325b659585544823710",
        },
        update: {
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
          num_brackets: 5,
        },
        create: {
          id: "ben_fcaab3c3c5544325b659585544823710",
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
          num_brackets: 5,
        },
      });
      return 96;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function brktEntryUpsert_NewYearsEve() {
    try {
      let brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_3a1eb5eef01d449eb444bfdf6b7d9035",
        },
        update: {
          brkt_id: "brk_d017ea07dbc6453a8a705f4bb7599ed4",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          num_brackets: 10,
        },
        create: {
          id: "ben_3a1eb5eef01d449eb444bfdf6b7d9035",
          brkt_id: "brk_d017ea07dbc6453a8a705f4bb7599ed4",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          num_brackets: 10,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_3a2eb5eef01d449eb444bfdf6b7d9035",
        },
        update: {
          brkt_id: "brk_d027ea07dbc6453a8a705f4bb7599ed4",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          num_brackets: 10,
        },
        create: {
          id: "ben_3a2eb5eef01d449eb444bfdf6b7d9035",
          brkt_id: "brk_d027ea07dbc6453a8a705f4bb7599ed4",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          num_brackets: 10,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_3a3eb5eef01d449eb444bfdf6b7d9035",
        },
        update: {
          brkt_id: "brk_d037ea07dbc6453a8a705f4bb7599ed4",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          num_brackets: 10,
        },
        create: {
          id: "ben_3a3eb5eef01d449eb444bfdf6b7d9035",
          brkt_id: "brk_d037ea07dbc6453a8a705f4bb7599ed4",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          num_brackets: 10,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_3a4eb5eef01d449eb444bfdf6b7d9035",
        },
        update: {
          brkt_id: "brk_d047ea07dbc6453a8a705f4bb7599ed4",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          num_brackets: 10,
        },
        create: {
          id: "ben_3a4eb5eef01d449eb444bfdf6b7d9035",
          brkt_id: "brk_d047ea07dbc6453a8a705f4bb7599ed4",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          num_brackets: 10,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_3a5eb5eef01d449eb444bfdf6b7d9035",
        },
        update: {
          brkt_id: "brk_d017ea07dbc6453a8a705f4bb7599ed4",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          num_brackets: 8,
        },
        create: {
          id: "ben_3a5eb5eef01d449eb444bfdf6b7d9035",
          brkt_id: "brk_d017ea07dbc6453a8a705f4bb7599ed4",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          num_brackets: 8,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_3a6eb5eef01d449eb444bfdf6b7d9035",
        },
        update: {
          brkt_id: "brk_d027ea07dbc6453a8a705f4bb7599ed4",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          num_brackets: 8,
        },
        create: {
          id: "ben_3a6eb5eef01d449eb444bfdf6b7d9035",
          brkt_id: "brk_d027ea07dbc6453a8a705f4bb7599ed4",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          num_brackets: 8,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_3a7eb5eef01d449eb444bfdf6b7d9035",
        },
        update: {
          brkt_id: "brk_d037ea07dbc6453a8a705f4bb7599ed4",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          num_brackets: 4,
        },
        create: {
          id: "ben_3a7eb5eef01d449eb444bfdf6b7d9035",
          brkt_id: "brk_d037ea07dbc6453a8a705f4bb7599ed4",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          num_brackets: 4,
        },
      });
      brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_3a8eb5eef01d449eb444bfdf6b7d9035",
        },
        update: {
          brkt_id: "brk_d047ea07dbc6453a8a705f4bb7599ed4",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          num_brackets: 4,
        },
        create: {
          id: "ben_3a8eb5eef01d449eb444bfdf6b7d9035",
          brkt_id: "brk_d047ea07dbc6453a8a705f4bb7599ed4",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          num_brackets: 4,
        },
      });

      return 8;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function brktEntryUpsert_ToDelete() {
    try {
      let brktEntry = await prisma.brkt_Entry.upsert({
        where: {
          id: "ben_093a0902e01e46dbbe9f111acefc17da",
        },
        update: {
          brkt_id: "brk_12344698f47e4d64935547923e2bdbfb",
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
          num_brackets: 8,
        },
        create: {
          id: "ben_093a0902e01e46dbbe9f111acefc17da",
          brkt_id: "brk_12344698f47e4d64935547923e2bdbfb",
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
          num_brackets: 8,
        },
      });
      return 1;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  try {
    const gpCount = await brktEntryUpsert_GoldPin();
    const ftCount = await brktEntryUpsert_FullTmnt();
    const nyCount = await brktEntryUpsert_NewYearsEve();
    const delCount = await brktEntryUpsert_ToDelete();

    console.log(
      "Upserted brktEntries: ",
      gpCount + ftCount + nyCount + delCount,
    );
    // 4 + 96 + 8 + 1 = 109
    return gpCount + ftCount + nyCount + delCount;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function oneBrktsUpset() {
  async function oneBrktsUpset_GoldPin() {
    try {
      let oneBrkt = await prisma.one_Brkt.upsert({
        where: {
          id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
        },
        update: {
          brkt_id: "brk_5109b54c2cc44ff9a3721de42c80c8c1",
          bindex: 0,
        },
        create: {
          id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
          brkt_id: "brk_5109b54c2cc44ff9a3721de42c80c8c1",
          bindex: 0,
        },
      });
      oneBrkt = await prisma.one_Brkt.upsert({
        where: {
          id: "obk_5423c16d58a948748f32c7c72c632297",
        },
        update: {
          brkt_id: "brk_5109b54c2cc44ff9a3721de42c80c8c1",
          bindex: 1,
        },
        create: {
          id: "obk_5423c16d58a948748f32c7c72c632297",
          brkt_id: "brk_5109b54c2cc44ff9a3721de42c80c8c1",
          bindex: 1,
        },
      });
      oneBrkt = await prisma.one_Brkt.upsert({
        where: {
          id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
        },
        update: {
          brkt_id: "brk_6ede2512c7d4409ca7b055505990a499",
          bindex: 0,
        },
        create: {
          id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
          brkt_id: "brk_6ede2512c7d4409ca7b055505990a499",
          bindex: 0,
        },
      });
      oneBrkt = await prisma.one_Brkt.upsert({
        where: {
          id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
        },
        update: {
          brkt_id: "brk_6ede2512c7d4409ca7b055505990a499",
          bindex: 1,
        },
        create: {
          id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
          brkt_id: "brk_6ede2512c7d4409ca7b055505990a499",
          bindex: 1,
        },
      });

      return 4;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function oneBrktsUpset_NewYearsEve() {
    try {
      let oneBrkt = await prisma.one_Brkt.upsert({
        where: {
          id: "obk_103f595981364b77af163624528bdfda",
        },
        update: {
          brkt_id: "brk_d017ea07dbc6453a8a705f4bb7599ed4",
          bindex: 0,
        },
        create: {
          id: "obk_103f595981364b77af163624528bdfda",
          brkt_id: "brk_d017ea07dbc6453a8a705f4bb7599ed4",
          bindex: 0,
        },
      });
      oneBrkt = await prisma.one_Brkt.upsert({
        where: {
          id: "obk_6d6b6dd2e83242ac96b5a9298e21ae66",
        },
        update: {
          brkt_id: "brk_d017ea07dbc6453a8a705f4bb7599ed4",
          bindex: 1,
        },
        create: {
          id: "obk_6d6b6dd2e83242ac96b5a9298e21ae66",
          brkt_id: "brk_d017ea07dbc6453a8a705f4bb7599ed4",
          bindex: 1,
        },
      });
      oneBrkt = await prisma.one_Brkt.upsert({
        where: {
          id: "obk_46083c6d758f4166ad0f7647da1689fb",
        },
        update: {
          brkt_id: "brk_d027ea07dbc6453a8a705f4bb7599ed4",
          bindex: 0,
        },
        create: {
          id: "obk_46083c6d758f4166ad0f7647da1689fb",
          brkt_id: "brk_d027ea07dbc6453a8a705f4bb7599ed4",
          bindex: 0,
        },
      });
      oneBrkt = await prisma.one_Brkt.upsert({
        where: {
          id: "obk_1c6f7ba8f16047e6b2f87a2351316f8f",
        },
        update: {
          brkt_id: "brk_d027ea07dbc6453a8a705f4bb7599ed4",
          bindex: 1,
        },
        create: {
          id: "obk_1c6f7ba8f16047e6b2f87a2351316f8f",
          brkt_id: "brk_d027ea07dbc6453a8a705f4bb7599ed4",
          bindex: 1,
        },
      });

      return 4;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function oneBrktsUpset_ToDelete() {
    try {
      let oneBrkt = await prisma.one_Brkt.upsert({
        where: {
          id: "obk_bbae841f36244b5ab5c0ec5793820d85",
        },
        update: {
          brkt_id: "brk_d047ea07dbc6453a8a705f4bb7599ed4",
          bindex: 0,
        },
        create: {
          id: "obk_bbae841f36244b5ab5c0ec5793820d85",
          brkt_id: "brk_d047ea07dbc6453a8a705f4bb7599ed4",
          bindex: 0,
        },
      });

      return 1;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  try {
    const gpCount = await oneBrktsUpset_GoldPin();
    const nyCount = await oneBrktsUpset_NewYearsEve();
    const delCount = await oneBrktsUpset_ToDelete();

    console.log("Upserted oneBrackets: ", gpCount + nyCount + delCount);
    // 4 + 4 + 1 = 9
    return gpCount + nyCount + delCount;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function brktSeedsUpsert() {
  async function brktSeedsUpset_GoldPin() {
    try {
      let brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
            seed: 0,
          },
        },
        update: {
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
        },
        create: {
          one_brkt_id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
          seed: 0,
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
            seed: 1,
          },
        },
        update: {
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
        },
        create: {
          one_brkt_id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
          seed: 1,
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
            seed: 2,
          },
        },
        update: {
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
        },
        create: {
          one_brkt_id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
          seed: 2,
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
            seed: 3,
          },
        },
        update: {
          player_id: "ply_89be0472be3d476ea1caa99dd05953fa",
        },
        create: {
          one_brkt_id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
          seed: 3,
          player_id: "ply_89be0472be3d476ea1caa99dd05953fa",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
            seed: 4,
          },
        },
        update: {
          player_id: "ply_8b0fd8bbd9e34d34a7fa90b4111c6e40",
        },
        create: {
          one_brkt_id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
          seed: 4,
          player_id: "ply_8b0fd8bbd9e34d34a7fa90b4111c6e40",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
            seed: 5,
          },
        },
        update: {
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
        },
        create: {
          one_brkt_id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
          seed: 5,
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
            seed: 6,
          },
        },
        update: {
          player_id: "ply_bb1fd8bbd9e34d34a7fa90b4111c6e40",
        },
        create: {
          one_brkt_id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
          seed: 6,
          player_id: "ply_bb1fd8bbd9e34d34a7fa90b4111c6e40",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
            seed: 7,
          },
        },
        update: {
          player_id: "ply_bb2fd8bbd9e34d34a7fa90b4111c6e40",
        },
        create: {
          one_brkt_id: "obk_557f12f3875f42baa29fdbd22ee7f2f4",
          seed: 7,
          player_id: "ply_bb2fd8bbd9e34d34a7fa90b4111c6e40",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_5423c16d58a948748f32c7c72c632297",
            seed: 0,
          },
        },
        update: {
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
        },
        create: {
          one_brkt_id: "obk_5423c16d58a948748f32c7c72c632297",
          seed: 0,
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_5423c16d58a948748f32c7c72c632297",
            seed: 1,
          },
        },
        update: {
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
        },
        create: {
          one_brkt_id: "obk_5423c16d58a948748f32c7c72c632297",
          seed: 1,
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_5423c16d58a948748f32c7c72c632297",
            seed: 2,
          },
        },
        update: {
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
        },
        create: {
          one_brkt_id: "obk_5423c16d58a948748f32c7c72c632297",
          seed: 2,
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_5423c16d58a948748f32c7c72c632297",
            seed: 3,
          },
        },
        update: {
          player_id: "ply_89be0472be3d476ea1caa99dd05953fa",
        },
        create: {
          one_brkt_id: "obk_5423c16d58a948748f32c7c72c632297",
          seed: 3,
          player_id: "ply_89be0472be3d476ea1caa99dd05953fa",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_5423c16d58a948748f32c7c72c632297",
            seed: 4,
          },
        },
        update: {
          player_id: "ply_8b0fd8bbd9e34d34a7fa90b4111c6e40",
        },
        create: {
          one_brkt_id: "obk_5423c16d58a948748f32c7c72c632297",
          seed: 4,
          player_id: "ply_8b0fd8bbd9e34d34a7fa90b4111c6e40",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_5423c16d58a948748f32c7c72c632297",
            seed: 5,
          },
        },
        update: {
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
        },
        create: {
          one_brkt_id: "obk_5423c16d58a948748f32c7c72c632297",
          seed: 5,
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_5423c16d58a948748f32c7c72c632297",
            seed: 6,
          },
        },
        update: {
          player_id: "ply_bb1fd8bbd9e34d34a7fa90b4111c6e40",
        },
        create: {
          one_brkt_id: "obk_5423c16d58a948748f32c7c72c632297",
          seed: 6,
          player_id: "ply_bb1fd8bbd9e34d34a7fa90b4111c6e40",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_5423c16d58a948748f32c7c72c632297",
            seed: 7,
          },
        },
        update: {
          player_id: "ply_bb2fd8bbd9e34d34a7fa90b4111c6e40",
        },
        create: {
          one_brkt_id: "obk_5423c16d58a948748f32c7c72c632297",
          seed: 7,
          player_id: "ply_bb2fd8bbd9e34d34a7fa90b4111c6e40",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
            seed: 0,
          },
        },
        update: {
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
        },
        create: {
          one_brkt_id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
          seed: 0,
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
            seed: 1,
          },
        },
        update: {
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
        },
        create: {
          one_brkt_id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
          seed: 1,
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
            seed: 2,
          },
        },
        update: {
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
        },
        create: {
          one_brkt_id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
          seed: 2,
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
            seed: 3,
          },
        },
        update: {
          player_id: "ply_89be0472be3d476ea1caa99dd05953fa",
        },
        create: {
          one_brkt_id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
          seed: 3,
          player_id: "ply_89be0472be3d476ea1caa99dd05953fa",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
            seed: 4,
          },
        },
        update: {
          player_id: "ply_8b0fd8bbd9e34d34a7fa90b4111c6e40",
        },
        create: {
          one_brkt_id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
          seed: 4,
          player_id: "ply_8b0fd8bbd9e34d34a7fa90b4111c6e40",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
            seed: 5,
          },
        },
        update: {
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
        },
        create: {
          one_brkt_id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
          seed: 5,
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
            seed: 6,
          },
        },
        update: {
          player_id: "ply_bb1fd8bbd9e34d34a7fa90b4111c6e40",
        },
        create: {
          one_brkt_id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
          seed: 6,
          player_id: "ply_bb1fd8bbd9e34d34a7fa90b4111c6e40",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
            seed: 7,
          },
        },
        update: {
          player_id: "ply_bb2fd8bbd9e34d34a7fa90b4111c6e40",
        },
        create: {
          one_brkt_id: "obk_8d500123a07d46f9bb23db61e74ffc1b",
          seed: 7,
          player_id: "ply_bb2fd8bbd9e34d34a7fa90b4111c6e40",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
            seed: 0,
          },
        },
        update: {
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
        },
        create: {
          one_brkt_id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
          seed: 0,
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
            seed: 1,
          },
        },
        update: {
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
        },
        create: {
          one_brkt_id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
          seed: 1,
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
            seed: 2,
          },
        },
        update: {
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
        },
        create: {
          one_brkt_id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
          seed: 2,
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
            seed: 3,
          },
        },
        update: {
          player_id: "ply_89be0472be3d476ea1caa99dd05953fa",
        },
        create: {
          one_brkt_id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
          seed: 3,
          player_id: "ply_89be0472be3d476ea1caa99dd05953fa",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
            seed: 4,
          },
        },
        update: {
          player_id: "ply_8b0fd8bbd9e34d34a7fa90b4111c6e40",
        },
        create: {
          one_brkt_id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
          seed: 4,
          player_id: "ply_8b0fd8bbd9e34d34a7fa90b4111c6e40",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
            seed: 5,
          },
        },
        update: {
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
        },
        create: {
          one_brkt_id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
          seed: 5,
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
            seed: 6,
          },
        },
        update: {
          player_id: "ply_bb1fd8bbd9e34d34a7fa90b4111c6e40",
        },
        create: {
          one_brkt_id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
          seed: 6,
          player_id: "ply_bb1fd8bbd9e34d34a7fa90b4111c6e40",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
            seed: 7,
          },
        },
        update: {
          player_id: "ply_bb2fd8bbd9e34d34a7fa90b4111c6e40",
        },
        create: {
          one_brkt_id: "obk_4ba9e037c86e494eb272efcd989dc9d0",
          seed: 7,
          player_id: "ply_bb2fd8bbd9e34d34a7fa90b4111c6e40",
        },
      });
      return 32;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function brktSeedsUpset_NewYearsEve() {
    try {
      let brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_103f595981364b77af163624528bdfda",
            seed: 0,
          },
        },
        update: {
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
        },
        create: {
          one_brkt_id: "obk_103f595981364b77af163624528bdfda",
          seed: 0,
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
        },
      });
      brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_103f595981364b77af163624528bdfda",
            seed: 1,
          },
        },
        update: {
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
        },
        create: {
          one_brkt_id: "obk_103f595981364b77af163624528bdfda",
          seed: 1,
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
        },
      });
      return 2;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function brktSeedsUpset_ToDelete() {
    try {
      let brktSeed = await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id: "obk_6d6b6dd2e83242ac96b5a9298e21ae66",
            seed: 0,
          },
        },
        update: {
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
        },
        create: {
          one_brkt_id: "obk_6d6b6dd2e83242ac96b5a9298e21ae66",
          seed: 0,
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
        },
      });
      return 1;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  try {
    const gpCount = await brktSeedsUpset_GoldPin();
    const nyCount = await brktSeedsUpset_NewYearsEve();
    const delCount = await brktSeedsUpset_ToDelete();

    console.log("Upserted brktSeeds: ", gpCount + nyCount + delCount);
    // 32 + 2 + 1 = 35
    return gpCount + nyCount + delCount;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function elimEntriesUpsert() {
  async function elimEntryUpsert_GoldPin() {
    try {
      let elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_23d6f8f1de844604a8828d4bb8a5a910",
        },
        update: {
          elim_id: "elm_45d884582e7042bb95b4818ccdd9974c",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          fee: 5,
        },
        create: {
          id: "een_23d6f8f1de844604a8828d4bb8a5a910",
          elim_id: "elm_45d884582e7042bb95b4818ccdd9974c",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_e50663d4292145e6895ece1c0105dd3a",
        },
        update: {
          elim_id: "elm_9d01015272b54962a375cf3c91007a12",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          fee: 5,
        },
        create: {
          id: "een_e50663d4292145e6895ece1c0105dd3a",
          elim_id: "elm_9d01015272b54962a375cf3c91007a12",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_ffce2d50515541259f25b19257898074",
        },
        update: {
          elim_id: "elm_45d884582e7042bb95b4818ccdd9974c",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          fee: 5,
        },
        create: {
          id: "een_ffce2d50515541259f25b19257898074",
          elim_id: "elm_45d884582e7042bb95b4818ccdd9974c",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_1aa013df98094a03aa79995bc1c6dd9f",
        },
        update: {
          elim_id: "elm_9d01015272b54962a375cf3c91007a12",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          fee: 5,
        },
        create: {
          id: "een_1aa013df98094a03aa79995bc1c6dd9f",
          elim_id: "elm_9d01015272b54962a375cf3c91007a12",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          fee: 5,
        },
      });
      return 4;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function elimEntryUpsert_NewYearsEve() {
    try {
      let elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_e01bedf38daf4b378425bc9931fffd0f",
        },
        update: {
          elim_id: "elm_c01077494c2d4d9da166d697c08c28d2",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 5,
        },
        create: {
          id: "een_e01bedf38daf4b378425bc9931fffd0f",
          elim_id: "elm_c01077494c2d4d9da166d697c08c28d2",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_e02bedf38daf4b378425bc9931fffd0f",
        },
        update: {
          elim_id: "elm_c02077494c2d4d9da166d697c08c28d2",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 5,
        },
        create: {
          id: "een_e02bedf38daf4b378425bc9931fffd0f",
          elim_id: "elm_c02077494c2d4d9da166d697c08c28d2",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_e03bedf38daf4b378425bc9931fffd0f",
        },
        update: {
          elim_id: "elm_c03077494c2d4d9da166d697c08c28d2",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 5,
        },
        create: {
          id: "een_e03bedf38daf4b378425bc9931fffd0f",
          elim_id: "elm_c03077494c2d4d9da166d697c08c28d2",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_e04bedf38daf4b378425bc9931fffd0f",
        },
        update: {
          elim_id: "elm_c04077494c2d4d9da166d697c08c28d2",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 5,
        },
        create: {
          id: "een_e04bedf38daf4b378425bc9931fffd0f",
          elim_id: "elm_c04077494c2d4d9da166d697c08c28d2",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_e05bedf38daf4b378425bc9931fffd0f",
        },
        update: {
          elim_id: "elm_c01077494c2d4d9da166d697c08c28d2",
          player_id: "ply_9fff21de787b4637beb65a1936967071",
          fee: 5,
        },
        create: {
          id: "een_e05bedf38daf4b378425bc9931fffd0f",
          elim_id: "elm_c01077494c2d4d9da166d697c08c28d2",
          player_id: "ply_9fff21de787b4637beb65a1936967071",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_e06bedf38daf4b378425bc9931fffd0f",
        },
        update: {
          elim_id: "elm_c02077494c2d4d9da166d697c08c28d2",
          player_id: "ply_9fff21de787b4637beb65a1936967071",
          fee: 5,
        },
        create: {
          id: "een_e06bedf38daf4b378425bc9931fffd0f",
          elim_id: "elm_c02077494c2d4d9da166d697c08c28d2",
          player_id: "ply_9fff21de787b4637beb65a1936967071",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_e07bedf38daf4b378425bc9931fffd0f",
        },
        update: {
          elim_id: "elm_c03077494c2d4d9da166d697c08c28d2",
          player_id: "ply_f57669391b4c4405a4a4e0f40284712f",
          fee: 5,
        },
        create: {
          id: "een_e07bedf38daf4b378425bc9931fffd0f",
          elim_id: "elm_c03077494c2d4d9da166d697c08c28d2",
          player_id: "ply_f57669391b4c4405a4a4e0f40284712f",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_e08bedf38daf4b378425bc9931fffd0f",
        },
        update: {
          elim_id: "elm_c04077494c2d4d9da166d697c08c28d2",
          player_id: "ply_f57669391b4c4405a4a4e0f40284712f",
          fee: 5,
        },
        create: {
          id: "een_e08bedf38daf4b378425bc9931fffd0f",
          elim_id: "elm_c04077494c2d4d9da166d697c08c28d2",
          player_id: "ply_f57669391b4c4405a4a4e0f40284712f",
          fee: 5,
        },
      });
      return 8;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function elimEntryUpsert_FullTmnt() {
    try {
      let elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d0126ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d0126ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d0226ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d0226ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d0326ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d0326ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d0426ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d0426ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d0526ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d0526ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d0626ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d0626ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d0726ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d0726ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d0826ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d0826ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d0926ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d0926ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d1026ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d1026ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d1126ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d1126ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d1226ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d1226ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d1326ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d1326ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d1426ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d1426ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d1526ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d1526ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d1626ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d1626ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d1726ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d1726ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d1826ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d1826ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d1926ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d1926ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d2026ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d2026ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d2126ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d2126ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d2226ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d2226ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d2326ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d2326ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d2426ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d2426ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d2526ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d2526ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d2626ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d2626ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d2726ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d2726ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d2826ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d2826ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d2926ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d2926ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d3026ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d3026ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d3126ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d3126ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d3226ba58d3f4a7d950101a5674ce595",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_d3226ba58d3f4a7d950101a5674ce595",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });

      /** lanes 29-40 players in div ...6f0a0b who are in elim ...4b1e */

      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_2d6557f37979461ebcc5edfb6c05d3d3",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_2d6557f37979461ebcc5edfb6c05d3d3",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_e81fd98833fb4090a091000b40952996",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_e81fd98833fb4090a091000b40952996",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_9a7b582de53d4556b3d3b5a876858179",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_9a7b582de53d4556b3d3b5a876858179",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_1f8e1f2dcb6f430885533ea64fb3e60b",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_1f8e1f2dcb6f430885533ea64fb3e60b",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_0fbd1ead537a4edaae22605415815697",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_0fbd1ead537a4edaae22605415815697",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_636ddde61d0b41819db568262d4138b1",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_636ddde61d0b41819db568262d4138b1",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_662882bfeeba431fa4ff3e8d20a7a117",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_662882bfeeba431fa4ff3e8d20a7a117",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_fd3917b69b7b40749fb63a762cdd0d93",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_fd3917b69b7b40749fb63a762cdd0d93",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_9ba20d6fbee846f59efea82e47f84a34",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_9ba20d6fbee846f59efea82e47f84a34",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_c8dede20f79b4845b7e3de4a945e7292",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_c8dede20f79b4845b7e3de4a945e7292",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_c880a154b6db46ad92968d1110835577",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_c880a154b6db46ad92968d1110835577",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_4c254c766dd0439e9dedac45b9e9a799",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_4c254c766dd0439e9dedac45b9e9a799",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_9238b162c7f74041855e023662bd835a",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_9238b162c7f74041855e023662bd835a",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_5714c00612164d15ab344f53f75c902c",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_5714c00612164d15ab344f53f75c902c",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_5e5bbc17a2a245a48a061d61b5685ee4",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_5e5bbc17a2a245a48a061d61b5685ee4",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_505a93355f5249f58bc75be01fceb5a0",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_505a93355f5249f58bc75be01fceb5a0",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_5ebe00eccfaa40e29f84edf4d91df2b2",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_5ebe00eccfaa40e29f84edf4d91df2b2",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_04fa5d93da9b4aa79a42712db8870b62",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_04fa5d93da9b4aa79a42712db8870b62",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_e1fc8b23fdfa46e68cfaeb97b96a1313",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_e1fc8b23fdfa46e68cfaeb97b96a1313",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_8ab538e46a924c4c9acce8cf85251d23",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_8ab538e46a924c4c9acce8cf85251d23",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_b86254ee300a427daf7a141f5ad57d81",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_b86254ee300a427daf7a141f5ad57d81",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_1b20bc408ef246c3b66512bd8ab233e1",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
        create: {
          id: "een_1b20bc408ef246c3b66512bd8ab233e1",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
          fee: 5,
        },
      });

      /** lanes 21-28 players (positions A,B,C) in div ...6f0a0b */

      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_94b89788590a4c1c9452b9d8b02ef89a",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
          fee: 5,
        },
        create: {
          id: "een_94b89788590a4c1c9452b9d8b02ef89a",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_454fe96217d94259a6c8d60329192745",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
          fee: 5,
        },
        create: {
          id: "een_454fe96217d94259a6c8d60329192745",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_8d3c7d3fc8454428bd0d60b17de1daa4",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
          fee: 5,
        },
        create: {
          id: "een_8d3c7d3fc8454428bd0d60b17de1daa4",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_2362b56b921d407d87df59843f6efd5f",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
          fee: 5,
        },
        create: {
          id: "een_2362b56b921d407d87df59843f6efd5f",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_1296992f39b14bc39240e2da98d957c3",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
          fee: 5,
        },
        create: {
          id: "een_1296992f39b14bc39240e2da98d957c3",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_877ec62960d24a1c841d0fe51614f1e4",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
          fee: 5,
        },
        create: {
          id: "een_877ec62960d24a1c841d0fe51614f1e4",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_8f2809bcccd8432cbdc0eef9ecc1ecf6",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_1769199259424c6da78ebd6909da44d6",
          fee: 5,
        },
        create: {
          id: "een_8f2809bcccd8432cbdc0eef9ecc1ecf6",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_1769199259424c6da78ebd6909da44d6",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_25cfb284d40e4bb9ada073e4782c2c25",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_1769199259424c6da78ebd6909da44d6",
          fee: 5,
        },
        create: {
          id: "een_25cfb284d40e4bb9ada073e4782c2c25",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_1769199259424c6da78ebd6909da44d6",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_e7d347a13c0e4a0fa8998e9dfb3bae1d",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
          fee: 5,
        },
        create: {
          id: "een_e7d347a13c0e4a0fa8998e9dfb3bae1d",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_2cbacaad48264ce3b7da39a3abadb7da",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
          fee: 5,
        },
        create: {
          id: "een_2cbacaad48264ce3b7da39a3abadb7da",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_24c802b6660b45f0a7770993885a2a37",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_b7c5399a9313464c8332f095146825e7",
          fee: 5,
        },
        create: {
          id: "een_24c802b6660b45f0a7770993885a2a37",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_b7c5399a9313464c8332f095146825e7",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_6be373677e864c4bb10ef774359795d9",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_b7c5399a9313464c8332f095146825e7",
          fee: 5,
        },
        create: {
          id: "een_6be373677e864c4bb10ef774359795d9",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_b7c5399a9313464c8332f095146825e7",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_e6f40cb695de4b27adf7ebcb67de2949",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_143e2f631ca54357a90f9e3a837465be",
          fee: 5,
        },
        create: {
          id: "een_e6f40cb695de4b27adf7ebcb67de2949",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_143e2f631ca54357a90f9e3a837465be",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_88147200f96844a0a97827d8000ffb1d",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_143e2f631ca54357a90f9e3a837465be",
          fee: 5,
        },
        create: {
          id: "een_88147200f96844a0a97827d8000ffb1d",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_143e2f631ca54357a90f9e3a837465be",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_09d8367404224878a019d471d21cd47e",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_95a0bbfcee284c91952482fb73b26643",
          fee: 5,
        },
        create: {
          id: "een_09d8367404224878a019d471d21cd47e",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_95a0bbfcee284c91952482fb73b26643",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_5a847ac498e941c7a3dc004c9b28308a",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_95a0bbfcee284c91952482fb73b26643",
          fee: 5,
        },
        create: {
          id: "een_5a847ac498e941c7a3dc004c9b28308a",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_95a0bbfcee284c91952482fb73b26643",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_d5dc21553c3b4ac98a35da4788050dcc",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
          fee: 5,
        },
        create: {
          id: "een_d5dc21553c3b4ac98a35da4788050dcc",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_fdbb1cfc599049479e542d792295d232",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
          fee: 5,
        },
        create: {
          id: "een_fdbb1cfc599049479e542d792295d232",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_61053c73647e4603b7ef2bcd2db32624",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_f341276ce60540b9abaa3e376fca4610",
          fee: 5,
        },
        create: {
          id: "een_61053c73647e4603b7ef2bcd2db32624",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_f341276ce60540b9abaa3e376fca4610",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_e5956ac8d1c24d2eb481531d82df3696",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_f341276ce60540b9abaa3e376fca4610",
          fee: 5,
        },
        create: {
          id: "een_e5956ac8d1c24d2eb481531d82df3696",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_f341276ce60540b9abaa3e376fca4610",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_0f4809ce1626404dbb3d981ca94a94c8",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_84a7f01c3d9840738737be028fd63138",
          fee: 5,
        },
        create: {
          id: "een_0f4809ce1626404dbb3d981ca94a94c8",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_84a7f01c3d9840738737be028fd63138",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_f471c53164944b1b989fbd4d4e9ea273",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_84a7f01c3d9840738737be028fd63138",
          fee: 5,
        },
        create: {
          id: "een_f471c53164944b1b989fbd4d4e9ea273",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_84a7f01c3d9840738737be028fd63138",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_daf4f2376581404082ae38c54179433d",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
          fee: 5,
        },
        create: {
          id: "een_daf4f2376581404082ae38c54179433d",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
          fee: 5,
        },
      });
      elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_e4fae2b572a545c48483818cf8410ee5",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
          fee: 5,
        },
        create: {
          id: "een_e4fae2b572a545c48483818cf8410ee5",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
          fee: 5,
        },
      });
      return 78;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function elimEntryUpsert_ToDelete() {
    try {
      let elimEntry = await prisma.elim_Entry.upsert({
        where: {
          id: "een_19f158c6cc0d4f619227fbc24a885bab",
        },
        update: {
          elim_id: "elm_a47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
          fee: 5,
        },
        create: {
          id: "een_19f158c6cc0d4f619227fbc24a885bab",
          elim_id: "elm_a47a4ec07f824b0e93169ae78e8b4b1e",
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
          fee: 5,
        },
      });

      return 1;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  try {
    const gpCount = await elimEntryUpsert_GoldPin();
    const nyCount = await elimEntryUpsert_NewYearsEve();
    const ftCount = await elimEntryUpsert_FullTmnt();
    const delCount = await elimEntryUpsert_ToDelete();
    console.log(
      "Upserted elimEntries: ",
      gpCount + nyCount + ftCount + delCount,
    );
    // 4 + 8 + 32 + 1 = 45
    return gpCount + ftCount + delCount;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function gamesUpsert() {
  async function gamesUpsert_GoldPin() {
    try {
      let game = await prisma.game.upsert({
        where: {
          id: "gam_99ea810b452843018f3f1db5139ffa72",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          game_num: 1,
          score: 201,
        },
        create: {
          id: "gam_99ea810b452843018f3f1db5139ffa72",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          game_num: 1,
          score: 201,
        },
      });
      game = await prisma.game.upsert({
        where: {
          id: "gam_5f2e2b1cb1e44e58b32d121d7ae2941f",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          game_num: 2,
          score: 202,
        },
        create: {
          id: "gam_5f2e2b1cb1e44e58b32d121d7ae2941f",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          game_num: 2,
          score: 202,
        },
      });
      game = await prisma.game.upsert({
        where: {
          id: "gam_58e0b0efb4a3459b8b2b5e3e48747707",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          game_num: 3,
          score: 203,
        },
        create: {
          id: "gam_58e0b0efb4a3459b8b2b5e3e48747707",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          game_num: 3,
          score: 203,
        },
      });
      game = await prisma.game.upsert({
        where: {
          id: "gam_928a3f6e4c6d4a19a9fc194d7c819ed8",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          game_num: 4,
          score: 204,
        },
        create: {
          id: "gam_928a3f6e4c6d4a19a9fc194d7c819ed8",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          game_num: 4,
          score: 204,
        },
      });
      game = await prisma.game.upsert({
        where: {
          id: "gam_5b94dc3a7a884b79ac4a0b0d4a13cf57",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          game_num: 5,
          score: 205,
        },
        create: {
          id: "gam_5b94dc3a7a884b79ac4a0b0d4a13cf57",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          game_num: 5,
          score: 205,
        },
      });
      game = await prisma.game.upsert({
        where: {
          id: "gam_46a8bf1a637c4df89da96e05a6d6d67f",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          game_num: 6,
          score: 206,
        },
        create: {
          id: "gam_46a8bf1a637c4df89da96e05a6d6d67f",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
          game_num: 6,
          score: 206,
        },
      });
      game = await prisma.game.upsert({
        where: {
          id: "gam_3e2d1feab8f84d77b5c1baefca20a993",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          game_num: 1,
          score: 211,
        },
        create: {
          id: "gam_3e2d1feab8f84d77b5c1baefca20a993",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          game_num: 1,
          score: 211,
        },
      });
      game = await prisma.game.upsert({
        where: {
          id: "gam_1bf78c5c63864d238eef7b4500d87450",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          game_num: 2,
          score: 212,
        },
        create: {
          id: "gam_1bf78c5c63864d238eef7b4500d87450",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          game_num: 2,
          score: 212,
        },
      });
      game = await prisma.game.upsert({
        where: {
          id: "gam_6b89117c7d5e4e11a4b6cfad7e4f2042",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          game_num: 3,
          score: 213,
        },
        create: {
          id: "gam_6b89117c7d5e4e11a4b6cfad7e4f2042",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          game_num: 3,
          score: 213,
        },
      });
      game = await prisma.game.upsert({
        where: {
          id: "gam_21b4ae4df3c5447da25d4b61853c76cb",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          game_num: 4,
          score: 214,
        },
        create: {
          id: "gam_21b4ae4df3c5447da25d4b61853c76cb",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          game_num: 4,
          score: 214,
        },
      });
      game = await prisma.game.upsert({
        where: {
          id: "gam_7c13f49a1b204b49b3204a669a1d49b7",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          game_num: 5,
          score: 215,
        },
        create: {
          id: "gam_7c13f49a1b204b49b3204a669a1d49b7",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          game_num: 5,
          score: 215,
        },
      });
      game = await prisma.game.upsert({
        where: {
          id: "gam_dab4619d40f548788b2c12c57b964387",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          game_num: 6,
          score: 216,
        },
        create: {
          id: "gam_dab4619d40f548788b2c12c57b964387",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
          game_num: 6,
          score: 216,
        },
      });
      let randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_51f99d2abbe94482b8ac23234778e2db",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          game_num: 1,
          score: randomScore,
        },
        create: {
          id: "gam_51f99d2abbe94482b8ac23234778e2db",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          game_num: 1,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_4c7e4cbf846348d1b88504146baf5b8d",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          game_num: 2,
          score: randomScore,
        },
        create: {
          id: "gam_4c7e4cbf846348d1b88504146baf5b8d",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          game_num: 2,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_f3b95d6debd24cf8a85f5e4c82b3c786",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          game_num: 3,
          score: randomScore,
        },
        create: {
          id: "gam_f3b95d6debd24cf8a85f5e4c82b3c786",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          game_num: 3,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_163df6bdfedf44a399b9110b2df3c3de",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          game_num: 4,
          score: randomScore,
        },
        create: {
          id: "gam_163df6bdfedf44a399b9110b2df3c3de",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          game_num: 4,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_c8f04da31ed54c2fb1dd3e0e5aa0b9d1",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          game_num: 5,
          score: randomScore,
        },
        create: {
          id: "gam_c8f04da31ed54c2fb1dd3e0e5aa0b9d1",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          game_num: 5,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_1ec686a77bd048c19a182b09d5d4e934 ",
        },
        update: {
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          game_num: 6,
          score: randomScore,
        },
        create: {
          id: "gam_1ec686a77bd048c19a182b09d5d4e934 ",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
          game_num: 6,
          score: randomScore,
        },
      });
      return 18;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function gamesUpsert_NewYearsEve() {
    try {
      let randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      let game = await prisma.game.upsert({
        where: {
          id: "gam_f47ac10b58cc4372a5670e02b2c3d479",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          game_num: 1,
          score: randomScore,
        },
        create: {
          id: "gam_f47ac10b58cc4372a5670e02b2c3d479",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          game_num: 1,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_9bb58ff04e7a45d98ae4b5f2d7b1b45e",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          game_num: 2,
          score: randomScore,
        },
        create: {
          id: "gam_9bb58ff04e7a45d98ae4b5f2d7b1b45e",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          game_num: 2,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_3c9a9ea1d9bc44e899ad9e1d82b7cdb6",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          game_num: 3,
          score: randomScore,
        },
        create: {
          id: "gam_3c9a9ea1d9bc44e899ad9e1d82b7cdb6",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          game_num: 3,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_6a0be04152a3483a8d50c8ea037f4d99",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          game_num: 4,
          score: randomScore,
        },
        create: {
          id: "gam_6a0be04152a3483a8d50c8ea037f4d99",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          game_num: 4,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_ba7cf3081a1b46218ab8b7d8791b5c76",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          game_num: 5,
          score: randomScore,
        },
        create: {
          id: "gam_ba7cf3081a1b46218ab8b7d8791b5c76",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          game_num: 5,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_8113dd4a1dfc4d8b96e7f8694fb17738",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          game_num: 6,
          score: randomScore,
        },
        create: {
          id: "gam_8113dd4a1dfc4d8b96e7f8694fb17738",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_da674926088d4f739c69c2c72a465ccd",
          game_num: 6,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_4dc8f1b94b0045248decd4239c5b2c59",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          game_num: 1,
          score: randomScore,
        },
        create: {
          id: "gam_4dc8f1b94b0045248decd4239c5b2c59",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          game_num: 1,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_0bde6a2ab2fa4c6c9c10a2a6cd3f4730",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          game_num: 2,
          score: randomScore,
        },
        create: {
          id: "gam_0bde6a2ab2fa4c6c9c10a2a6cd3f4730",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          game_num: 2,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_214d572a9db34c4d80cbb84ed484fc39",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          game_num: 3,
          score: randomScore,
        },
        create: {
          id: "gam_214d572a9db34c4d80cbb84ed484fc39",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          game_num: 3,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_9fb63b72c4fc43dba7b8796dfaba5aef",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          game_num: 4,
          score: randomScore,
        },
        create: {
          id: "gam_9fb63b72c4fc43dba7b8796dfaba5aef",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          game_num: 4,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_94e431702e934a8c97b4d24169f5d3f4",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          game_num: 5,
          score: randomScore,
        },
        create: {
          id: "gam_94e431702e934a8c97b4d24169f5d3f4",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          game_num: 5,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_574a2a3c2eb6417b81e582bddbd1d79c",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          game_num: 6,
          score: randomScore,
        },
        create: {
          id: "gam_574a2a3c2eb6417b81e582bddbd1d79c",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_8ffe9406fcc046508aa4b214ef16f647",
          game_num: 6,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_6422b6e984d04dd09f82d39976b7d554",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          game_num: 1,
          score: randomScore,
        },
        create: {
          id: "gam_6422b6e984d04dd09f82d39976b7d554",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          game_num: 1,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_7897b4c582644bbab1f4c5e4fbf6b13e",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          game_num: 2,
          score: randomScore,
        },
        create: {
          id: "gam_7897b4c582644bbab1f4c5e4fbf6b13e",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          game_num: 2,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_ad3f69e98e364f8288e32b8a68e87ffb",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          game_num: 3,
          score: randomScore,
        },
        create: {
          id: "gam_ad3f69e98e364f8288e32b8a68e87ffb",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          game_num: 3,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_b1d85f462ff04b5fa7db1a7fc6eab8e4",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          game_num: 4,
          score: randomScore,
        },
        create: {
          id: "gam_b1d85f462ff04b5fa7db1a7fc6eab8e4",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          game_num: 4,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_e92461ea6c704f208be119fb9ec8c037",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          game_num: 5,
          score: randomScore,
        },
        create: {
          id: "gam_e92461ea6c704f208be119fb9ec8c037",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          game_num: 5,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_07f7cca05a084087994aabfd8e4845d1",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          game_num: 6,
          score: randomScore,
        },
        create: {
          id: "gam_07f7cca05a084087994aabfd8e4845d1",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_b830099ed18a4e9da06e345ec2320848",
          game_num: 6,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_aca74838e61849c68af77d559745e03e",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          game_num: 1,
          score: randomScore,
        },
        create: {
          id: "gam_aca74838e61849c68af77d559745e03e",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          game_num: 1,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_837f8b8220154e91b23a3e69e513ffd8",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          game_num: 2,
          score: randomScore,
        },
        create: {
          id: "gam_837f8b8220154e91b23a3e69e513ffd8",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          game_num: 2,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_52b57500590e49cf9c0773fd0fa033f9",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          game_num: 3,
          score: randomScore,
        },
        create: {
          id: "gam_52b57500590e49cf9c0773fd0fa033f9",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          game_num: 3,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_db10de13bb9143e0ba85fbfc5f292c82",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          game_num: 4,
          score: randomScore,
        },
        create: {
          id: "gam_db10de13bb9143e0ba85fbfc5f292c82",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          game_num: 4,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_7242ba85e7aa41a99dc99eaf0e11b1c8",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          game_num: 5,
          score: randomScore,
        },
        create: {
          id: "gam_7242ba85e7aa41a99dc99eaf0e11b1c8",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          game_num: 5,
          score: randomScore,
        },
      });
      randomScore = Math.floor(Math.random() * (230 - 190 + 1)) + 190;
      game = await prisma.game.upsert({
        where: {
          id: "gam_e35bd6027ed043d8845312ab5a5a05a1",
        },
        update: {
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          game_num: 6,
          score: randomScore,
        },
        create: {
          id: "gam_e35bd6027ed043d8845312ab5a5a05a1",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          player_id: "ply_92670d50aa7f44a487a172412bef8af5",
          game_num: 6,
          score: randomScore,
        },
      });

      return 24;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function gamesUpsert_FullTmnt() {
    return 0;
    // try {
    //   let randomScore = 214;
    //   let game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f1",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 1,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f1",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 1,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 187;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_b89d6c5a2e7a4b5ea5b89c8f2d716d5d",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 2,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_b89d6c5a2e7a4b5ea5b89c8f2d716d5d",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 2,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 236;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_0a5e912e41ad4e0eb1a4e6d9c15fb4b6",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 3,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_0a5e912e41ad4e0eb1a4e6d9c15fb4b6",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 3,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 201;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_5b0c7b13a3a94d09802e5b6f9dcf3c10",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 4,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_5b0c7b13a3a94d09802e5b6f9dcf3c10",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 4,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 259;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_4c5d1b9844f64a8da2ab4e8b6d317a9e",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 5,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_4c5d1b9844f64a8da2ab4e8b6d317a9e",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 5,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 173;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_b1c6e0f7153f413791f394e2f3ac4e8c",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 6,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_b1c6e0f7153f413791f394e2f3ac4e8c",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 6,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 228;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_3c7d8f6e4a024e6fb1b5e9f7d214c3b4",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 1,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_3c7d8f6e4a024e6fb1b5e9f7d214c3b4",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 1,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 195;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_7b9e0d5c2f9a467b9a1e5c6d4f3b2a1e",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 2,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_7b9e0d5c2f9a467b9a1e5c6d4f3b2a1e",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 2,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 267;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_9d1c7f8a3b924f8cb1e6a7c5e8b4d1f2",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 3,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_9d1c7f8a3b924f8cb1e6a7c5e8b4d1f2",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 3,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 181;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_2e7b4d6a1f9e4c6f8a2b3c1d7e5f9b3a",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 4,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_2e7b4d6a1f9e4c6f8a2b3c1d7e5f9b3a",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 4,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 243;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_8a6d5f4c2e1b4d9fb7a0c3e5d4f7a2b1",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 5,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_8a6d5f4c2e1b4d9fb7a0c3e5d4f7a2b1",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 5,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 156;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_6c5d8e7a2b9f4c3d1a0b6f7e4a2e9b8f",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 6,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_6c5d8e7a2b9f4c3d1a0b6f7e4a2e9b8f",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 6,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 209;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_4e1a2b5d8c9f4e7b6a0c3d2e5f9b7d1c",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 1,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_4e1a2b5d8c9f4e7b6a0c3d2e5f9b7d1c",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 1,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 252;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_f7b4d1e2c5a8b9f6d3e0a4c6e8b5d1e3",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 2,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_f7b4d1e2c5a8b9f6d3e0a4c6e8b5d1e3",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 2,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 168;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_3e8b4d2a1f9e7c5a6b4c0d3e5a9f7b2d",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 3,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_3e8b4d2a1f9e7c5a6b4c0d3e5a9f7b2d",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 3,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 221;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_5d6a1f9e2c3b4e8a7b5c4d0e9f3a2b7f",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 4,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_5d6a1f9e2c3b4e8a7b5c4d0e9f3a2b7f",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 4,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 193;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_1b4e3a2c5d9f8b7a0c6e4d1a7f3e5b2d",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 5,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_1b4e3a2c5d9f8b7a0c6e4d1a7f3e5b2d",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 5,
    //       score: randomScore,
    //     },
    //   });

    //   randomScore = 270;
    //   game = await prisma.game.upsert({
    //     where: {
    //       id: "gam_2c3b4e1a9f7d5e8b6a0c1d4e3f2b7a9f",
    //     },
    //     update: {
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 6,
    //       score: randomScore,
    //     },
    //     create: {
    //       id: "gam_2c3b4e1a9f7d5e8b6a0c1d4e3f2b7a9f",
    //       squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
    //       player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    //       game_num: 6,
    //       score: randomScore,
    //     },
    //   });

    //   return 18;
    // } catch (error) {
    //   console.log(error);
    //   return -1;
    // }
  }

  async function gamesUpsert_ToDelete() {
    try {
      let game = await prisma.game.upsert({
        where: {
          id: "gam_c1dfffcefd344ef0a9a2aaacda98635a",
        },
        update: {
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
          game_num: 1,
          score: 222,
        },
        create: {
          id: "gam_c1dfffcefd344ef0a9a2aaacda98635a",
          squad_id: "sqd_1a6c885ee19a49489960389193e8f819",
          player_id: "ply_bb0fd8bbd9e34d34a7fa90b4111c6e40",
          game_num: 1,
          score: 222,
        },
      });
      return 1;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  try {
    const gpCount = await gamesUpsert_GoldPin();
    const ftCount = await gamesUpsert_FullTmnt();
    const nyCount = await gamesUpsert_NewYearsEve();
    const delCount = await gamesUpsert_ToDelete();
    console.log("Upserted Games: ", gpCount + ftCount + nyCount + delCount);
    // 18 + 0 + 24 + 1 = 43
    return gpCount + ftCount + nyCount + delCount;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function brktRefundsUpsert() {
  async function brktRefundUpsert_GoldPin() {
    try {
      let brktRefund = await prisma.brkt_Refund.upsert({
        where: {
          brkt_entry_id: "ben_bc4c581d7b1c4fc99dbdbd46f4f7210a",
        },
        update: {
          num_refunds: 2,
        },
        create: {
          brkt_entry_id: "ben_bc4c581d7b1c4fc99dbdbd46f4f7210a",
          num_refunds: 2,
        },
      });
      brktRefund = await prisma.brkt_Refund.upsert({
        where: {
          brkt_entry_id: "ben_8f039ee00dfa445c9e3aee0ca9a6391b",
        },
        update: {
          num_refunds: 2,
        },
        create: {
          brkt_entry_id: "ben_8f039ee00dfa445c9e3aee0ca9a6391b",
          num_refunds: 2,
        },
      });
      return 2;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function brktRefundUpsert_FullTmnt() {
    try {
      let brktRefund = await prisma.brkt_Refund.upsert({
        where: {
          brkt_entry_id: "ben_c2126ba58d3f4a7d950101a5674ce595",
        },
        update: {
          num_refunds: 4,
        },
        create: {
          brkt_entry_id: "ben_c2126ba58d3f4a7d950101a5674ce595",
          num_refunds: 4,
        },
      });
      brktRefund = await prisma.brkt_Refund.upsert({
        where: {
          brkt_entry_id: "ben_c2226ba58d3f4a7d950101a5674ce595",
        },
        update: {
          num_refunds: 4,
        },
        create: {
          brkt_entry_id: "ben_c2226ba58d3f4a7d950101a5674ce595",
          num_refunds: 4,
        },
      });
      return 2;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function brktRefundUpsert_NewYearsEve() {
    try {
      let brktRefund = await prisma.brkt_Refund.upsert({
        where: {
          brkt_entry_id: "ben_3a1eb5eef01d449eb444bfdf6b7d9035",
        },
        update: {
          num_refunds: 2,
        },
        create: {
          brkt_entry_id: "ben_3a1eb5eef01d449eb444bfdf6b7d9035",
          num_refunds: 2,
        },
      });
      brktRefund = await prisma.brkt_Refund.upsert({
        where: {
          brkt_entry_id: "ben_3a2eb5eef01d449eb444bfdf6b7d9035",
        },
        update: {
          num_refunds: 2,
        },
        create: {
          brkt_entry_id: "ben_3a2eb5eef01d449eb444bfdf6b7d9035",
          num_refunds: 2,
        },
      });
      return 2;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function brktRefundUpsert_ToDelete() {
    try {
      let brktRefund = await prisma.brkt_Refund.upsert({
        where: {
          brkt_entry_id: "ben_093a0902e01e46dbbe9f111acefc17da",
        },
        update: {
          num_refunds: 2,
        },
        create: {
          brkt_entry_id: "ben_093a0902e01e46dbbe9f111acefc17da",
          num_refunds: 2,
        },
      });
      return 1;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  try {
    const gpCount = await brktRefundUpsert_GoldPin();
    const ftCount = await brktRefundUpsert_FullTmnt();
    const nyCount = await brktRefundUpsert_NewYearsEve();
    const delCount = await brktRefundUpsert_ToDelete();

    console.log(
      "Upserted brktRefunds: ",
      gpCount + ftCount + nyCount + delCount,
    );
    // console.log("Upserted potEntries: ", delCount);
    // 2 + 2 + 2 + 1 = 7
    return gpCount + ftCount + nyCount + delCount;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function moneysUpsert() {
  async function moneyUpsert_GoldPin() {
    try {
      let money = await prisma.money.upsert({
        where: {
          id: "mon_c2b49fef395c43c7bc588e566b7efe91",
        },
        update: {
          event_id: "evt_cb97b73cb538418ab993fc867f860510",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
          category: "ENTRIES",          
          flow: "IN",
          amount: 1234,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 1,
        },
        create: {
          id: "mon_c2b49fef395c43c7bc588e566b7efe91",
          event_id: "evt_cb97b73cb538418ab993fc867f860510",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
          category: "ENTRIES",          
          flow: "IN",
          amount: 1234,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 1,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_c3b49fef395c43c7bc588e566b7efe91",
        },
        update: {
          event_id: "evt_cb97b73cb538418ab993fc867f860510",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
          category: "ENTRIES",          
          flow: "IN",
          amount: 50,
          pot_id: "pot_b2a7b02d761b4f5ab5438be84f642c3b",
          brkt_id: null,
          elim_id: null,
          sort_order: 2,
        },
        create: {
          id: "mon_c3b49fef395c43c7bc588e566b7efe91",
          event_id: "evt_cb97b73cb538418ab993fc867f860510",
          squad_id: "sqd_7116ce5f80164830830a7157eb093396",
          div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
          category: "ENTRIES",
          flow: "IN",
          amount: 50,
          pot_id: "pot_b2a7b02d761b4f5ab5438be84f642c3b",
          brkt_id: null,
          elim_id: null,
          sort_order: 2,
        },
      });
      return 2;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function moneysUpsert_FullTmnt() {

    // return 0

    try { 
      let money = await prisma.money.upsert({
        where: {
          id: "mon_01b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ADDED",
          flow: "IN",
          amount: 0,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 1,
        },
        create: {
          id: "mon_01b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ADDED",
          flow: "IN",          
          amount: 0,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 1,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_02b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ENTRIES",
          flow: "IN",
          amount: 3330,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 2,
        },
        create: {
          id: "mon_02b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ENTRIES",
          flow: "IN",
          amount: 3330,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 2,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_03b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "ENTRIES",
          flow: "IN",          
          amount: 3402,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 3,
        },
        create: {
          id: "mon_03b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "ENTRIES",
          flow: "IN",          
          amount: 3402,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 3,
        },
      });

      // scratch pot - game
      money = await prisma.money.upsert({
        where: {
          id: "mon_04b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ENTRIES",
          flow: "IN",
          amount: 600,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          brkt_id: null,
          elim_id: null,
          sort_order: 4,
        },
        create: {
          id: "mon_04b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ENTRIES",
          flow: "IN",
          amount: 600,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          brkt_id: null,
          elim_id: null,
          sort_order: 4,
        },
      });
      // scratch pot last game
      money = await prisma.money.upsert({
        where: {
          id: "mon_05b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ENTRIES",
          flow: "IN",
          amount: 80,
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          brkt_id: null,
          elim_id: null,
          sort_order: 5,
        },
        create: {
          id: "mon_05b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ENTRIES",
          flow: "IN",
          amount: 80,
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          brkt_id: null,
          elim_id: null,
          sort_order: 5,
        },
      });
      // scratch pot - series
      money = await prisma.money.upsert({
        where: {
          id: "mon_06b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ENTRIES",
          flow: "IN",
          amount: 20,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c186",
          brkt_id: null,
          elim_id: null,
          sort_order: 6,
        },
        create: {
          id: "mon_06b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ENTRIES",
          flow: "IN",
          amount: 20,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c186",
          brkt_id: null,
          elim_id: null,
          sort_order: 6,
        },
      });

      // handicap pots - game
      money = await prisma.money.upsert({
        where: {
          id: "mon_07b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "ENTRIES",
          flow: "IN",
          amount: 680,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          brkt_id: null,
          elim_id: null,
          sort_order: 7,
        },
        create: {
          id: "mon_07b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "ENTRIES",
          flow: "IN",
          amount: 680,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          brkt_id: null,
          elim_id: null,
          sort_order: 7,
        },
      });
      // handicap pot - last game
      money = await prisma.money.upsert({
        where: {
          id: "mon_08b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "ENTRIES",
          flow: "IN",
          amount: 340,
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          brkt_id: null,
          elim_id: null,
          sort_order: 8,
        },
        create: {
          id: "mon_08b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "ENTRIES",
          flow: "IN",
          amount: 340,
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          brkt_id: null,
          elim_id: null,
          sort_order: 8,
        },
      });
      // brackets scratch games 1-3
      money = await prisma.money.upsert({
        where: {
          id: "mon_09b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ENTRIES",
          flow: "IN",
          amount: (11 * 8 * 5) + (6 * 7 * 5) + (4 * 5), // 670
          pot_id: null,
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          elim_id: null,
          sort_order: 9,
        },
        create: {
          id: "mon_09b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ENTRIES",
          flow: "IN",
          amount: (11 * 8 * 5) + (6 * 7 * 5) + (4 * 5), // 670
          pot_id: null,
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          elim_id: null,
          sort_order: 9,
        },
      });
      // brackets scratch games 4-6
      money = await prisma.money.upsert({
        where: {
          id: "mon_10b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ENTRIES",
          flow: "IN",
          amount: (11 * 8 * 5) + (6 * 7 * 5) + (4 * 5), // 670
          pot_id: null,
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          elim_id: null,
          sort_order: 10,
        },
        create: {
          id: "mon_10b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ENTRIES",
          flow: "IN",
          amount: (11 * 8 * 5) + (6 * 7 * 5) + (4 * 5), // 670
          pot_id: null,
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          elim_id: null,
          sort_order: 10,
        },
      });
      // brackets handicap games 1-3
      money = await prisma.money.upsert({
        where: {
          id: "mon_11b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "ENTRIES",
          flow: "IN",
          amount: (20 * 8 * 5) + (2 * 7 * 5) + (0 * 5), // 870
          pot_id: null,
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          elim_id: null,
          sort_order: 11,
        },
        create: {
          id: "mon_11b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "ENTRIES",
          flow: "IN",
          amount: (20 * 8 * 5) + (2 * 7 * 5) + (0 * 5), // 870
          pot_id: null,
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          elim_id: null,
          sort_order: 11,
        },
      });
      // brackets handicap games 4-6
      money = await prisma.money.upsert({
        where: {
          id: "mon_12b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "ENTRIES",
          flow: "IN",
          amount: (20 * 8 * 5) + (2 * 7 * 5) + (0 * 5), // 870
          pot_id: null,
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          elim_id: null,
          sort_order: 12,
        },
        create: {
          id: "mon_12b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "ENTRIES",
          flow: "IN",
          amount: (20 * 8 * 5) + (2 * 7 * 5) + (0 * 5), // 870
          pot_id: null,
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          elim_id: null,
          sort_order: 12,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_13b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ENTRIES",
          flow: "IN",
          amount: 80,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          sort_order: 13,
        },
        create: {
          id: "mon_13b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ENTRIES",
          flow: "IN",
          amount: 80,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          sort_order: 13,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_14b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ENTRIES",
          flow: "IN",
          amount: 80,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          sort_order: 14,
        },
        create: {
          id: "mon_14b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "ENTRIES",
          flow: "IN",
          amount: 80,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          sort_order: 14,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_15b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "ENTRIES",
          flow: "IN",
          amount: 115,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          sort_order: 15,
        },
        create: {
          id: "mon_15b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "ENTRIES",
          flow: "IN",
          amount: 115,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          sort_order: 15,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_16b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "ENTRIES",
          flow: "IN",
          amount: 115,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          sort_order: 16,
        },
        create: {
          id: "mon_16b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "ENTRIES",
          flow: "IN",
          amount: 115,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          sort_order: 16,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_17b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "LINEAGE",
          flow: "OUT",
          amount: 1281,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 17,
        },
        create: {
          id: "mon_17b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "LINEAGE",
          flow: "OUT",
          amount: 1281,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 17,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_18b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "OTHER",
          flow: "OUT",
          amount: 74,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 18,
        },
        create: {
          id: "mon_18b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "OTHER",
          flow: "OUT",
          amount: 74,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 18,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_19b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "EXPENSES",
          flow: "OUT",
          amount: 185,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 19,
        },
        create: {
          id: "mon_19b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "EXPENSES",
          flow: "OUT",
          amount: 185,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 19,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_20b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 2294,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 20,
        },
        create: {
          id: "mon_20b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 2294,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 20,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_21b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "OTHER",
          flow: "OUT",
          amount: 84,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 21,
        },
        create: {
          id: "mon_21b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "OTHER",
          flow: "OUT",
          amount: 84,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 21,
        },
      });      
      money = await prisma.money.upsert({
        where: {
          id: "mon_22b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "EXPENSES",
          flow: "OUT",
          amount: 210,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 22,
        },
        create: {
          id: "mon_22b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "EXPENSES",
          flow: "OUT",
          amount: 210,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 22,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_23b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 2604,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 23,
        },
        create: {
          id: "mon_23b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 2604,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 23,
        },
      });

      // scratch pot game
      money = await prisma.money.upsert({
        where: {
          id: "mon_24b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 570,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          brkt_id: null,
          elim_id: null,
          sort_order: 24,
        },
        create: {
          id: "mon_24b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 570,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          brkt_id: null,
          elim_id: null,
          sort_order: 24,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_25b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "EXPENSES",
          flow: "OUT",
          amount: 30,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          brkt_id: null,
          elim_id: null,
          sort_order: 25,
        },
        create: {
          id: "mon_25b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "EXPENSES",
          flow: "OUT",
          amount: 30,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          brkt_id: null,
          elim_id: null,
          sort_order: 25,
        },
      });
      // scratch pot last game
      money = await prisma.money.upsert({
        where: {
          id: "mon_26b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 75,
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          brkt_id: null,
          elim_id: null,
          sort_order: 26,
        },
        create: {
          id: "mon_26b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 75,
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          brkt_id: null,
          elim_id: null,
          sort_order: 26,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_27b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "EXPENSES",
          flow: "OUT",
          amount: 5,
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          brkt_id: null,
          elim_id: null,
          sort_order: 27,
        },
        create: {
          id: "mon_27b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "EXPENSES",
          flow: "OUT",
          amount: 5,
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          brkt_id: null,
          elim_id: null,
          sort_order: 27,
        },
      });
      // scratch series
      money = await prisma.money.upsert({
        where: {
          id: "mon_28b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 15,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c186",
          brkt_id: null,
          elim_id: null,
          sort_order: 28,
        },
        create: {
          id: "mon_28b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 15,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c186",
          brkt_id: null,
          elim_id: null,
          sort_order: 28,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_29b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "EXPENSES",
          flow: "OUT",
          amount: 5,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c186",
          brkt_id: null,
          elim_id: null,
          sort_order: 29,
        },
        create: {
          id: "mon_29b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "EXPENSES",
          flow: "OUT",
          amount: 5,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c186",
          brkt_id: null,
          elim_id: null,
          sort_order: 29,
        },
      });

      // handicap pot game 
      money = await prisma.money.upsert({
        where: {
          id: "mon_30b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 650,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          brkt_id: null,
          elim_id: null,
          sort_order: 30,
        },
        create: {
          id: "mon_30b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 650,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          brkt_id: null,
          elim_id: null,
          sort_order: 30,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_31b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "EXPENSES",
          flow: "OUT",
          amount: 30,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          brkt_id: null,
          elim_id: null,
          sort_order: 31,
        },
        create: {
          id: "mon_31b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "EXPENSES",
          flow: "OUT",
          amount: 30,
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          brkt_id: null,
          elim_id: null,
          sort_order: 31,
        },
      });

      // handicap pot last game 
      money = await prisma.money.upsert({
        where: {
          id: "mon_32b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 335,
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          brkt_id: null,
          elim_id: null,
          sort_order: 32,
        },
        create: {
          id: "mon_32b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 335,
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          brkt_id: null,
          elim_id: null,
          sort_order: 32,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_33b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "EXPENSES",
          flow: "OUT",
          amount: 5,
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          brkt_id: null,
          elim_id: null,
          sort_order: 33,
        },
        create: {
          id: "mon_33b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "EXPENSES",
          flow: "OUT",
          amount: 5,
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          brkt_id: null,
          elim_id: null,
          sort_order: 33,
        },
      });
      // brackets scratch games 1-3
      money = await prisma.money.upsert({
        where: {
          id: "mon_34b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: (11 * 7 * 5) + (6 * 6 * 5), // 565
          pot_id: null,
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          elim_id: null,
          sort_order: 34,
        },
        create: {
          id: "mon_34b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: (11 * 7 * 5) + (6 * 6 * 5), // 565
          pot_id: null,
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          elim_id: null,
          sort_order: 34,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_35b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "EXPENSES",
          flow: "OUT",
          amount: 17 * 5, // 85
          pot_id: null,
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          elim_id: null,
          sort_order: 35,
        },
        create: {
          id: "mon_35b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "EXPENSES",
          flow: "OUT",
          amount: 17 * 5, // 85
          pot_id: null,
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          elim_id: null,
          sort_order: 35,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_36b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "REFUNDS",
          flow: "OUT",
          amount: (4 * 5), // 20
          pot_id: null,
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          elim_id: null,
          sort_order: 36,
        },
        create: {
          id: "mon_36b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "REFUNDS",
          flow: "OUT",
          amount: (4 * 5), // 20
          pot_id: null,
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
          elim_id: null,
          sort_order: 36,
        },
      });
      // brackets scratch games 4-6
      money = await prisma.money.upsert({
        where: {
          id: "mon_37b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: (11 * 7 * 5) + (6 * 6 * 5), // 565
          pot_id: null,
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          elim_id: null,
          sort_order: 37,
        },
        create: {
          id: "mon_37b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: (11 * 7 * 5) + (6 * 6 * 5), // 565
          pot_id: null,
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          elim_id: null,
          sort_order: 37,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_38b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "EXPENSES",
          flow: "OUT",
          amount: 17 * 5, // 85
          pot_id: null,
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          elim_id: null,
          sort_order: 38,
        },
        create: {
          id: "mon_38b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "EXPENSES",
          flow: "OUT",
          amount: 17 * 5, // 85
          pot_id: null,
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          elim_id: null,
          sort_order: 38,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_39b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "REFUNDS",
          flow: "OUT",
          amount: 4 * 5, // 20
          pot_id: null,
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          elim_id: null,
          sort_order: 39,
        },
        create: {
          id: "mon_39b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "REFUNDS",
          flow: "OUT",
          amount: 4 * 5, // 20
          pot_id: null,
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
          elim_id: null,
          sort_order: 39,
        },
      });
      // brackets handicap games 1-3
      money = await prisma.money.upsert({
        where: {
          id: "mon_40b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: (20 * 7 * 5) + (2 * 6 * 5), // 760
          pot_id: null,
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          elim_id: null,
          sort_order: 40,
        },
        create: {
          id: "mon_40b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: (20 * 7 * 5) + (2 * 6 * 5), // 760
          pot_id: null,
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          elim_id: null,
          sort_order: 40,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_41b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "EXPENSES",
          flow: "OUT",
          amount: (22 * 5), // 110
          pot_id: null,
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          elim_id: null,
          sort_order: 41,
        },
        create: {
          id: "mon_41b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "EXPENSES",
          flow: "OUT",
          amount: (22 * 5), // 110
          pot_id: null,
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          elim_id: null,
          sort_order: 41,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_42b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "REFUNDS",
          flow: "OUT",
          amount: 0,
          pot_id: null,
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          elim_id: null,
          sort_order: 42,
        },
        create: {
          id: "mon_42b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "REFUNDS",
          flow: "OUT",
          amount: 0,
          pot_id: null,
          brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
          elim_id: null,
          sort_order: 42,
        },
      });
      // brackets handicap games 4-6
      money = await prisma.money.upsert({
        where: {
          id: "mon_43b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: (20 * 7 * 5) + (2 * 6 * 5), // 760
          pot_id: null,
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          elim_id: null,
          sort_order: 43,
        },
        create: {
          id: "mon_43b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: (20 * 7 * 5) + (2 * 6 * 5), // 760
          pot_id: null,
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          elim_id: null,
          sort_order: 43,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_44b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "EXPENSES",
          flow: "OUT",
          amount: (22 * 5), // 110
          pot_id: null,
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          elim_id: null,
          sort_order: 44,
        },
        create: {
          id: "mon_44b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "EXPENSES",
          flow: "OUT",
          amount: (22 * 5), // 110
          pot_id: null,
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          elim_id: null,
          sort_order: 44,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_45b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "REFUNDS",
          flow: "OUT",
          amount: 0,
          pot_id: null,
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          elim_id: null,
          sort_order: 45,
        },
        create: {
          id: "mon_45b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "REFUNDS",
          flow: "OUT",
          amount: 0,
          pot_id: null,
          brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
          elim_id: null,
          sort_order: 45,
        },
      });

      // elims scratch games 1-3
      money = await prisma.money.upsert({
        where: {
          id: "mon_46b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 75,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          sort_order: 46,
        },
        create: {
          id: "mon_46b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 75,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          sort_order: 46,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_47b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "EXPENSES",
          flow: "OUT",
          amount: 5,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          sort_order: 47,
        },
        create: {
          id: "mon_47b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "EXPENSES",
          flow: "OUT",
          amount: 5,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          sort_order: 47,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_48b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 75,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          sort_order: 48,
        },
        create: {
          id: "mon_48b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 75,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          sort_order: 48,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_49b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "EXPENSES",
          flow: "OUT",
          amount: 5,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          sort_order: 49,
        },
        create: {
          id: "mon_49b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          category: "EXPENSES",
          flow: "OUT",
          amount: 5,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          sort_order: 49,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_50b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 110,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          sort_order: 50,
        },
        create: {
          id: "mon_50b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 110,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          sort_order: 50,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_51b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "EXPENSES",
          flow: "OUT",
          amount: 5,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          sort_order: 51,
        },
        create: {
          id: "mon_51b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "EXPENSES",
          flow: "OUT",
          amount: 5,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          sort_order: 51,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_52b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 110,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          sort_order: 52,
        },
        create: {
          id: "mon_52b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "PRIZEFUND",
          flow: "OUT",
          amount: 110,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          sort_order: 52,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_53b6e6fcaa8343d0b18b56a71e8c160a",
        },
        update: {
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "EXPENSES",
          flow: "OUT",
          amount: 5,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          sort_order: 53,
        },
        create: {
          id: "mon_53b6e6fcaa8343d0b18b56a71e8c160a",
          event_id: "evt_4ff710c8493f4a218d2e2b045442974a",
          squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          category: "EXPENSES",
          flow: "OUT",
          amount: 5,
          pot_id: null,
          brkt_id: null,
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          sort_order: 53,
        },
      });
      return 53;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function moneyUpsert_NewYearsEve() {
    try {
      let money = await prisma.money.upsert({
        where: {
          id: "mon_a2b49fef395c43c7bc588e566b7efe91",
        },
        update: {
          event_id: "evt_9a58f0a486cb4e6c92ca3348702b1a62",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_578834e04e5e4885bbae79229d8b96e8",
          category: "ENTRIES",
          flow: "IN",
          amount: 320,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 1,
        },
        create: {
          id: "mon_a2b49fef395c43c7bc588e566b7efe91",
          event_id: "evt_9a58f0a486cb4e6c92ca3348702b1a62",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_578834e04e5e4885bbae79229d8b96e8",
          category: "ENTRIES",
          flow: "IN",
          amount: 320,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 1,
        },
      });
      money = await prisma.money.upsert({
        where: {
          id: "mon_a3b49fef395c43c7bc588e566b7efe91",
        },
        update: {
          event_id: "evt_9a58f0a486cb4e6c92ca3348702b1a62",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
          category: "ENTRIES",
          flow: "IN",
          amount: 280,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 2,
        },
        create: {
          id: "mon_a3b49fef395c43c7bc588e566b7efe91",
          event_id: "evt_9a58f0a486cb4e6c92ca3348702b1a62",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
          category: "ENTRIES",
          flow: "IN",
          amount: 280,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 2,
        },
      });
      return 2;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function moneyUpsert_ToDelete() {
    try {
      let money = await prisma.money.upsert({
        where: {
          id: "mon_b2b49fef395c43c7bc588e566b7efe91",
        },
        update: {
          event_id: "evt_9a58f0a486cb4e6c92ca3348702b1a62",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_24b1cd5dee0542038a1244fc2978e862",
          category: "ENTRIES",
          flow: "IN",
          amount: 1,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 3,
        },
        create: {
          id: "mon_b2b49fef395c43c7bc588e566b7efe91",
          event_id: "evt_9a58f0a486cb4e6c92ca3348702b1a62",
          squad_id: "sqd_3397da1adc014cf58c44e07c19914f71",
          div_id: "div_24b1cd5dee0542038a1244fc2978e862",
          category: "ENTRIES",
          flow: "IN",
          amount: 1,
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          sort_order: 3,
        },
      });
      return 1;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  try {
    const gpCount = await moneyUpsert_GoldPin();
    const ftCount = await moneysUpsert_FullTmnt();
    const nyCount = await moneyUpsert_NewYearsEve();
    const delCount = await moneyUpsert_ToDelete();

    console.log("Upserted moneys: ", gpCount + ftCount + nyCount + delCount);
    // console.log("Upserted potEntries: ", delCount);
    // 2 + 53 + 2 + 1 = 58
    return gpCount + ftCount + nyCount + delCount;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function divPfUpserts() {
  async function divPfUpsert_GoldPin() {
    try {
      let prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_ce55c52bd60d4943bb747590a03c9732",
        },
        update: {
          div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
          position: 1,
          amount: 300,
        },
        create: {
          id: "dpf_ce55c52bd60d4943bb747590a03c9732",
          div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
          position: 1,
          amount: 300,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_ce55c52bd60d4943bb747590a03c9733",
        },
        update: {
          div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
          position: 2,
          amount: 200,
        },
        create: {
          id: "dpf_ce55c52bd60d4943bb747590a03c9733",
          div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
          position: 2,
          amount: 200,
        },
      });
      return 2;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function divPfUpsert_FullTmnt() {
    try {
      let prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_801d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 1,
          amount: 562,
        },
        create: {
          id: "dpf_801d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 1,
          amount: 562,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_802d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 2,
          amount: 432,
        },
        create: {
          id: "dpf_802d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 2,
          amount: 432,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_803d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 3,
          amount: 330,
        },
        create: {
          id: "dpf_803d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 3,
          amount: 330,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_804d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 4,
          amount: 240,
        },
        create: {
          id: "dpf_804d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 4,
          amount: 240,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_805d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 5,
          amount: 200,
        },
        create: {
          id: "dpf_805d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 5,
          amount: 200,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_806d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 6,
          amount: 170,
        },
        create: {
          id: "dpf_806d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 6,
          amount: 170,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_807d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 7,
          amount: 140,
        },
        create: {
          id: "dpf_807d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 7,
          amount: 140,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_808d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 8,
          amount: 120,
        },
        create: {
          id: "dpf_808d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 8,
          amount: 120,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_809d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 9,
          amount: 100,
        },
        create: {
          id: "dpf_809d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0a",
          position: 9,
          amount: 100,
        },
      });

      // handicap division prize funds
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_810d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 1,
          amount: 614,
        },
        create: {
          id: "dpf_810d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 1,
          amount: 614,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_811d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 2,
          amount: 420,
        },
        create: {
          id: "dpf_811d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 2,
          amount: 420,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_812d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 3,
          amount: 320,
        },
        create: {
          id: "dpf_812d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 3,
          amount: 320,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_813d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 4,
          amount: 280,
        },
        create: {
          id: "dpf_813d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 4,
          amount: 280,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_814d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 5,
          amount: 240,
        },
        create: {
          id: "dpf_814d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 5,
          amount: 240,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_815d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 6,
          amount: 200,
        },
        create: {
          id: "dpf_815d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 6,
          amount: 200,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_816d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 7,
          amount: 170,
        },
        create: {
          id: "dpf_816d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 7,
          amount: 170,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_817d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 8,
          amount: 140,
        },
        create: {
          id: "dpf_817d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 8,
          amount: 140,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_818d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 9,
          amount: 120,
        },
        create: {
          id: "dpf_818d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 9,
          amount: 120,
        },
      });      
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_819d5496e32e4b94ba4affc8a4996cc2",
        },
        update: {
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 10,
          amount: 100,
        },
        create: {
          id: "dpf_819d5496e32e4b94ba4affc8a4996cc2",
          div_id: "div_99a3cae28786485bb7a036935f0f6a0b",
          position: 10,
          amount: 100,
        },
      });      

      return 19;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function divPfUpsert_NewYearsEve() {
    try {
      let prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_2516979e653f441b92646e7885cb3a50",
        },
        update: {
          div_id: "div_578834e04e5e4885bbae79229d8b96e8",
          position: 1,
          amount: 250,
        },
        create: {
          id: "dpf_2516979e653f441b92646e7885cb3a50",
          div_id: "div_578834e04e5e4885bbae79229d8b96e8",
          position: 1,
          amount: 250,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_2526979e653f441b92646e7885cb3a50",
        },
        update: {
          div_id: "div_578834e04e5e4885bbae79229d8b96e8",
          position: 2,
          amount: 150,
        },
        create: {
          id: "dpf_2526979e653f441b92646e7885cb3a50",
          div_id: "div_578834e04e5e4885bbae79229d8b96e8",
          position: 2,
          amount: 150,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_2536979e653f441b92646e7885cb3a50",
        },
        update: {
          div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
          position: 1,
          amount: 275,
        },
        create: {
          id: "dpf_2536979e653f441b92646e7885cb3a50",
          div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
          position: 1,
          amount: 275,
        },
      });
      prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_2546979e653f441b92646e7885cb3a50",
        },
        update: {
          div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
          position: 2,
          amount: 175,
        },
        create: {
          id: "dpf_2546979e653f441b92646e7885cb3a50",
          div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
          position: 2,
          amount: 175,
        },
      });
      return 4;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function divPfUpsert_ToDelete() {
    try {
      let prizeFund = await prisma.div_PF.upsert({
        where: {
          id: "dpf_880335b1a15845c8aeb59efad19d6100",
        },
        update: {
          div_id: "div_a9a3cae28786485bb7a036935f0f6a0a",
          position: 1,
          amount: 123,
        },
        create: {
          id: "dpf_880335b1a15845c8aeb59efad19d6100",
          div_id: "div_a9a3cae28786485bb7a036935f0f6a0a",
          position: 1,
          amount: 123,
        },
      });
      return 1;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  try {
    const gpCount = await divPfUpsert_GoldPin();
    const ftCount = await divPfUpsert_FullTmnt();
    const nyCount = await divPfUpsert_NewYearsEve();
    const delCount = await divPfUpsert_ToDelete();

    console.log("Upserted div_pf: ", gpCount + ftCount + nyCount + delCount);
    // 2 + 9 + 4 + 1 = 16
    return gpCount + ftCount + nyCount + delCount;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function potPfUpserts() {
  async function potPfUpsert_GoldPin() {
    try {
      let prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_59eac0c17bf74348b44041e97469ad76",
        },
        update: {
          pot_id: "pot_b2a7b02d761b4f5ab5438be84f642c3b",
          position: 1,
          amount: 50,
        },
        create: {
          id: "ppf_59eac0c17bf74348b44041e97469ad76",
          pot_id: "pot_b2a7b02d761b4f5ab5438be84f642c3b",
          position: 1,
          amount: 50,
        },
      });
      prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_0fed31aae5374e6690b6535ced1ebff5",
        },
        update: {
          pot_id: "pot_b2a7b02d761b4f5ab5438be84f642c3b",
          position: 2,
          amount: 10,
        },
        create: {
          id: "ppf_0fed31aae5374e6690b6535ced1ebff5",
          pot_id: "pot_b2a7b02d761b4f5ab5438be84f642c3b",
          position: 2,
          amount: 10,
        },
      });
      return 2;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function potPfUpsert_FullTmnt() {
    try {
      // pot scratch game
      let prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_42c133340c174d05ba7098930e2f0f90",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          position: 1,
          amount: 70,
        },
        create: {
          id: "ppf_42c133340c174d05ba7098930e2f0f90",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          position: 1,
          amount: 70,
        },
      });
      prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_97594d1f0f7043c48dacec19091d1494",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          position: 2,
          amount: 25,
        },
        create: {
          id: "ppf_97594d1f0f7043c48dacec19091d1494",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c185",
          position: 2,
          amount: 25,
        },
      });
      // pot - scratch last game
      prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_87415abe7ca444d898f14568961578bb",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          position: 1,
          amount: 55,
        },
        create: {
          id: "ppf_87415abe7ca444d898f14568961578bb",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          position: 1,
          amount: 55,
        },
      });
      prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_0d402ea969a448278c68f5fbfdc70cfe",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          position: 2,
          amount: 20,
        },
        create: {
          id: "ppf_0d402ea969a448278c68f5fbfdc70cfe",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b3",
          position: 2,
          amount: 20,
        },
      });
      // pot scratch series
      prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_87415abe7ca444d898f14568961578ee",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c186",
          position: 1,
          amount: 15,
        },
        create: {
          id: "ppf_87415abe7ca444d898f14568961578ee",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c186",
          position: 1,
          amount: 15,
        },
      });
      // pot handicap game
      prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_87415abe7ca444d898f14568961578cc",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          position: 1,
          amount: 78,
        },
        create: {
          id: "ppf_87415abe7ca444d898f14568961578cc",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          position: 1,
          amount: 78,
        },
      });
      prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_87415abe7ca444d898f14568961578dd",
        },
        update: {
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          position: 2,
          amount: 30,
        },
        create: {
          id: "ppf_87415abe7ca444d898f14568961578dd",
          pot_id: "pot_89fd8f787de942a1a92aaa2df3e7c187",
          position: 2,
          amount: 30,
        },
      });
      // pot handicap last game
      prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_87415abe7ca444d898f1456896157800",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          position: 1,
          amount: 200,
        },
        create: {
          id: "ppf_87415abe7ca444d898f1456896157800",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          position: 1,
          amount: 200,
        },
      });
      prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_87415abe7ca444d898f1456896157801",
        },
        update: {
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          position: 2,
          amount: 135,
        },
        create: {
          id: "ppf_87415abe7ca444d898f1456896157801",
          pot_id: "pot_aa5268ed78ad4a1599675b6a85d193b2",
          position: 2,
          amount: 135,
        },
      });

      return 5;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function potPfUpsert_NewYearsEve() {
    try {
      let prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_094a1a974e034940b847bef5b67a4b63",
        },
        update: {
          pot_id: "pot_791fb6d8a9a04cb4b3372e212da2a3b0",
          position: 1,
          amount: 40,
        },
        create: {
          id: "ppf_094a1a974e034940b847bef5b67a4b63",
          pot_id: "pot_791fb6d8a9a04cb4b3372e212da2a3b0",
          position: 1,
          amount: 40,
        },
      });
      prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_710eda589d3f4106abe78006195e328a",
        },
        update: {
          pot_id: "pot_791fb6d8a9a04cb4b3372e212da2a3b0",
          position: 2,
          amount: 10,
        },
        create: {
          id: "ppf_710eda589d3f4106abe78006195e328a",
          pot_id: "pot_791fb6d8a9a04cb4b3372e212da2a3b0",
          position: 2,
          amount: 10,
        },
      });
      prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_7e44498e84034bc1a080bfff569680bb",
        },
        update: {
          pot_id: "pot_781fb6d8a9a04cb4b3372e212da2a3b0",
          position: 1,
          amount: 80,
        },
        create: {
          id: "ppf_7e44498e84034bc1a080bfff569680bb",
          pot_id: "pot_781fb6d8a9a04cb4b3372e212da2a3b0",
          position: 1,
          amount: 80,
        },
      });
      prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_9032c654c42240d78eeea91de320049f",
        },
        update: {
          pot_id: "pot_781fb6d8a9a04cb4b3372e212da2a3b0",
          position: 2,
          amount: 20,
        },
        create: {
          id: "ppf_9032c654c42240d78eeea91de320049f",
          pot_id: "pot_781fb6d8a9a04cb4b3372e212da2a3b0",
          position: 2,
          amount: 20,
        },
      });
      prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_7e7d7dca4de74085b609030192aa15a5",
        },
        update: {
          pot_id: "pot_771fb6d8a9a04cb4b3372e212da2a3b0",
          position: 1,
          amount: 40,
        },
        create: {
          id: "ppf_7e7d7dca4de74085b609030192aa15a5",
          pot_id: "pot_771fb6d8a9a04cb4b3372e212da2a3b0",
          position: 1,
          amount: 40,
        },
      });
      prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_b14d1847af30480aa4123594b0072cb1",
        },
        update: {
          pot_id: "pot_771fb6d8a9a04cb4b3372e212da2a3b0",
          position: 2,
          amount: 10,
        },
        create: {
          id: "ppf_b14d1847af30480aa4123594b0072cb1",
          pot_id: "pot_771fb6d8a9a04cb4b3372e212da2a3b0",
          position: 2,
          amount: 10,
        },
      });      
      prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_560a2316645844bb9bdeb094911b9e9d",
        },
        update: {
          pot_id: "pot_761fb6d8a9a04cb4b3372e212da2a3b0",
          position: 1,
          amount: 75,
        },
        create: {
          id: "ppf_560a2316645844bb9bdeb094911b9e9d",
          pot_id: "pot_761fb6d8a9a04cb4b3372e212da2a3b0",
          position: 1,
          amount: 75,
        },
      });
      prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_840e009bd5bd4e4aa389ddd02df50f23",
        },
        update: {
          pot_id: "pot_761fb6d8a9a04cb4b3372e212da2a3b0",
          position: 2,
          amount: 15,
        },
        create: {
          id: "ppf_840e009bd5bd4e4aa389ddd02df50f23",
          pot_id: "pot_761fb6d8a9a04cb4b3372e212da2a3b0",
          position: 2,
          amount: 15,
        },
      });

      return 8;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function potPfUpsert_ToDelete() {
    try {
      let prizeFund = await prisma.pot_PF.upsert({
        where: {
          id: "ppf_af2a95c8c1e348acbaccf306f54a6087",
        },
        update: {
          pot_id: "pot_ab80213899ea424b938f52a062deacfe",
          position: 1,
          amount: 100,
        },
        create: {
          id: "ppf_af2a95c8c1e348acbaccf306f54a6087",
          pot_id: "pot_ab80213899ea424b938f52a062deacfe",
          position: 1,
          amount: 100,
        },
      });
      return 1;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  try {
    const gpCount = await potPfUpsert_GoldPin();
    const ftCount = await potPfUpsert_FullTmnt();
    const nyCount = await potPfUpsert_NewYearsEve();
    const delCount = await potPfUpsert_ToDelete();

    console.log("Upserted pot_pf: ", gpCount + ftCount + nyCount + delCount);
    // 2 + 4 + 8 + 1 = 15
    return gpCount + ftCount + nyCount + delCount;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function elimPfUpserts() {
  async function elimPfUpsert_GoldPin() {
    try {
      let prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_59eac0c17bf74348b44041e97469ad76",
        },
        update: {
          elim_id: "elm_45d884582e7042bb95b4818ccdd9974c",
          position: 1,
          amount: 50,
        },
        create: {
          id: "epf_59eac0c17bf74348b44041e97469ad76",
          elim_id: "elm_45d884582e7042bb95b4818ccdd9974c",
          position: 1,
          amount: 50,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_0fed31aae5374e6690b6535ced1ebff5",
        },
        update: {
          elim_id: "elm_45d884582e7042bb95b4818ccdd9974c",
          position: 2,
          amount: 20,
        },
        create: {
          id: "epf_0fed31aae5374e6690b6535ced1ebff5",
          elim_id: "elm_45d884582e7042bb95b4818ccdd9974c",
          position: 2,
          amount: 20,
        },
      });
      return 2;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function elimPfUpsert_FullTmnt() {
    try {
      // scratch elim games 1-3
      let prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_42c133340c174d05ba7098930e2f0f90",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          position: 1,
          amount: 30,
        },
        create: {
          id: "epf_42c133340c174d05ba7098930e2f0f90",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          position: 1,
          amount: 30,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_97594d1f0f7043c48dacec19091d1494",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          position: 2,
          amount: 20,
        },
        create: {
          id: "epf_97594d1f0f7043c48dacec19091d1494",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          position: 2,
          amount: 20,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_87415abe7ca444d898f14568961578bb",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          position: 3,
          amount: 15,
        },
        create: {
          id: "epf_87415abe7ca444d898f14568961578bb",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          position: 3,
          amount: 15,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_0d402ea969a448278c68f5fbfdc70cfe",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          position: 4,
          amount: 10,
        },
        create: {
          id: "epf_0d402ea969a448278c68f5fbfdc70cfe",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1e",
          position: 4,
          amount: 10,
        },
      });
      // scratch elim games 4-6
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_42c133340c174d05ba7098930e2f0f91",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          position: 1,
          amount: 30,
        },
        create: {
          id: "epf_42c133340c174d05ba7098930e2f0f91",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          position: 1,
          amount: 30,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_97594d1f0f7043c48dacec19091d1495",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          position: 2,
          amount: 20,
        },
        create: {
          id: "epf_97594d1f0f7043c48dacec19091d1495",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          position: 2,
          amount: 20,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_87415abe7ca444d898f14568961578bc",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          position: 3,
          amount: 15,
        },
        create: {
          id: "epf_87415abe7ca444d898f14568961578bc",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          position: 3,
          amount: 15,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_0d402ea969a448278c68f5fbfdc70cff",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          position: 4,
          amount: 10,
        },
        create: {
          id: "epf_0d402ea969a448278c68f5fbfdc70cff",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7e",
          position: 4,
          amount: 10,
        },
      });

      // handicap elim games 1-3
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_42c133340c174d05ba7098930e2f0100",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          position: 1,
          amount: 40,
        },
        create: {
          id: "epf_42c133340c174d05ba7098930e2f0100",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          position: 1,
          amount: 40,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_42c133340c174d05ba7098930e2f0101",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          position: 2,
          amount: 25,
        },
        create: {
          id: "epf_42c133340c174d05ba7098930e2f0101",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          position: 2,
          amount: 25,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_42c133340c174d05ba7098930e2f0102",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          position: 3,
          amount: 20,
        },
        create: {
          id: "epf_42c133340c174d05ba7098930e2f0102",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          position: 3,
          amount: 20,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_42c133340c174d05ba7098930e2f0103",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          position: 4,
          amount: 12,
        },
        create: {
          id: "epf_42c133340c174d05ba7098930e2f0103",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          position: 4,
          amount: 12,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_42c133340c174d05ba7098930e2f0104",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          position: 5,
          amount: 8,
        },
        create: {
          id: "epf_42c133340c174d05ba7098930e2f0104",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          position: 5,
          amount: 8,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_42c133340c174d05ba7098930e2f0105",
        },
        update: {
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          position: 6,
          amount: 5,
        },
        create: {
          id: "epf_42c133340c174d05ba7098930e2f0105",
          elim_id: "elm_c47a4ec07f824b0e93169ae78e8b4b1f",
          position: 6,
          amount: 5,
        },
      });

      // handicap elim games 4-6
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_42c133340c174d05ba7098930e2f0106",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          position: 1,
          amount: 40,
        },
        create: {
          id: "epf_42c133340c174d05ba7098930e2f0106",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          position: 1,
          amount: 40,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_42c133340c174d05ba7098930e2f0107",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          position: 2,
          amount: 25,
        },
        create: {
          id: "epf_42c133340c174d05ba7098930e2f0107",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          position: 2,
          amount: 25,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_42c133340c174d05ba7098930e2f0108",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          position: 3,
          amount: 20,
        },
        create: {
          id: "epf_42c133340c174d05ba7098930e2f0108",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          position: 3,
          amount: 20,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_42c133340c174d05ba7098930e2f0109",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          position: 4,
          amount: 12,
        },
        create: {
          id: "epf_42c133340c174d05ba7098930e2f0109",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          position: 4,
          amount: 12,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_42c133340c174d05ba7098930e2f010a",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          position: 5,
          amount: 8,
        },
        create: {
          id: "epf_42c133340c174d05ba7098930e2f010a",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          position: 5,
          amount: 8,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_42c133340c174d05ba7098930e2f010b",
        },
        update: {
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          position: 6,
          amount: 5,
        },
        create: {
          id: "epf_42c133340c174d05ba7098930e2f010b",
          elim_id: "elm_461eece3c50241e9925e9a520730ac7f",
          position: 6,
          amount: 5,
        },
      });

      return 20;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function elimPfUpsert_NewYearsEve() {
    try {
      let prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_094a1a974e034940b847bef5b67a4b63",
        },
        update: {
          elim_id: "elm_c01077494c2d4d9da166d697c08c28d2",
          position: 1,
          amount: 60,
        },
        create: {
          id: "epf_094a1a974e034940b847bef5b67a4b63",
          elim_id: "elm_c01077494c2d4d9da166d697c08c28d2",
          position: 1,
          amount: 60,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_710eda589d3f4106abe78006195e328a",
        },
        update: {
          elim_id: "elm_c01077494c2d4d9da166d697c08c28d2",
          position: 2,
          amount: 30,
        },
        create: {
          id: "epf_710eda589d3f4106abe78006195e328a",
          elim_id: "elm_c01077494c2d4d9da166d697c08c28d2",
          position: 2,
          amount: 30,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_7e44498e84034bc1a080bfff569680bb",
        },
        update: {
          elim_id: "elm_c02077494c2d4d9da166d697c08c28d2",
          position: 1,
          amount: 60,
        },
        create: {
          id: "epf_7e44498e84034bc1a080bfff569680bb",
          elim_id: "elm_c02077494c2d4d9da166d697c08c28d2",
          position: 1,
          amount: 60,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_9032c654c42240d78eeea91de320049f",
        },
        update: {
          elim_id: "elm_c02077494c2d4d9da166d697c08c28d2",
          position: 2,
          amount: 30,
        },
        create: {
          id: "epf_9032c654c42240d78eeea91de320049f",
          elim_id: "elm_c02077494c2d4d9da166d697c08c28d2",
          position: 2,
          amount: 30,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_7e7d7dca4de74085b609030192aa15a5",
        },
        update: {
          elim_id: "elm_c03077494c2d4d9da166d697c08c28d2",
          position: 1,
          amount: 60,
        },
        create: {
          id: "epf_7e7d7dca4de74085b609030192aa15a5",
          elim_id: "elm_c03077494c2d4d9da166d697c08c28d2",
          position: 1,
          amount: 60,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_b14d1847af30480aa4123594b0072cb1",
        },
        update: {
          elim_id: "elm_c03077494c2d4d9da166d697c08c28d2",
          position: 2,
          amount: 30,
        },
        create: {
          id: "epf_b14d1847af30480aa4123594b0072cb1",
          elim_id: "elm_c03077494c2d4d9da166d697c08c28d2",
          position: 2,
          amount: 30,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_560a2316645844bb9bdeb094911b9e9d",
        },
        update: {
          elim_id: "elm_c04077494c2d4d9da166d697c08c28d2",
          position: 1,
          amount: 40,
        },
        create: {
          id: "epf_560a2316645844bb9bdeb094911b9e9d",
          elim_id: "elm_c04077494c2d4d9da166d697c08c28d2",
          position: 1,
          amount: 40,
        },
      });
      prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_840e009bd5bd4e4aa389ddd02df50f23",
        },
        update: {
          elim_id: "elm_c04077494c2d4d9da166d697c08c28d2",
          position: 2,
          amount: 15,
        },
        create: {
          id: "epf_840e009bd5bd4e4aa389ddd02df50f23",
          elim_id: "elm_c04077494c2d4d9da166d697c08c28d2",
          position: 2,
          amount: 15,
        },
      });

      return 8;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  async function elimPfUpsert_ToDelete() {
    try {
      let prizeFund = await prisma.elim_PF.upsert({
        where: {
          id: "epf_af2a95c8c1e348acbaccf306f54a6087",
        },
        update: {
          elim_id: "elm_a47a4ec07f824b0e93169ae78e8b4b1e",
          position: 1,
          amount: 100,
        },
        create: {
          id: "epf_af2a95c8c1e348acbaccf306f54a6087",
          elim_id: "elm_a47a4ec07f824b0e93169ae78e8b4b1e",
          position: 1,
          amount: 100,
        },
      });
      return 1;
    } catch (error) {
      console.log(error);
      return -1;
    }
  }

  try {
    const gpCount = await elimPfUpsert_GoldPin();
    const ftCount = await elimPfUpsert_FullTmnt();
    const nyCount = await elimPfUpsert_NewYearsEve();
    const delCount = await elimPfUpsert_ToDelete();

    console.log("Upserted elim_pf: ", gpCount + ftCount + nyCount + delCount);
    // 2 + 8 + 8 + 1 = 19
    return gpCount + ftCount + nyCount + delCount;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function auditLogUpserts() {
  try {
    const { count }  = await prisma.auditLog.deleteMany();
    return count;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function main() {
  let count = await userUpsert();
  if (count < 0) return;

  count = await bowlUpsert();
  if (count < 0) return;

  count = await tmntUpsert();
  if (count < 0) return;

  count = await eventUpsert();
  if (count < 0) return;

  count = await divUpsert();
  if (count < 0) return;

  count = await squadUpsert();
  if (count < 0) return;

  count = await laneUpsert();
  if (count < 0) return;

  count = await stageUpsert();
  if (count < 0) return;

  count = await potsUpsert();
  if (count < 0) return;

  count = await brktUpsert();
  if (count < 0) return;

  count = await elimUpsert();
  if (count < 0) return;

  count = await playersUpsert();
  if (count < 0) return;

  count = await divEntryUpsert();
  if (count < 0) return;

  count = await potEntriesUpsert();
  if (count < 0) return;

  count = await brktEntriesUpsert();
  if (count < 0) return;

  count = await oneBrktsUpset();
  if (count < 0) return;

  count = await brktSeedsUpsert();
  if (count < 0) return;

  count = await elimEntriesUpsert();
  if (count < 0) return;

  count = await gamesUpsert();
  if (count < 0) return;

  count = await brktRefundsUpsert();
  if (count < 0) return;

  count = await moneysUpsert();
  if (count < 0) return;

  count = await divPfUpserts();
  if (count < 0) return;

  count = await potPfUpserts();
  if (count < 0) return;

  count = await elimPfUpserts();
  if (count < 0) return;

  count = await auditLogUpserts();
  if (count < 0) return;
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

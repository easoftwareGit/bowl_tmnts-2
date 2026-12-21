import "dotenv/config"; // make sure DATABASE_URL is loaded

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set in the environment");
}

const adapter = new PrismaPg({ connectionString });

const prisma = new PrismaClient({ adapter });

async function gamesUpsert_FullTmnt() {
  try {
    let deletedGames = await prisma.game.deleteMany({
      where: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        game_num: {
          gt: 0,
        },
      },
    })
    // Al Davis - Game 1
    let randomScore = 214;
    // randomScore = 214;
    randomScore = 242;
    let game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });
    
    // Bob Smith - Game 1
    randomScore = 228;
    game = await prisma.game.upsert({
      where: {
        id: "gam_3c7d8f6e4a024e6fb1b5e9f7d214c3b4",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_3c7d8f6e4a024e6fb1b5e9f7d214c3b4",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });
    
    // Curt Johnson - Game 1
    // randomScore = 209;
    randomScore = 203;
    game = await prisma.game.upsert({
      where: {
        id: "gam_4e1a2b5d8c9f4e7b6a0c3d2e5f9b7d1c",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_4e1a2b5d8c9f4e7b6a0c3d2e5f9b7d1c",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });
    
    // Don Brown - Game 1
    randomScore = 196;
    game = await prisma.game.upsert({
      where: {
        id: "gam_a4f19c2e7b8d4a63b0e5f1c9d2748a36",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_a4f19c2e7b8d4a63b0e5f1c9d2748a36",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Ed Taylor - Game 1
    randomScore = 217;
    game = await prisma.game.upsert({
      where: {
        id: "gam_73e2b8a1c5f94d60a7b3e9c218f46d5a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_73e2b8a1c5f94d60a7b3e9c218f46d5a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Fred Anderson - Game 1
    randomScore = 244;
    game = await prisma.game.upsert({
      where: {
        id: "gam_c8a3f571d2e64b09a4c7e1f593b826d0",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_c8a3f571d2e64b09a4c7e1f593b826d0",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Greg Smith - Game 1
    // randomScore = 183;
    randomScore = 188;
    game = await prisma.game.upsert({
      where: {
        id: "gam_19d7e4b2a6c843f5b0e8d31c7a925f64",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_19d7e4b2a6c843f5b0e8d31c7a925f64",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Hal Johnson - Game 1
    randomScore = 258;
    game = await prisma.game.upsert({
      where: {
        id: "gam_e5b27a9c4d163f80b6a1c8e734f92d5b",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_e5b27a9c4d163f80b6a1c8e734f92d5b",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Ian Brown - Game 1
    randomScore = 171;
    game = await prisma.game.upsert({
      where: {
        id: "gam_6f3a1d8b5c294e70a2f9b4d183c7e560",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_6f3a1d8b5c294e70a2f9b4d183c7e560",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Jim Williams - Game 1
    // randomScore = 225;
    randomScore = 194;
    game = await prisma.game.upsert({
      where: {
        id: "gam_b2c84e1f7a593d60e6b0f2a9c4158d73",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_b2c84e1f7a593d60e6b0f2a9c4158d73",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Kyle Jones - Game 1
    // randomScore = 202;
    randomScore = 204;
    game = await prisma.game.upsert({
      where: {
        id: "gam_4d9a7c2e1b653f80c8e4a6d219f375b0",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_4d9a7c2e1b653f80c8e4a6d219f375b0",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Lou Miller - Game 1
    randomScore = 269;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f1e63b8a4c275d90b7a2e5c819d436af",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_f1e63b8a4c275d90b7a2e5c819d436af",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });    

    // Mike Davis - Game 1
    randomScore = 231;
    game = await prisma.game.upsert({
      where: {
        id: "gam_8c1f4a7d2e9b5360c4a8f1d7b3e6259a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_8c1f4a7d2e9b5360c4a8f1d7b3e6259a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
        game_num: 1,
        score: randomScore,
      },
    });

    // Nate Smith - Game 1
    // randomScore = 188;
    randomScore = 210;
    game = await prisma.game.upsert({
      where: {
        id: "gam_3e7b1c9a5d264f80b2a6e4c8f1739d5b",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_3e7b1c9a5d264f80b2a6e4c8f1739d5b",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Otto Johnson - Game 1
    // randomScore = 264;
    randomScore = 212;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d5a2f8c1b6493e70a4d7c2e915f68b3a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d5a2f8c1b6493e70a4d7c2e915f68b3a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Pat Brown - Game 1
    // randomScore = 176;
    randomScore = 203;
    game = await prisma.game.upsert({
      where: {
        id: "gam_6b4e9a1d3c725f80e8a2d6c1b9473f5e",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_6b4e9a1d3c725f80e8a2d6c1b9473f5e",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Quincy Williams - Game 1
    randomScore = 219;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f2c7a4e18b5d3960c3e9a6d172f84b5c",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_f2c7a4e18b5d3960c3e9a6d172f84b5c",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Ray Garcia - Game 1
    randomScore = 247;
    game = await prisma.game.upsert({
      where: {
        id: "gam_1a6d8f3c5b724e90d9c4a7e2f6153b8c",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_1a6d8f3c5b724e90d9c4a7e2f6153b8c",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Paul Jones - Game 1
    randomScore = 174;    
    game = await prisma.game.upsert({
      where: {
        id: "gam_4af39a6fd2834024acb496c21bbe9761",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_4af39a6fd2834024acb496c21bbe9761",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });
        
    // Sam Smith - Game 1
    randomScore = 208;    
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f4",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f4",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });
    
    // Tom Johnson - Game 1
    randomScore = 159;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f5",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f5",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Uri Brown - Game 1
    randomScore = 220;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f6",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f6",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Vic Williams - Game 1
    randomScore = 215;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f7",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f7",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Wes Jones - Game 1
    randomScore = 260;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f8",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f8",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Xavier Garcia - Game 1
    randomScore = 160;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f9",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f9",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Yates Martinez - Game 1
    randomScore = 174;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1fa",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1fa",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Zack Smith - Game 1
    randomScore = 265;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1fb",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1fb",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Abby Brown - Game 1
    randomScore = 204;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1fc",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1fc",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Beth Johnson - Game 1
    randomScore = 163;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1fd",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1fd",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });    

    // Carol Williams - Game 1
    randomScore = 188;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1fe",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1fe",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Debra Davis - Game 1
    randomScore = 266;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1ff",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1ff",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Emily Garcia - Game 1
    randomScore = 230;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d200",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a31758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d200",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a31758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Faith Hopkins - Game 1
    randomScore = 221;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d201",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a32758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d201",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a32758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Gail Smith - Game 1
    randomScore = 151;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d202",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a33758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d202",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a33758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Helen Brown - Game 1
    randomScore = 252;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d203",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d203",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Jackie Johnson - Game 1
    randomScore = 263;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d204",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a35758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d204",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a35758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Kay Williams - Game 1
    randomScore = 217;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d205",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d205",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
        game_num: 1,
        score: randomScore,
      },
    });

    // Al Davis - Game 2
    randomScore = 150;     
    randomScore = 166; 
    // randomScore = 166; 
    // randomScore = 231; 
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f2",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_d9b0f7e8f1b84292a4e3ab711703d1f2",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });
    
    // Bob Smith - Game 2
    randomScore = 214;
    game = await prisma.game.upsert({
      where: {
        id: "gam_3c7d8f6e4a024e6fb1b5e9f7d214c3b5",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_3c7d8f6e4a024e6fb1b5e9f7d214c3b5",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });
    
    // Curt Johnson - Game 2
    randomScore = 266;
    game = await prisma.game.upsert({
      where: {
        id: "gam_4e1a2b5d8c9f4e7b6a0c3d2e5f9b7d1d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_4e1a2b5d8c9f4e7b6a0c3d2e5f9b7d1d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });
    
    // Don Brown - Game 2
    randomScore = 219;
    game = await prisma.game.upsert({
      where: {
        id: "gam_a4f19c2e7b8d4a63b0e5f1c9d2748a37",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_a4f19c2e7b8d4a63b0e5f1c9d2748a37",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Ed Taylor - Game 2
    randomScore = 184;
    game = await prisma.game.upsert({
      where: {
        id: "gam_73e2b8a1c5f94d60a7b3e9c218f46d5b",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_73e2b8a1c5f94d60a7b3e9c218f46d5b",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Fred Anderson - Game 2
    // randomScore = 154;
    randomScore = 233;
    game = await prisma.game.upsert({
      where: {
        id: "gam_c8a3f571d2e64b09a4c7e1f593b826d1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_c8a3f571d2e64b09a4c7e1f593b826d1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Greg Smith - Game 2
    // randomScore = 237;
    randomScore = 206;
    game = await prisma.game.upsert({
      where: {
        id: "gam_19d7e4b2a6c843f5b0e8d31c7a925f65",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_19d7e4b2a6c843f5b0e8d31c7a925f65",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Hal Johnson - Game 2
    randomScore = 171;
    game = await prisma.game.upsert({
      where: {
        id: "gam_e5b27a9c4d163f80b6a1c8e734f92d5c",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_e5b27a9c4d163f80b6a1c8e734f92d5c",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Ian Brown - Game 2
    randomScore = 232;
    game = await prisma.game.upsert({
      where: {
        id: "gam_6f3a1d8b5c294e70a2f9b4d183c7e561",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_6f3a1d8b5c294e70a2f9b4d183c7e561",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Jim Williams - Game 2
    // randomScore = 169;
    randomScore = 193;
    game = await prisma.game.upsert({
      where: {
        id: "gam_b2c84e1f7a593d60e6b0f2a9c4158d74",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_b2c84e1f7a593d60e6b0f2a9c4158d74",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Kyle Jones - Game 2
    // randomScore = 219;
    randomScore = 203;
    game = await prisma.game.upsert({
      where: {
        id: "gam_4d9a7c2e1b653f80c8e4a6d219f375b1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_4d9a7c2e1b653f80c8e4a6d219f375b1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Lou Miller - Game 2
    randomScore = 187;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f1e63b8a4c275d90b7a2e5c819d436a0",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_f1e63b8a4c275d90b7a2e5c819d436a0",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });    

    // Mike Davis - Game 2
    randomScore = 237;
    game = await prisma.game.upsert({
      where: {
        id: "gam_8c1f4a7d2e9b5360c4a8f1d7b3e6259b",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_8c1f4a7d2e9b5360c4a8f1d7b3e6259b",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
        game_num: 2,
        score: randomScore,
      },
    });

    // Nate Smith - Game 2
    randomScore = 173;
    // randomScore = 233;
    game = await prisma.game.upsert({
      where: {
        id: "gam_3e7b1c9a5d264f80b2a6e4c8f1739d5c",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_3e7b1c9a5d264f80b2a6e4c8f1739d5c",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Otto Johnson - Game 2
    // randomScore = 220;
    // randomScore = 211;
    randomScore = 210;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d5a2f8c1b6493e70a4d7c2e915f68b3b",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_d5a2f8c1b6493e70a4d7c2e915f68b3b",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Pat Brown - Game 2
    // randomScore = 154;
    randomScore = 202;
    game = await prisma.game.upsert({
      where: {
        id: "gam_6b4e9a1d3c725f80e8a2d6c1b9473f5f",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_6b4e9a1d3c725f80e8a2d6c1b9473f5f",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Quincy Williams - Game 2
    randomScore = 160;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f2c7a4e18b5d3960c3e9a6d172f84b5d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_f2c7a4e18b5d3960c3e9a6d172f84b5d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Ray Garcia - Game 2
    randomScore = 153;
    game = await prisma.game.upsert({
      where: {
        id: "gam_1a6d8f3c5b724e90d9c4a7e2f6153b8d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_1a6d8f3c5b724e90d9c4a7e2f6153b8d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Paul Jones - Game 2
    randomScore = 161;
    // randomScore = 161;
    randomScore = 192;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d254ddd9a8f84d1aa9c484ba19940a0a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_d254ddd9a8f84d1aa9c484ba19940a0a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });
        
    // Sam Smith - Game 2
    // randomScore = 159;
    randomScore = 207;
    // randomScore = 206;
    game = await prisma.game.upsert({
      where: {
        id: "gam_1bae77a91a9d40b9a0f20ca418c6593e",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_1bae77a91a9d40b9a0f20ca418c6593e",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });
    
    // Tom Johnson - Game 2
    randomScore = 222;
    game = await prisma.game.upsert({
      where: {
        id: "gam_dd961fe875ad4065868ba3d6c8a9b3eb",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_dd961fe875ad4065868ba3d6c8a9b3eb",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Uri Brown - Game 2
    randomScore = 266;
    game = await prisma.game.upsert({
      where: {
        id: "gam_0f7e4db53a71479ea3464336460be86b",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_0f7e4db53a71479ea3464336460be86b",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Vic Williams - Game 2
    randomScore = 169;
    game = await prisma.game.upsert({
      where: {
        id: "gam_83037397a50c46bfae8aa4bd5d1a7d66",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_83037397a50c46bfae8aa4bd5d1a7d66",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Wes Jones - Game 2
    randomScore = 161;
    game = await prisma.game.upsert({
      where: {
        id: "gam_de174f7a0c8b440cb9f5efde0e118410",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_de174f7a0c8b440cb9f5efde0e118410",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Xavier Garcia - Game 2
    randomScore = 197;
    game = await prisma.game.upsert({
      where: {
        id: "gam_4eebbdb6887447f2bd56e339dfecf0a2",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_4eebbdb6887447f2bd56e339dfecf0a2",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Yates Martinez - Game 2
    randomScore = 228;
    game = await prisma.game.upsert({
      where: {
        id: "gam_a4f6920782a34ab192a491c966f98460",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_a4f6920782a34ab192a491c966f98460",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Zack Smith - Game 2
    randomScore = 158;
    game = await prisma.game.upsert({
      where: {
        id: "gam_eb4c76fc979745eca8baa5d4c8abc610",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_eb4c76fc979745eca8baa5d4c8abc610",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Abby Brown - Game 2
    randomScore = 187;
    game = await prisma.game.upsert({
      where: {
        id: "gam_3835b1e7c040498fb30d7fea9718bf83",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_3835b1e7c040498fb30d7fea9718bf83",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Beth Johnson - Game 2
    randomScore = 257;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d6ce5792e1744af99606ab8b21305160",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_d6ce5792e1744af99606ab8b21305160",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });    

    // Carol Williams - Game 2
    randomScore = 186;
    game = await prisma.game.upsert({
      where: {
        id: "gam_3cb006ae68814bbda5fcdc41ff54c589",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_3cb006ae68814bbda5fcdc41ff54c589",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Debra Davis - Game 2
    randomScore = 259;
    game = await prisma.game.upsert({
      where: {
        id: "gam_4bdcff8931834204bfc0db239242b07a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_4bdcff8931834204bfc0db239242b07a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Emily Garcia - Game 2
    randomScore = 251;
    game = await prisma.game.upsert({
      where: {
        id: "gam_eca0cffdf5d945e0aa3a656f9fac1264",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a31758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_eca0cffdf5d945e0aa3a656f9fac1264",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a31758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Faith Hopkins - Game 2
    randomScore = 255;
    game = await prisma.game.upsert({
      where: {
        id: "gam_a4d30466b5904c33a76a14923a06061b",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a32758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_a4d30466b5904c33a76a14923a06061b",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a32758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Gail Smith - Game 2
    randomScore = 262;
    game = await prisma.game.upsert({
      where: {
        id: "gam_411939eb348743d4892e8ef1cd034824",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a33758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_411939eb348743d4892e8ef1cd034824",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a33758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Helen Brown - Game 2
    randomScore = 155;
    game = await prisma.game.upsert({
      where: {
        id: "gam_96870c718be1446888e760f1f2f7240c",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_96870c718be1446888e760f1f2f7240c",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Jackie Johnson - Game 2
    randomScore = 223;
    game = await prisma.game.upsert({
      where: {
        id: "gam_86dbb41374bd433181bb6433aa1eab15",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a35758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_86dbb41374bd433181bb6433aa1eab15",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a35758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Kay Williams - Game 2
    randomScore = 202;
    game = await prisma.game.upsert({
      where: {
        id: "gam_5e9664c165844e899d906d034ea0b5a6",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_5e9664c165844e899d906d034ea0b5a6",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
        game_num: 2,
        score: randomScore,
      },
    });

    // Al Davis - Game 3
    randomScore = 179;    
    // randomScore = 217;
    game = await prisma.game.upsert({
      where: {
        id: "gam_c3cde28964b544f29e3ff1c1ce7a6135",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_c3cde28964b544f29e3ff1c1ce7a6135",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Bob Smith - Game 3
    randomScore = 229;
    game = await prisma.game.upsert({
      where: {
        id: "gam_cb66979778ae468ca9b4be8258004e71",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_cb66979778ae468ca9b4be8258004e71",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Curt Johnson - Game 3
    // randomScore = 218;
    randomScore = 173;
    game = await prisma.game.upsert({
      where: {
        id: "gam_7c548076575f4973805c4cc06847a545",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_7c548076575f4973805c4cc06847a545",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Don Brown - Game 3
    // randomScore = 164;
    randomScore = 205;
    game = await prisma.game.upsert({
      where: {
        id: "gam_90c717a52eb74d2885e164603b59227c",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_90c717a52eb74d2885e164603b59227c",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Ed Taylor - Game 3
    randomScore = 181;
    game = await prisma.game.upsert({
      where: {
        id: "gam_35c35559ea4146f0bce56642211df76a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_35c35559ea4146f0bce56642211df76a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Fred Anderson - Game 3
    // randomScore = 158;
    // randomScore = 179;
    randomScore = 219;
    game = await prisma.game.upsert({
      where: {
        id: "gam_137967cf65d443adbdc0c505b89a63fe",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_137967cf65d443adbdc0c505b89a63fe",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Greg Smith - Game 3
    // randomScore = 155;
    randomScore = 218;
    game = await prisma.game.upsert({
      where: {
        id: "gam_697f9798a58548be8dd075055b8d5b60",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_697f9798a58548be8dd075055b8d5b60",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Hal Johnson - Game 3
    // randomScore = 174;
    randomScore = 186;
    game = await prisma.game.upsert({
      where: {
        id: "gam_c6ed63d8e17b45edbf9f973edc889bb6",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_c6ed63d8e17b45edbf9f973edc889bb6",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Ian Brown - Game 3
    randomScore = 182;
    game = await prisma.game.upsert({
      where: {
        id: "gam_1ddd2bcb99aa4302a993e5594b76d2d3",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_1ddd2bcb99aa4302a993e5594b76d2d3",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Jim Williams - Game 3
    randomScore = 192;
    game = await prisma.game.upsert({
      where: {
        id: "gam_e9e60e96ff6a41918802a13ee575619d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_e9e60e96ff6a41918802a13ee575619d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Kyle Jones - Game 3
    // randomScore = 188;
    randomScore = 215;
    game = await prisma.game.upsert({
      where: {
        id: "gam_33554e484afb42a595b0995b60a0d2d1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_33554e484afb42a595b0995b60a0d2d1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Lou Miller - Game 3
    randomScore = 225;
    game = await prisma.game.upsert({
      where: {
        id: "gam_7b8596a3db32457a97add1019e7cab7f",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_7b8596a3db32457a97add1019e7cab7f",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Mike Davis - Game 3
    randomScore = 226;
    game = await prisma.game.upsert({
      where: {
        id: "gam_62a379043b5f42f8a131fbb9f62227b6",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_62a379043b5f42f8a131fbb9f62227b6",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
        game_num: 3,
        score: randomScore,
      },
    });

    // Nate Smith - Game 3
    // randomScore = 214;
    randomScore = 219;
    game = await prisma.game.upsert({
      where: {
        id: "gam_93bfd9dcb617478ab5cf3369a40ef778",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_93bfd9dcb617478ab5cf3369a40ef778",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Otto Johnson - Game 3
    randomScore = 163;
    game = await prisma.game.upsert({
      where: {
        id: "gam_c8e8b95c59a74473b22a33132790e67f",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_c8e8b95c59a74473b22a33132790e67f",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Pat Brown - Game 3
    randomScore = 191;
    game = await prisma.game.upsert({
      where: {
        id: "gam_75a6a8235d1244188e747c87c0fd413b",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_75a6a8235d1244188e747c87c0fd413b",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Quincy Williams - Game 3
    randomScore = 220;
    game = await prisma.game.upsert({
      where: {
        id: "gam_2c2c127c32ae475abb251569c1399a76",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_2c2c127c32ae475abb251569c1399a76",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Ray Garcia - Game 3
    randomScore = 266;
    game = await prisma.game.upsert({
      where: {
        id: "gam_e8d76dcf668f454aa25ce8bc8c3de5be",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_e8d76dcf668f454aa25ce8bc8c3de5be",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Paul Jones - Game 3
    randomScore = 204;
    game = await prisma.game.upsert({
      where: {
        id: "gam_51d0e68af48345a38ea2363b3b097b75",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_51d0e68af48345a38ea2363b3b097b75",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Sam Smith - Game 3
    // randomScore = 258;
    // randomScore = 192;
    randomScore = 219;
    game = await prisma.game.upsert({
      where: {
        id: "gam_a13d976dfb694026884f95fa8e708a57",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_a13d976dfb694026884f95fa8e708a57",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Tom Johnson - Game 3
    randomScore = 186;
    game = await prisma.game.upsert({
      where: {
        id: "gam_630272a977a246348940a6ffda74f0f7",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_630272a977a246348940a6ffda74f0f7",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Uri Brown - Game 3
    randomScore = 233;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d2598222356f4f59bd5e63dc68c95754",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_d2598222356f4f59bd5e63dc68c95754",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Vic Williams - Game 3
    randomScore = 175;
    game = await prisma.game.upsert({
      where: {
        id: "gam_48f3688716c647098186b3a718019ed1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_48f3688716c647098186b3a718019ed1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Wes Jones - Game 3
    randomScore = 219;
    game = await prisma.game.upsert({
      where: {
        id: "gam_35b1598da8a24f86abe2be8c7e7c7fbb",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_35b1598da8a24f86abe2be8c7e7c7fbb",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Xavier Garcia - Game 3
    randomScore = 164;
    game = await prisma.game.upsert({
      where: {
        id: "gam_b19aab90131f4b168adf043d745cf2ab",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_b19aab90131f4b168adf043d745cf2ab",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Yates Martinez - Game 3
    randomScore = 267;
    game = await prisma.game.upsert({
      where: {
        id: "gam_91f1696f11e246ef9ee8682456437920",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_91f1696f11e246ef9ee8682456437920",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Zack Smith - Game 3
    randomScore = 193;
    game = await prisma.game.upsert({
      where: {
        id: "gam_ed24d47565a744b4b78ae683731b2688",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_ed24d47565a744b4b78ae683731b2688",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Abby Brown - Game 3
    randomScore = 247;
    game = await prisma.game.upsert({
      where: {
        id: "gam_26e16cd3ed13480190ec84113c63059d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_26e16cd3ed13480190ec84113c63059d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Beth Johnson - Game 3
    randomScore = 211;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f078761894184422ab9e1af094537b40",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_f078761894184422ab9e1af094537b40",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Carol Williams - Game 3
    randomScore = 153;
    game = await prisma.game.upsert({
      where: {
        id: "gam_9b013a2d1a7d4f95a4281f791b5ad082",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_9b013a2d1a7d4f95a4281f791b5ad082",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Debra Davis - Game 3
    randomScore = 226;
    game = await prisma.game.upsert({
      where: {
        id: "gam_70a59bb0c54148bab395f24b66dc29cf",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_70a59bb0c54148bab395f24b66dc29cf",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Emily Garcia - Game 3
    randomScore = 270;
    game = await prisma.game.upsert({
      where: {
        id: "gam_2b42770615804badbfce652c8a9331a0",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a31758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_2b42770615804badbfce652c8a9331a0",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a31758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Faith Hopkins - Game 3
    randomScore = 182;
    game = await prisma.game.upsert({
      where: {
        id: "gam_131b7fd3fc2b46099e087ce990576098",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a32758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_131b7fd3fc2b46099e087ce990576098",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a32758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Gail Smith - Game 3
    randomScore = 239;
    game = await prisma.game.upsert({
      where: {
        id: "gam_83fe72c0ab98442f98b973198bb14f97",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a33758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_83fe72c0ab98442f98b973198bb14f97",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a33758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Helen Brown - Game 3
    randomScore = 168;
    game = await prisma.game.upsert({
      where: {
        id: "gam_bb46205b64864c7193ec0fe2d157a4a2",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_bb46205b64864c7193ec0fe2d157a4a2",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Jackie Johnson - Game 3
    randomScore = 252;
    game = await prisma.game.upsert({
      where: {
        id: "gam_6eb6ce9343e94431b27140f51dfcb452",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a35758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_6eb6ce9343e94431b27140f51dfcb452",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a35758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Kay Williams - Game 3
    randomScore = 195;
    game = await prisma.game.upsert({
      where: {
        id: "gam_c876297a0acf4e2391ca0580f8d0f9b1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_c876297a0acf4e2391ca0580f8d0f9b1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
        game_num: 3,
        score: randomScore,
      },
    });

    // Al Davis - Game 4
    randomScore = 238;
    game = await prisma.game.upsert({
      where: {
        id: "gam_3d0f61e487c84f00a829173d952bc3af",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_3d0f61e487c84f00a829173d952bc3af",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Bob Smith - Game 4
    randomScore = 183;
    game = await prisma.game.upsert({
      where: {
        id: "gam_7ac63d07a5864d51bf3fbf30ccf5ad3e",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_7ac63d07a5864d51bf3fbf30ccf5ad3e",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Curt Johnson - Game 4
    randomScore = 259;
    game = await prisma.game.upsert({
      where: {
        id: "gam_1e25d8aacf2147edaf15a9d42c891ad7",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_1e25d8aacf2147edaf15a9d42c891ad7",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Don Brown - Game 4
    randomScore = 211;
    game = await prisma.game.upsert({
      where: {
        id: "gam_fcb4a0c583a64e11b54740e5a84e9950",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_fcb4a0c583a64e11b54740e5a84e9950",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Ed Taylor - Game 4
    randomScore = 176;
    game = await prisma.game.upsert({
      where: {
        id: "gam_ba5c28105b414f5e92db63359055ed80",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_ba5c28105b414f5e92db63359055ed80",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Fred Anderson - Game 4
    randomScore = 197;
    game = await prisma.game.upsert({
      where: {
        id: "gam_20e06c455ebc4d229c3461559670af26",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_20e06c455ebc4d229c3461559670af26",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Greg Smith - Game 4
    randomScore = 264;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d68c33c7340d4b9a858aec9ec95c34a6",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_d68c33c7340d4b9a858aec9ec95c34a6",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Hal Johnson - Game 4
    randomScore = 155;
    game = await prisma.game.upsert({
      where: {
        id: "gam_592e99a790f648a5bd55235bbfd89b74",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_592e99a790f648a5bd55235bbfd89b74",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Ian Brown - Game 4
    randomScore = 225;
    game = await prisma.game.upsert({
      where: {
        id: "gam_73b596d6a2f74eeb8746601e53ab0859",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_73b596d6a2f74eeb8746601e53ab0859",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Jim Williams - Game 4
    randomScore = 201;
    game = await prisma.game.upsert({
      where: {
        id: "gam_43a05ef5ac1746c9a6cf9994bc2184e8",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_43a05ef5ac1746c9a6cf9994bc2184e8",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Kyle Jones - Game 4
    randomScore = 244;
    game = await prisma.game.upsert({
      where: {
        id: "gam_4eb8e85525dc43db9492137dd58dfdc7",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_4eb8e85525dc43db9492137dd58dfdc7",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Lou Miller - Game 4
    randomScore = 169;
    game = await prisma.game.upsert({
      where: {
        id: "gam_98e63ed7ea514cb79b4449224d79aadd",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_98e63ed7ea514cb79b4449224d79aadd",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Mike Davis - Game 4
    randomScore = 231;
    game = await prisma.game.upsert({
      where: {
        id: "gam_e4e7dcf0902c45339e6932e7efbcdb90",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_e4e7dcf0902c45339e6932e7efbcdb90",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
        game_num: 4,
        score: randomScore,
      },
    });

    // Nate Smith - Game 4
    randomScore = 216;
    game = await prisma.game.upsert({
      where: {
        id: "gam_656153da70ca4f158c26f994ae8a2bfa",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_656153da70ca4f158c26f994ae8a2bfa",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Otto Johnson - Game 4
    randomScore = 193;
    game = await prisma.game.upsert({
      where: {
        id: "gam_2ad97dc9af354e8996ac0d04047bb39f",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_2ad97dc9af354e8996ac0d04047bb39f",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Pat Brown - Game 4
    randomScore = 252;
    game = await prisma.game.upsert({
      where: {
        id: "gam_875c63e3c79b4d69bc8f498ba46b9a5e",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_875c63e3c79b4d69bc8f498ba46b9a5e",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Quincy Williams - Game 4
    randomScore = 186;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d4ec780bd05e4628ad8bdce956f65f57",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_d4ec780bd05e4628ad8bdce956f65f57",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Ray Garcia - Game 4
    randomScore = 267;
    game = await prisma.game.upsert({
      where: {
        id: "gam_88d8324373df44eb8751d35c2ad52e4e",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_88d8324373df44eb8751d35c2ad52e4e",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Paul Jones - Game 4
    randomScore = 229;
    game = await prisma.game.upsert({
      where: {
        id: "gam_3b317ca40eb44287b2829a9ccfb1aad4",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_3b317ca40eb44287b2829a9ccfb1aad4",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Sam Smith - Game 4
    randomScore = 171;
    game = await prisma.game.upsert({
      where: {
        id: "gam_cded9371fedb4e31b0451d322db25b58",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_cded9371fedb4e31b0451d322db25b58",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Tom Johnson - Game 4
    randomScore = 177;
    game = await prisma.game.upsert({
      where: {
        id: "gam_a69f97213e7e462cad6f5ce78ecd2eb8",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_a69f97213e7e462cad6f5ce78ecd2eb8",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Uri Brown - Game 4
    randomScore = 227;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f89fb52b1f2b404891ad0ad70c7c0a29",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_f89fb52b1f2b404891ad0ad70c7c0a29",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Vic Williams - Game 4
    randomScore = 155;
    game = await prisma.game.upsert({
      where: {
        id: "gam_30f39be91f5041e280a2beb0365928ca",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_30f39be91f5041e280a2beb0365928ca",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Wes Jones - Game 4
    randomScore = 189;
    game = await prisma.game.upsert({
      where: {
        id: "gam_0923f5ef6f1d4050b1592a086cb22e67",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_0923f5ef6f1d4050b1592a086cb22e67",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Xavier Garcia - Game 4
    randomScore = 218;
    game = await prisma.game.upsert({
      where: {
        id: "gam_51f38a58e10148ac832dd4612f9b6dee",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_51f38a58e10148ac832dd4612f9b6dee",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Yates Martinez - Game 4
    randomScore = 158;
    game = await prisma.game.upsert({
      where: {
        id: "gam_ee2ea04eb40e4d67a0de0346eadd8c32",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_ee2ea04eb40e4d67a0de0346eadd8c32",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Zack Smith - Game 4
    randomScore = 198;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f8c8738a508240cc9675d3f07288304b",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_f8c8738a508240cc9675d3f07288304b",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Abby Brown - Game 4
    randomScore = 232;
    game = await prisma.game.upsert({
      where: {
        id: "gam_411facabf65047df900ddcda3c0b9939",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_411facabf65047df900ddcda3c0b9939",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Beth Johnson - Game 4
    randomScore = 260;
    game = await prisma.game.upsert({
      where: {
        id: "gam_e8bb426d95a74eb1bf422c40d50fe840",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_e8bb426d95a74eb1bf422c40d50fe840",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Carol Williams - Game 4
    randomScore = 225;
    game = await prisma.game.upsert({
      where: {
        id: "gam_bd319e618bed4ee7be2151924f43f932",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_bd319e618bed4ee7be2151924f43f932",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Debra Davis - Game 4
    randomScore = 156;
    game = await prisma.game.upsert({
      where: {
        id: "gam_85a2ee2d088a4ca6a6951fd93ffb0d6e",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_85a2ee2d088a4ca6a6951fd93ffb0d6e",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Emily Garcia - Game 4
    randomScore = 249;
    game = await prisma.game.upsert({
      where: {
        id: "gam_dfcebeafa02540b8b325c57dd95c7d44",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a31758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_dfcebeafa02540b8b325c57dd95c7d44",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a31758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Faith Hopkins - Game 4
    randomScore = 255;
    game = await prisma.game.upsert({
      where: {
        id: "gam_6843363f1db84756bb1d1e6c0c6485fd",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a32758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_6843363f1db84756bb1d1e6c0c6485fd",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a32758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Gail Smith - Game 4
    // randomScore = 269;
    randomScore = 300;
    game = await prisma.game.upsert({
      where: {
        id: "gam_10500a30fd8e4f2f94a1716547bd4732",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a33758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_10500a30fd8e4f2f94a1716547bd4732",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a33758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Helen Brown - Game 4
    randomScore = 230;
    game = await prisma.game.upsert({
      where: {
        id: "gam_1f03796fafad40d0b4207452f0e933dc",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_1f03796fafad40d0b4207452f0e933dc",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Jackie Johnson - Game 4
    randomScore = 151;
    game = await prisma.game.upsert({
      where: {
        id: "gam_4d6b43b2da7642589ae871e6809758b2",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a35758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_4d6b43b2da7642589ae871e6809758b2",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a35758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Kay Williams - Game 4
    randomScore = 251;
    game = await prisma.game.upsert({
      where: {
        id: "gam_2b1ae4af9a1340979c026ce715442046",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_2b1ae4af9a1340979c026ce715442046",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
        game_num: 4,
        score: randomScore,
      },
    });

    // Al Davis - Game 5
    randomScore = 224;
    game = await prisma.game.upsert({
      where: {
        id: "gam_6df38b8c9f3e4ab0a73f2f570e1ef684",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_6df38b8c9f3e4ab0a73f2f570e1ef684",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Bob Smith - Game 5
    randomScore = 181;
    game = await prisma.game.upsert({
      where: {
        id: "gam_4b2e5f4b7b6a4d8c81a588f09f197349",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_4b2e5f4b7b6a4d8c81a588f09f197349",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Curt Johnson - Game 5
    randomScore = 263;
    game = await prisma.game.upsert({
      where: {
        id: "gam_2d2fef169b5d46e390cc31974f7549c7",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_2d2fef169b5d46e390cc31974f7549c7",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Don Brown - Game 5
    randomScore = 208;
    game = await prisma.game.upsert({
      where: {
        id: "gam_8c2d17a9f09343c8986e89ba9fdd5db1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_8c2d17a9f09343c8986e89ba9fdd5db1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Ed Taylor - Game 5
    randomScore = 172;
    game = await prisma.game.upsert({
      where: {
        id: "gam_eb59e4909d7a47abb7247cbf7cc4a087",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_eb59e4909d7a47abb7247cbf7cc4a087",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Fred Anderson - Game 5
    randomScore = 197;
    game = await prisma.game.upsert({
      where: {
        id: "gam_1811c0fa6b344b5882966eb6a919716e",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_1811c0fa6b344b5882966eb6a919716e",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Greg Smith - Game 5
    randomScore = 250;
    game = await prisma.game.upsert({
      where: {
        id: "gam_44f247fd535e4bbdb71e8d584c393db0",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_44f247fd535e4bbdb71e8d584c393db0",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Hal Johnson - Game 5
    randomScore = 166;
    game = await prisma.game.upsert({
      where: {
        id: "gam_523a5ec173964f02b899fe52ccf8deca",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_523a5ec173964f02b899fe52ccf8deca",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Ian Brown - Game 5
    randomScore = 229;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f565ca7ef1fe447bb5662d9d97551251",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_f565ca7ef1fe447bb5662d9d97551251",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Jim Williams - Game 5
    randomScore = 189;
    game = await prisma.game.upsert({
      where: {
        id: "gam_4a3474312f3a451ea0f4ac4036d7dc8f",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_4a3474312f3a451ea0f4ac4036d7dc8f",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Kyle Jones - Game 5
    randomScore = 216;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d153343d5e1449989816511602ccd4f3",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_d153343d5e1449989816511602ccd4f3",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Lou Miller - Game 5
    randomScore = 154;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f3cc1092dbfe451fa513320434f09220",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_f3cc1092dbfe451fa513320434f09220",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Mike Davis - Game 5
    randomScore = 242;
    game = await prisma.game.upsert({
      where: {
        id: "gam_bfb990aa76a74c4289fa489223826d90",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_bfb990aa76a74c4289fa489223826d90",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
        game_num: 5,
        score: randomScore,
      },
    });

    // Nate Smith - Game 5
    randomScore = 205;
    game = await prisma.game.upsert({
      where: {
        id: "gam_66f05cd55d8c4f648ed92466adf87b80",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_66f05cd55d8c4f648ed92466adf87b80",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Otto Johnson - Game 5
    randomScore = 183;
    game = await prisma.game.upsert({
      where: {
        id: "gam_a81f7133e313408eb358169972fd8517",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_a81f7133e313408eb358169972fd8517",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Pat Brown - Game 5
    randomScore = 268;
    game = await prisma.game.upsert({
      where: {
        id: "gam_97bb4d9942ae4770b64e00b8cc1c0698",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_97bb4d9942ae4770b64e00b8cc1c0698",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Quincy Williams - Game 5
    randomScore = 159;
    game = await prisma.game.upsert({
      where: {
        id: "gam_1cc065f8f877408cb01ab002c6ad286a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_1cc065f8f877408cb01ab002c6ad286a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Ray Garcia - Game 5
    randomScore = 236;
    game = await prisma.game.upsert({
      where: {
        id: "gam_2a88abf73ec946f7b1853de10cf2c263",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_2a88abf73ec946f7b1853de10cf2c263",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Paul Jones - Game 5
    randomScore = 214;
    game = await prisma.game.upsert({
      where: {
        id: "gam_7e4a40d3a5d64b47a816c51f6c905f8d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_7e4a40d3a5d64b47a816c51f6c905f8d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Sam Smith - Game 5
    randomScore = 168;
    game = await prisma.game.upsert({
      where: {
        id: "gam_2707655672b948e9a8492536cb761ece",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_2707655672b948e9a8492536cb761ece",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Tom Johnson - Game 5
    randomScore = 242;
    game = await prisma.game.upsert({
      where: {
        id: "gam_91a8b27888994c9ea5088f4fa8c3951b",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_91a8b27888994c9ea5088f4fa8c3951b",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Uri Brown - Game 5
    randomScore = 193;
    game = await prisma.game.upsert({
      where: {
        id: "gam_fbe84cd0193d46fdbe5ed5fe4d2a769a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_fbe84cd0193d46fdbe5ed5fe4d2a769a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Vic Williams - Game 5
    randomScore = 257;
    game = await prisma.game.upsert({
      where: {
        id: "gam_bfbe01cad595418b8b0f1ab9fa4096f1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_bfbe01cad595418b8b0f1ab9fa4096f1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Wes Jones - Game 5
    randomScore = 181;
    game = await prisma.game.upsert({
      where: {
        id: "gam_35d39bb0f5634c9096a8f7e53801cc30",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_35d39bb0f5634c9096a8f7e53801cc30",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Xavier Garcia - Game 5
    randomScore = 225;
    game = await prisma.game.upsert({
      where: {
        id: "gam_96e84575543c4da9a6df994d2e45fb2d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_96e84575543c4da9a6df994d2e45fb2d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Yates Martinez - Game 5
    randomScore = 156;
    game = await prisma.game.upsert({
      where: {
        id: "gam_490d2b6835fd43cfb695390ad02af260",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_490d2b6835fd43cfb695390ad02af260",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Zack Smith - Game 5
    randomScore = 236;
    game = await prisma.game.upsert({
      where: {
        id: "gam_374085d7cdbc4c8fb1d504d82ed7c8d6",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_374085d7cdbc4c8fb1d504d82ed7c8d6",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Abby Brown - Game 5
    randomScore = 203;
    game = await prisma.game.upsert({
      where: {
        id: "gam_cf99c3e36b944e27995ea625170d3314",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_cf99c3e36b944e27995ea625170d3314",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Beth Johnson - Game 5
    randomScore = 269;
    game = await prisma.game.upsert({
      where: {
        id: "gam_c388a5fa24234c9b90a7746e31cfd016",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_c388a5fa24234c9b90a7746e31cfd016",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Carol Williams - Game 5
    randomScore = 172;
    game = await prisma.game.upsert({
      where: {
        id: "gam_e50c545a60a743219c5e6096063de8ea",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_e50c545a60a743219c5e6096063de8ea",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Debra Davis - Game 5
    randomScore = 248;
    game = await prisma.game.upsert({
      where: {
        id: "gam_9653ad10e2f3412d82200c34cc3c74fd",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_9653ad10e2f3412d82200c34cc3c74fd",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Emily Garcia - Game 5
    randomScore = 197;
    game = await prisma.game.upsert({
      where: {
        id: "gam_6653f1e8266548f5a0864d51775b2187",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a31758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_6653f1e8266548f5a0864d51775b2187",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a31758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Faith Hopkins - Game 5
    randomScore = 217;
    game = await prisma.game.upsert({
      where: {
        id: "gam_c44d2024fef442479005323239df5e5f",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a32758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_c44d2024fef442479005323239df5e5f",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a32758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Gail Smith - Game 5
    randomScore = 184;
    game = await prisma.game.upsert({
      where: {
        id: "gam_3cd4378962704e3e80f57c6949a33677",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a33758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_3cd4378962704e3e80f57c6949a33677",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a33758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Helen Brown - Game 5
    randomScore = 262;
    game = await prisma.game.upsert({
      where: {
        id: "gam_52e5514f19354c718dffed422d59b773",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_52e5514f19354c718dffed422d59b773",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Jackie Johnson - Game 5
    randomScore = 151;
    game = await prisma.game.upsert({
      where: {
        id: "gam_0200bb42eef1491a879a75cd75b8f411",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a35758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_0200bb42eef1491a879a75cd75b8f411",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a35758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Kay Williams - Game 5
    randomScore = 231;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f72d47448fe24e4ca9c52bafc66380e5",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_f72d47448fe24e4ca9c52bafc66380e5",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
        game_num: 5,
        score: randomScore,
      },
    });

    // Al Davis - Game 6
    randomScore = 215;
    game = await prisma.game.upsert({
      where: {
        id: "gam_0f263c599ab940f08c53ec8b7672ce26",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_0f263c599ab940f08c53ec8b7672ce26",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Bob Smith - Game 6
    randomScore = 155;
    game = await prisma.game.upsert({
      where: {
        id: "gam_8c3906bf69a64dcfa66736340204b67f",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_8c3906bf69a64dcfa66736340204b67f",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Curt Johnson - Game 6
    randomScore = 206;
    game = await prisma.game.upsert({
      where: {
        id: "gam_2dc31c19fb554434a42c7c5059813b2f",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_2dc31c19fb554434a42c7c5059813b2f",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Don Brown - Game 6
    randomScore = 167;
    game = await prisma.game.upsert({
      where: {
        id: "gam_4bb4c1ae4a4d442780a28080cbe3df37",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_4bb4c1ae4a4d442780a28080cbe3df37",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Ed Taylor - Game 6
    randomScore = 212;
    game = await prisma.game.upsert({
      where: {
        id: "gam_568411059d06412685ee858bfea72290",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_568411059d06412685ee858bfea72290",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Fred Anderson - Game 6
    randomScore = 203;
    game = await prisma.game.upsert({
      where: {
        id: "gam_3b9568f6af064fa79ebcdb87eb2521b6",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_3b9568f6af064fa79ebcdb87eb2521b6",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Greg Smith - Game 6
    randomScore = 153;
    game = await prisma.game.upsert({
      where: {
        id: "gam_265b18009a84426b9e4086449c20a299",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_265b18009a84426b9e4086449c20a299",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Hal Johnson - Game 6
    randomScore = 156;
    game = await prisma.game.upsert({
      where: {
        id: "gam_8691ef49fedc412ba5d595787dac6f3d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_8691ef49fedc412ba5d595787dac6f3d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Ian Brown - Game 6
    randomScore = 268;
    game = await prisma.game.upsert({
      where: {
        id: "gam_1a1aa9feffdb40659f8f2da3b4862506",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_1a1aa9feffdb40659f8f2da3b4862506",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Jim Williams - Game 6
    randomScore = 234;
    game = await prisma.game.upsert({
      where: {
        id: "gam_2537392d83694c32a789e1f76cbb646a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_2537392d83694c32a789e1f76cbb646a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Kyle Jones - Game 6
    randomScore = 254;
    game = await prisma.game.upsert({
      where: {
        id: "gam_fd3aadd1b62a47899507dee287e6085a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_fd3aadd1b62a47899507dee287e6085a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Lou Miller - Game 6
    randomScore = 258;
    game = await prisma.game.upsert({
      where: {
        id: "gam_8a154f3030fb48b4b6a5dc3fbdcfdcc9",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_8a154f3030fb48b4b6a5dc3fbdcfdcc9",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Mike Davis - Game 6
    randomScore = 153;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d3864bd8a5a648eea664da42ddf0b439",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_d3864bd8a5a648eea664da42ddf0b439",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49af",
        game_num: 6,
        score: randomScore,
      },
    });

    // Nate Smith - Game 6
    randomScore = 189;
    game = await prisma.game.upsert({
      where: {
        id: "gam_25470d47089e4faba222beb1701e8449",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_25470d47089e4faba222beb1701e8449",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Otto Johnson - Game 6
    randomScore = 196;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f2130d5695c54ad18c2c755dddfb55fb",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_f2130d5695c54ad18c2c755dddfb55fb",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Pat Brown - Game 6
    randomScore = 185;
    game = await prisma.game.upsert({
      where: {
        id: "gam_9b464375129b4079b004379bfecd7a94",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_9b464375129b4079b004379bfecd7a94",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Quincy Williams - Game 6
    randomScore = 209;
    game = await prisma.game.upsert({
      where: {
        id: "gam_dfc77953c9554f898a856e21fe5dd500",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_dfc77953c9554f898a856e21fe5dd500",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Ray Garcia - Game 6
    randomScore = 253;
    game = await prisma.game.upsert({
      where: {
        id: "gam_869dc4d0907a4bf09059076c4165903d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_869dc4d0907a4bf09059076c4165903d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Paul Jones - Game 6
    randomScore = 209;
    game = await prisma.game.upsert({
      where: {
        id: "gam_9b557d0d1ceb43af85fcdbed0c9e25a5",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_9b557d0d1ceb43af85fcdbed0c9e25a5",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Sam Smith - Game 6
    randomScore = 244;
    game = await prisma.game.upsert({
      where: {
        id: "gam_14c07210033346e7894123874daecaef",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_14c07210033346e7894123874daecaef",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Tom Johnson - Game 6
    randomScore = 254;
    game = await prisma.game.upsert({
      where: {
        id: "gam_280e8b8c1de44ede95656b84c13ed0ae",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_280e8b8c1de44ede95656b84c13ed0ae",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Uri Brown - Game 6
    randomScore = 233;
    game = await prisma.game.upsert({
      where: {
        id: "gam_ebba9ee9fe38423cb8757ee353feddd5",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_ebba9ee9fe38423cb8757ee353feddd5",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a21758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Vic Williams - Game 6
    randomScore = 258;
    game = await prisma.game.upsert({
      where: {
        id: "gam_9b67d592a81045e6a6711afe97b09cd4",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_9b67d592a81045e6a6711afe97b09cd4",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a22758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Wes Jones - Game 6
    randomScore = 241;
    game = await prisma.game.upsert({
      where: {
        id: "gam_683da3cf3b5b4f4e9e571661377e8db8",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_683da3cf3b5b4f4e9e571661377e8db8",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a23758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Xavier Garcia - Game 6
    randomScore = 267;
    game = await prisma.game.upsert({
      where: {
        id: "gam_8ec2af0130dc4a838a7106bd1bd940ba",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_8ec2af0130dc4a838a7106bd1bd940ba",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a24758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Yates Martinez - Game 6
    randomScore = 237;
    game = await prisma.game.upsert({
      where: {
        id: "gam_1222038a49aa48c1a6c21e1f10140ca7",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_1222038a49aa48c1a6c21e1f10140ca7",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a25758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Zack Smith - Game 6
    randomScore = 159;
    game = await prisma.game.upsert({
      where: {
        id: "gam_4be426a407f743e89bed297b61007a7a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_4be426a407f743e89bed297b61007a7a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a26758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Abby Brown - Game 6
    randomScore = 231;
    game = await prisma.game.upsert({
      where: {
        id: "gam_ab08e1084b95455a9acee987713e3e66",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_ab08e1084b95455a9acee987713e3e66",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a27758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Beth Johnson - Game 6
    randomScore = 240;
    game = await prisma.game.upsert({
      where: {
        id: "gam_914fe8c9f5714040b9159faab582b322",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_914fe8c9f5714040b9159faab582b322",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a28758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Carol Williams - Game 6
    randomScore = 202;
    game = await prisma.game.upsert({
      where: {
        id: "gam_a08c8d30b3bf4f4db2a984cdb55e21c1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_a08c8d30b3bf4f4db2a984cdb55e21c1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a29758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Debra Davis - Game 6
    randomScore = 160;
    game = await prisma.game.upsert({
      where: {
        id: "gam_7579d4c7fdb648b7a83b30d0be34a614",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_7579d4c7fdb648b7a83b30d0be34a614",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a30758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Emily Garcia - Game 6
    randomScore = 158;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9448fd2e1674d348e0bd3bab3f40d05",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a31758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_d9448fd2e1674d348e0bd3bab3f40d05",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a31758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Faith Hopkins - Game 6
    randomScore = 167;
    game = await prisma.game.upsert({
      where: {
        id: "gam_e624235401054af783905d07290c371c",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a32758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_e624235401054af783905d07290c371c",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a32758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Gail Smith - Game 6
    randomScore = 153;
    game = await prisma.game.upsert({
      where: {
        id: "gam_6ffb558eb2f04e5985c285fed98e826a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a33758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_6ffb558eb2f04e5985c285fed98e826a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a33758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Helen Brown - Game 6
    randomScore = 171;
    game = await prisma.game.upsert({
      where: {
        id: "gam_cf3286b1bfc14ab7961d905980500fea",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_cf3286b1bfc14ab7961d905980500fea",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a34758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Jackie Johnson - Game 6
    randomScore = 212;
    game = await prisma.game.upsert({
      where: {
        id: "gam_e3d4a7dbf2004eb7b11ff0e4e4e93bd5",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a35758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_e3d4a7dbf2004eb7b11ff0e4e4e93bd5",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a35758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });

    // Kay Williams - Game 6
    randomScore = 212;
    game = await prisma.game.upsert({
      where: {
        id: "gam_b149a80445a04fa5bff60c81fdd8c7ce",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_b149a80445a04fa5bff60c81fdd8c7ce",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_a36758cff1cc4bab9d9133e661bd49b0",
        game_num: 6,
        score: randomScore,
      },
    });




    /** lanes 21-28 players - Game 1 */

    // Amy Clark - Game 1
    randomScore = 217;
    game = await prisma.game.upsert({
      where: {
        id: "gam_33ef7324cd254270b6b1a9bb8c9f73f1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_33ef7324cd254270b6b1a9bb8c9f73f1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
        game_num: 1,
        score: randomScore,
      },
    });

    // Ben Lewis - Game 1
    randomScore = 191;
    game = await prisma.game.upsert({
      where: {
        id: "gam_a3c2b43f54b64eeda8d04063cc0976f1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_a3c2b43f54b64eeda8d04063cc0976f1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
        game_num: 1,
        score: randomScore,
      },
    });

    // Cathy Walker - Game 1
    randomScore = 249;
    game = await prisma.game.upsert({
      where: {
        id: "gam_60cd1e613f224d3ba97b5ed59a4c4383",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_60cd1e613f224d3ba97b5ed59a4c4383",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
        game_num: 1,
        score: randomScore,
      },
    });

    // Dan Hall - Game 1
    randomScore = 204;
    game = await prisma.game.upsert({
      where: {
        id: "gam_08f3ce21add44b8a8400cd3042899cc0",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_08f3ce21add44b8a8400cd3042899cc0",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
        game_num: 1,
        score: randomScore,
      },
    });

    // Ella Young - Game 1
    randomScore = 239;
    game = await prisma.game.upsert({
      where: {
        id: "gam_c2bbeb3c9fd549b78d7ce2088fdb1c7f",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_c2bbeb3c9fd549b78d7ce2088fdb1c7f",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
        game_num: 1,
        score: randomScore,
      },
    });

    // Frank King - Game 1
    randomScore = 226;
    game = await prisma.game.upsert({
      where: {
        id: "gam_8252cbabdaba4b148cff190db3e2ae5e",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7c957b2aea0c4a54af93ccc46ff4c1f1",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_8252cbabdaba4b148cff190db3e2ae5e",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7c957b2aea0c4a54af93ccc46ff4c1f1",
        game_num: 1,
        score: randomScore,
      },
    });

    // Grace Wright - Game 1
    randomScore = 251;
    game = await prisma.game.upsert({
      where: {
        id: "gam_93cd7606fb4e49b3a05cee6e9e89be89",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_1769199259424c6da78ebd6909da44d6",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_93cd7606fb4e49b3a05cee6e9e89be89",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_1769199259424c6da78ebd6909da44d6",
        game_num: 1,
        score: randomScore,
      },
    });

    // Henry Scott - Game 1
    randomScore = 181;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9fab4c843a04939a37993727148aee7",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d9fab4c843a04939a37993727148aee7",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
        game_num: 1,
        score: randomScore,
      },
    });

    // Ivy Green - Game 1
    randomScore = 226;
    game = await prisma.game.upsert({
      where: {
        id: "gam_c1aaefe42dc34bc2a262394d3034c7d6",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b7c5399a9313464c8332f095146825e7",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_c1aaefe42dc34bc2a262394d3034c7d6",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b7c5399a9313464c8332f095146825e7",
        game_num: 1,
        score: randomScore,
      },
    });

    // Jack Baker - Game 1
    randomScore = 277;
    game = await prisma.game.upsert({
      where: {
        id: "gam_c06b9a14ae214b9984317ea3e680add0",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_c06b9a14ae214b9984317ea3e680add0",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
        game_num: 1,
        score: randomScore,
      },
    });

    // Karen Adams - Game 1
    randomScore = 175;
    game = await prisma.game.upsert({
      where: {
        id: "gam_284d6ff02902417085931cabb0928be7",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_284d6ff02902417085931cabb0928be7",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
        game_num: 1,
        score: randomScore,
      },
    });

    // Leo Nelson - Game 1
    randomScore = 247;
    game = await prisma.game.upsert({
      where: {
        id: "gam_831b546567664ffabc84d13a8a97eacb",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b3b4f230c89348788d79a8af88c290a3",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_831b546567664ffabc84d13a8a97eacb",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b3b4f230c89348788d79a8af88c290a3",
        game_num: 1,
        score: randomScore,
      },
    });

    // Mia Carter - Game 1
    randomScore = 229;
    game = await prisma.game.upsert({
      where: {
        id: "gam_0b5c43ed06bb4aa6a7fa23b90ef53cdf",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_143e2f631ca54357a90f9e3a837465be",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_0b5c43ed06bb4aa6a7fa23b90ef53cdf",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_143e2f631ca54357a90f9e3a837465be",
        game_num: 1,
        score: randomScore,
      },
    });

    // Nick Mitchell - Game 1
    randomScore = 224;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d0aa17fd73af4f089bfde00d3d25e784",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_95a0bbfcee284c91952482fb73b26643",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_d0aa17fd73af4f089bfde00d3d25e784",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_95a0bbfcee284c91952482fb73b26643",
        game_num: 1,
        score: randomScore,
      },
    });

    // Olivia Perez - Game 1
    randomScore = 190;
    game = await prisma.game.upsert({
      where: {
        id: "gam_64c36753e97e4b4aae33c12366aa5344",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_64c36753e97e4b4aae33c12366aa5344",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
        game_num: 1,
        score: randomScore,
      },
    });

    // Pete Roberts - Game 1
    randomScore = 276;
    game = await prisma.game.upsert({
      where: {
        id: "gam_92d4dba9c5bb4e828c8f39ab9ddb05f9",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_92d4dba9c5bb4e828c8f39ab9ddb05f9",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
        game_num: 1,
        score: randomScore,
      },
    });

    // Quinn Turner - Game 1
    randomScore = 198;
    game = await prisma.game.upsert({
      where: {
        id: "gam_a618b856ddf0451484781ffea8467971",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_a618b856ddf0451484781ffea8467971",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
        game_num: 1,
        score: randomScore,
      },
    });

    // Rick Phillips - Game 1
    randomScore = 269;
    game = await prisma.game.upsert({
      where: {
        id: "gam_17c6c4ed0c57433fb6fa868a3599c0e4",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f2c2c26d8ceb4508b2d926e6b6d850cb",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_17c6c4ed0c57433fb6fa868a3599c0e4",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f2c2c26d8ceb4508b2d926e6b6d850cb",
        game_num: 1,
        score: randomScore,
      },
    });

    // Sara Campbell - Game 1
    randomScore = 275;
    game = await prisma.game.upsert({
      where: {
        id: "gam_dbafc1c100704ecda445413f48c8fffb",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f341276ce60540b9abaa3e376fca4610",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_dbafc1c100704ecda445413f48c8fffb",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f341276ce60540b9abaa3e376fca4610",
        game_num: 1,
        score: randomScore,
      },
    });

    // Tony Parker - Game 1
    randomScore = 221;
    game = await prisma.game.upsert({
      where: {
        id: "gam_7061de74191543dcaeb57c20ab8d3b2d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_84a7f01c3d9840738737be028fd63138",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_7061de74191543dcaeb57c20ab8d3b2d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_84a7f01c3d9840738737be028fd63138",
        game_num: 1,
        score: randomScore,
      },
    });

    // Uma Evans - Game 1
    randomScore = 247;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f37d81c1eba94ad6bf68bf973fecef5d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_f37d81c1eba94ad6bf68bf973fecef5d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
        game_num: 1,
        score: randomScore,
      },
    });

    // Vince Edwards - Game 1
    randomScore = 233;
    game = await prisma.game.upsert({
      where: {
        id: "gam_3fcff7820cee49a483880216f14e87cd",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_3fcff7820cee49a483880216f14e87cd",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
        game_num: 1,
        score: randomScore,
      },
    });

    // Wendy Collins - Game 1
    randomScore = 158;
    game = await prisma.game.upsert({
      where: {
        id: "gam_efa57e5098904c59b0e280babc8d24b7",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_efa57e5098904c59b0e280babc8d24b7",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
        game_num: 1,
        score: randomScore,
      },
    });

    // Zane Stewart - Game 1
    randomScore = 219;
    game = await prisma.game.upsert({
      where: {
        id: "gam_7ea3c3d8d3da4e82b446cf2a9d8600ad",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_4b9dd90153254e5da0a8bbcd924055da",
        game_num: 1,
        score: randomScore,
      },
      create: {
        id: "gam_7ea3c3d8d3da4e82b446cf2a9d8600ad",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_4b9dd90153254e5da0a8bbcd924055da",
        game_num: 1,
        score: randomScore,
      },
    });

    /** lanes 21-28 players - Game 2 */

    // Amy Clark - Game 2
    randomScore = 189;
    game = await prisma.game.upsert({
      where: {
        id: "gam_266c83756d464743b6d6cda10d24a503",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_266c83756d464743b6d6cda10d24a503",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
        game_num: 2,
        score: randomScore,
      },
    });

    // Ben Lewis - Game 2
    randomScore = 229;
    game = await prisma.game.upsert({
      where: {
        id: "gam_93fd0670a08d4f6f99a1087e008e4b9d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_93fd0670a08d4f6f99a1087e008e4b9d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
        game_num: 2,
        score: randomScore,
      },
    });

    // Cathy Walker - Game 2
    randomScore = 176;
    game = await prisma.game.upsert({
      where: {
        id: "gam_1c69a31d9f11457c95791456d37b1327",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_1c69a31d9f11457c95791456d37b1327",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
        game_num: 2,
        score: randomScore,
      },
    });

    // Dan Hall - Game 2
    randomScore = 267;
    game = await prisma.game.upsert({
      where: {
        id: "gam_2b0f8b57334342669388cbe256fea040",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_2b0f8b57334342669388cbe256fea040",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
        game_num: 2,
        score: randomScore,
      },
    });

    // Ella Young - Game 2
    randomScore = 180;
    game = await prisma.game.upsert({
      where: {
        id: "gam_c4863492ea5f411a9d68470cf6b14002",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_c4863492ea5f411a9d68470cf6b14002",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
        game_num: 2,
        score: randomScore,
      },
    });

    // Frank King - Game 2
    randomScore = 266;
    game = await prisma.game.upsert({
      where: {
        id: "gam_9f1f6b1cda2a45b1af652bf520856334",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7c957b2aea0c4a54af93ccc46ff4c1f1",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_9f1f6b1cda2a45b1af652bf520856334",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7c957b2aea0c4a54af93ccc46ff4c1f1",
        game_num: 2,
        score: randomScore,
      },
    });

    // Grace Wright - Game 2
    randomScore = 225;
    game = await prisma.game.upsert({
      where: {
        id: "gam_6485c8fad6464237abe76158c97727fa",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_1769199259424c6da78ebd6909da44d6",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_6485c8fad6464237abe76158c97727fa",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_1769199259424c6da78ebd6909da44d6",
        game_num: 2,
        score: randomScore,
      },
    });

    // Henry Scott - Game 2
    randomScore = 274;
    game = await prisma.game.upsert({
      where: {
        id: "gam_0df904a26e744d18b37c07b1a3eb4b5c",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_0df904a26e744d18b37c07b1a3eb4b5c",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
        game_num: 2,
        score: randomScore,
      },
    });

    // Ivy Green - Game 2
    randomScore = 162;
    game = await prisma.game.upsert({
      where: {
        id: "gam_b611138e20ee46c098e11ff460b5b218",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b7c5399a9313464c8332f095146825e7",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_b611138e20ee46c098e11ff460b5b218",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b7c5399a9313464c8332f095146825e7",
        game_num: 2,
        score: randomScore,
      },
    });

    // Jack Baker - Game 2
    randomScore = 213;
    game = await prisma.game.upsert({
      where: {
        id: "gam_8af7258f42ff41d8aa033ea722c312cd",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_8af7258f42ff41d8aa033ea722c312cd",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
        game_num: 2,
        score: randomScore,
      },
    });

    // Karen Adams - Game 2
    randomScore = 260;
    game = await prisma.game.upsert({
      where: {
        id: "gam_83c9b1e273a34176b3500ab3ffad9ac6",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_83c9b1e273a34176b3500ab3ffad9ac6",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
        game_num: 2,
        score: randomScore,
      },
    });

    // Leo Nelson - Game 2
    randomScore = 217;
    game = await prisma.game.upsert({
      where: {
        id: "gam_a6c0c444e2d344b5bc7e03191d37cd80",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b3b4f230c89348788d79a8af88c290a3",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_a6c0c444e2d344b5bc7e03191d37cd80",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b3b4f230c89348788d79a8af88c290a3",
        game_num: 2,
        score: randomScore,
      },
    });

    // Mia Carter - Game 2
    randomScore = 270;
    game = await prisma.game.upsert({
      where: {
        id: "gam_43b26e43fc5c40c6aae2b1f3299fab07",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_143e2f631ca54357a90f9e3a837465be",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_43b26e43fc5c40c6aae2b1f3299fab07",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_143e2f631ca54357a90f9e3a837465be",
        game_num: 2,
        score: randomScore,
      },
    });

    // Nick Mitchell - Game 2
    randomScore = 201;
    game = await prisma.game.upsert({
      where: {
        id: "gam_322ae9ac62b540ef8dad89c7ccca83dd",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_95a0bbfcee284c91952482fb73b26643",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_322ae9ac62b540ef8dad89c7ccca83dd",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_95a0bbfcee284c91952482fb73b26643",
        game_num: 2,
        score: randomScore,
      },
    });

    // Olivia Perez - Game 2
    randomScore = 216;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f944bf5b4b3446baa8a47c8ecefdc4a7",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_f944bf5b4b3446baa8a47c8ecefdc4a7",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
        game_num: 2,
        score: randomScore,
      },
    });

    // Pete Roberts - Game 2
    randomScore = 162;
    game = await prisma.game.upsert({
      where: {
        id: "gam_72021a2fcd924bed9670802c01e86273",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_72021a2fcd924bed9670802c01e86273",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
        game_num: 2,
        score: randomScore,
      },
    });

    // Quinn Turner - Game 2
    randomScore = 188;
    game = await prisma.game.upsert({
      where: {
        id: "gam_6b11ea33836c4e91a2fd4c9f927c0bbc",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_6b11ea33836c4e91a2fd4c9f927c0bbc",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
        game_num: 2,
        score: randomScore,
      },
    });

    // Rick Phillips - Game 2
    randomScore = 163;
    game = await prisma.game.upsert({
      where: {
        id: "gam_28074798041d4c02aaec4dbbb5657e11",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f2c2c26d8ceb4508b2d926e6b6d850cb",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_28074798041d4c02aaec4dbbb5657e11",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f2c2c26d8ceb4508b2d926e6b6d850cb",
        game_num: 2,
        score: randomScore,
      },
    });

    // Sara Campbell - Game 2
    randomScore = 253;
    game = await prisma.game.upsert({
      where: {
        id: "gam_26d7b6a7550e4c63b7351545b42767b6",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f341276ce60540b9abaa3e376fca4610",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_26d7b6a7550e4c63b7351545b42767b6",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f341276ce60540b9abaa3e376fca4610",
        game_num: 2,
        score: randomScore,
      },
    });

    // Tony Parker - Game 2
    randomScore = 189;
    game = await prisma.game.upsert({
      where: {
        id: "gam_1ab2475c5c094b06ba8faee36330e95d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_84a7f01c3d9840738737be028fd63138",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_1ab2475c5c094b06ba8faee36330e95d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_84a7f01c3d9840738737be028fd63138",
        game_num: 2,
        score: randomScore,
      },
    });

    // Uma Evans - Game 2
    randomScore = 192;
    game = await prisma.game.upsert({
      where: {
        id: "gam_87ab2eb2f04f45f8982cc9fa09fd0c3d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_87ab2eb2f04f45f8982cc9fa09fd0c3d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
        game_num: 2,
        score: randomScore,
      },
    });

    // Vince Edwards - Game 2
    randomScore = 184;
    game = await prisma.game.upsert({
      where: {
        id: "gam_637dc8dc1b20437fb938c47bf86d71e9",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_637dc8dc1b20437fb938c47bf86d71e9",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
        game_num: 2,
        score: randomScore,
      },
    });

    // Wendy Collins - Game 2
    randomScore = 204;
    game = await prisma.game.upsert({
      where: {
        id: "gam_055b4d4c6339447e9cc736be9a599c58",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_055b4d4c6339447e9cc736be9a599c58",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
        game_num: 2,
        score: randomScore,
      },
    });

    // Zane Stewart - Game 2
    randomScore = 267;
    game = await prisma.game.upsert({
      where: {
        id: "gam_289b3d8797dc49a08463b01ed10f3711",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_4b9dd90153254e5da0a8bbcd924055da",
        game_num: 2,
        score: randomScore,
      },
      create: {
        id: "gam_289b3d8797dc49a08463b01ed10f3711",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_4b9dd90153254e5da0a8bbcd924055da",
        game_num: 2,
        score: randomScore,
      },
    });

    /** lanes 21-28 players - Game 3 */

    // Amy Clark - Game 3
    randomScore = 220;
    game = await prisma.game.upsert({
      where: {
        id: "gam_c64e742b83984279b1682ab483fee7dc",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_c64e742b83984279b1682ab483fee7dc",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
        game_num: 3,
        score: randomScore,
      },
    });

    // Ben Lewis - Game 3
    randomScore = 189;
    game = await prisma.game.upsert({
      where: {
        id: "gam_580fd22b86eb47689f54078e8fce4978",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_580fd22b86eb47689f54078e8fce4978",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
        game_num: 3,
        score: randomScore,
      },
    });

    // Cathy Walker - Game 3
    randomScore = 213;
    game = await prisma.game.upsert({
      where: {
        id: "gam_91e09ffbdd3e43b09d29b5efbec79b8a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_91e09ffbdd3e43b09d29b5efbec79b8a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
        game_num: 3,
        score: randomScore,
      },
    });

    // Dan Hall - Game 3
    randomScore = 264;
    game = await prisma.game.upsert({
      where: {
        id: "gam_8ffacb5cb936425f8aa2ab2a0b5ca633",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_8ffacb5cb936425f8aa2ab2a0b5ca633",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
        game_num: 3,
        score: randomScore,
      },
    });

    // Ella Young - Game 3
    randomScore = 170;
    game = await prisma.game.upsert({
      where: {
        id: "gam_38f261248d3b4ef784eef8d7f09b3881",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_38f261248d3b4ef784eef8d7f09b3881",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
        game_num: 3,
        score: randomScore,
      },
    });

    // Frank King - Game 3
    randomScore = 171;
    game = await prisma.game.upsert({
      where: {
        id: "gam_00927a0130d24f7fbbc5c045ef917e34",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7c957b2aea0c4a54af93ccc46ff4c1f1",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_00927a0130d24f7fbbc5c045ef917e34",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7c957b2aea0c4a54af93ccc46ff4c1f1",
        game_num: 3,
        score: randomScore,
      },
    });

    // Grace Wright - Game 3
    randomScore = 242;
    game = await prisma.game.upsert({
      where: {
        id: "gam_5d46214e164f4a83b2dfb200b9a6bf43",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_1769199259424c6da78ebd6909da44d6",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_5d46214e164f4a83b2dfb200b9a6bf43",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_1769199259424c6da78ebd6909da44d6",
        game_num: 3,
        score: randomScore,
      },
    });

    // Henry Scott - Game 3
    randomScore = 230;
    game = await prisma.game.upsert({
      where: {
        id: "gam_97f40d2f098d40a0b056fd16a7859716",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_97f40d2f098d40a0b056fd16a7859716",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
        game_num: 3,
        score: randomScore,
      },
    });

    // Ivy Green - Game 3
    randomScore = 179;
    game = await prisma.game.upsert({
      where: {
        id: "gam_7bc41741b23c4ae7ba98dff5db6ed04f",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b7c5399a9313464c8332f095146825e7",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_7bc41741b23c4ae7ba98dff5db6ed04f",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b7c5399a9313464c8332f095146825e7",
        game_num: 3,
        score: randomScore,
      },
    });

    // Jack Baker - Game 3
    randomScore = 188;
    game = await prisma.game.upsert({
      where: {
        id: "gam_b35a542b323d4e33b61bd12966918c4c",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_b35a542b323d4e33b61bd12966918c4c",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
        game_num: 3,
        score: randomScore,
      },
    });

    // Karen Adams - Game 3
    randomScore = 193;
    game = await prisma.game.upsert({
      where: {
        id: "gam_6b4b4fd483b4419e93a95995ca8324b5",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_6b4b4fd483b4419e93a95995ca8324b5",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
        game_num: 3,
        score: randomScore,
      },
    });

    // Leo Nelson - Game 3
    randomScore = 197;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f2db6a995e464aaa829156b03745ae23",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b3b4f230c89348788d79a8af88c290a3",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_f2db6a995e464aaa829156b03745ae23",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b3b4f230c89348788d79a8af88c290a3",
        game_num: 3,
        score: randomScore,
      },
    });

    // Mia Carter - Game 3
    randomScore = 192;
    game = await prisma.game.upsert({
      where: {
        id: "gam_958c0a7ef2904f36ab3d434393064c79",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_143e2f631ca54357a90f9e3a837465be",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_958c0a7ef2904f36ab3d434393064c79",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_143e2f631ca54357a90f9e3a837465be",
        game_num: 3,
        score: randomScore,
      },
    });

    // Nick Mitchell - Game 3
    randomScore = 258;
    game = await prisma.game.upsert({
      where: {
        id: "gam_91c9cb9f2cd7473dbadbe358d0ec366c",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_95a0bbfcee284c91952482fb73b26643",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_91c9cb9f2cd7473dbadbe358d0ec366c",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_95a0bbfcee284c91952482fb73b26643",
        game_num: 3,
        score: randomScore,
      },
    });

    // Olivia Perez - Game 3
    randomScore = 270;
    game = await prisma.game.upsert({
      where: {
        id: "gam_435762a51c124f07a8df538fc2132b2a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_435762a51c124f07a8df538fc2132b2a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
        game_num: 3,
        score: randomScore,
      },
    });

    // Pete Roberts - Game 3
    randomScore = 258;
    game = await prisma.game.upsert({
      where: {
        id: "gam_6a1a7146faf44252a73d286909d625a7",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_6a1a7146faf44252a73d286909d625a7",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
        game_num: 3,
        score: randomScore,
      },
    });

    // Quinn Turner - Game 3
    randomScore = 269;
    game = await prisma.game.upsert({
      where: {
        id: "gam_ebc52eef18bb41b4bb2af5f5efda8791",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_ebc52eef18bb41b4bb2af5f5efda8791",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
        game_num: 3,
        score: randomScore,
      },
    });

    // Rick Phillips - Game 3
    randomScore = 169;
    game = await prisma.game.upsert({
      where: {
        id: "gam_534710948bf94de1973d4f642f271f3a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f2c2c26d8ceb4508b2d926e6b6d850cb",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_534710948bf94de1973d4f642f271f3a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f2c2c26d8ceb4508b2d926e6b6d850cb",
        game_num: 3,
        score: randomScore,
      },
    });

    // Sara Campbell - Game 3
    randomScore = 191;
    game = await prisma.game.upsert({
      where: {
        id: "gam_0ea3740682c24abbafe8727f5095c46b",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f341276ce60540b9abaa3e376fca4610",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_0ea3740682c24abbafe8727f5095c46b",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f341276ce60540b9abaa3e376fca4610",
        game_num: 3,
        score: randomScore,
      },
    });

    // Tony Parker - Game 3
    randomScore = 209;
    game = await prisma.game.upsert({
      where: {
        id: "gam_e66cbf5376e74b58926428b6fe4550a6",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_84a7f01c3d9840738737be028fd63138",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_e66cbf5376e74b58926428b6fe4550a6",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_84a7f01c3d9840738737be028fd63138",
        game_num: 3,
        score: randomScore,
      },
    });

    // Uma Evans - Game 3
    randomScore = 275;
    game = await prisma.game.upsert({
      where: {
        id: "gam_514df29f1771403f9e57813b2359feda",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_514df29f1771403f9e57813b2359feda",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
        game_num: 3,
        score: randomScore,
      },
    });

    // Vince Edwards - Game 3
    randomScore = 215;
    game = await prisma.game.upsert({
      where: {
        id: "gam_8036037ad74f477db53fdfa14a4d4613",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_8036037ad74f477db53fdfa14a4d4613",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
        game_num: 3,
        score: randomScore,
      },
    });

    // Wendy Collins - Game 3
    randomScore = 225;
    game = await prisma.game.upsert({
      where: {
        id: "gam_03759dad398d4912b0430ba595d965c7",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_03759dad398d4912b0430ba595d965c7",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
        game_num: 3,
        score: randomScore,
      },
    });

    // Zane Stewart - Game 3
    randomScore = 234;
    game = await prisma.game.upsert({
      where: {
        id: "gam_5863ffe92cec4965879aae4fe0478d3a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_4b9dd90153254e5da0a8bbcd924055da",
        game_num: 3,
        score: randomScore,
      },
      create: {
        id: "gam_5863ffe92cec4965879aae4fe0478d3a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_4b9dd90153254e5da0a8bbcd924055da",
        game_num: 3,
        score: randomScore,
      },
    });

    /** lanes 21-28 players - Game 4 */

    // Amy Clark - Game 4
    randomScore = 243;
    game = await prisma.game.upsert({
      where: {
        id: "gam_1eb6a785c3b54cdd87157a90c94c9c03",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_1eb6a785c3b54cdd87157a90c94c9c03",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
        game_num: 4,
        score: randomScore,
      },
    });

    // Ben Lewis - Game 4
    randomScore = 198;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d9c0ec2f1c664448a1b26004a0e11144",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_d9c0ec2f1c664448a1b26004a0e11144",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
        game_num: 4,
        score: randomScore,
      },
    });

    // Cathy Walker - Game 4
    randomScore = 233;
    game = await prisma.game.upsert({
      where: {
        id: "gam_2d2b980598c3425eb69fb4c3ef7d88ed",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_2d2b980598c3425eb69fb4c3ef7d88ed",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
        game_num: 4,
        score: randomScore,
      },
    });

    // Dan Hall - Game 4
    randomScore = 235;
    game = await prisma.game.upsert({
      where: {
        id: "gam_866a5796e91c480fa7dececb66403bad",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_866a5796e91c480fa7dececb66403bad",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
        game_num: 4,
        score: randomScore,
      },
    });

    // Ella Young - Game 4
    randomScore = 214;
    game = await prisma.game.upsert({
      where: {
        id: "gam_3cf14563a61945f4a277d87748d123f9",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_3cf14563a61945f4a277d87748d123f9",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
        game_num: 4,
        score: randomScore,
      },
    });

    // Frank King - Game 4
    randomScore = 202;
    game = await prisma.game.upsert({
      where: {
        id: "gam_11941b3413f142d9bbd537320629054f",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7c957b2aea0c4a54af93ccc46ff4c1f1",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_11941b3413f142d9bbd537320629054f",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7c957b2aea0c4a54af93ccc46ff4c1f1",
        game_num: 4,
        score: randomScore,
      },
    });

    // Grace Wright - Game 4
    randomScore = 161;
    game = await prisma.game.upsert({
      where: {
        id: "gam_6ffe9399d3104c878e5ec75d05f38561",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_1769199259424c6da78ebd6909da44d6",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_6ffe9399d3104c878e5ec75d05f38561",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_1769199259424c6da78ebd6909da44d6",
        game_num: 4,
        score: randomScore,
      },
    });

    // Henry Scott - Game 4
    randomScore = 165;
    game = await prisma.game.upsert({
      where: {
        id: "gam_83c062581b074caabd6477e2c29429d1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_83c062581b074caabd6477e2c29429d1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
        game_num: 4,
        score: randomScore,
      },
    });

    // Ivy Green - Game 4
    randomScore = 228;
    game = await prisma.game.upsert({
      where: {
        id: "gam_fee71a62e3724e7da50fd7d28fd607ad",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b7c5399a9313464c8332f095146825e7",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_fee71a62e3724e7da50fd7d28fd607ad",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b7c5399a9313464c8332f095146825e7",
        game_num: 4,
        score: randomScore,
      },
    });

    // Jack Baker - Game 4
    randomScore = 260;
    game = await prisma.game.upsert({
      where: {
        id: "gam_046715789c7144ab9e8b0a81db9f8809",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_046715789c7144ab9e8b0a81db9f8809",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
        game_num: 4,
        score: randomScore,
      },
    });

    // Karen Adams - Game 4
    randomScore = 279;
    game = await prisma.game.upsert({
      where: {
        id: "gam_74a7dc880c9a43eda29c4808bca5b9fb",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_74a7dc880c9a43eda29c4808bca5b9fb",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
        game_num: 4,
        score: randomScore,
      },
    });

    // Leo Nelson - Game 4
    randomScore = 172;
    game = await prisma.game.upsert({
      where: {
        id: "gam_4aa907fb3ac54aa69a5f435c6815e7d1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b3b4f230c89348788d79a8af88c290a3",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_4aa907fb3ac54aa69a5f435c6815e7d1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b3b4f230c89348788d79a8af88c290a3",
        game_num: 4,
        score: randomScore,
      },
    });

    // Mia Carter - Game 4
    randomScore = 273;
    game = await prisma.game.upsert({
      where: {
        id: "gam_2c3c002d39ae4937a6142e0fbe795bcd",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_143e2f631ca54357a90f9e3a837465be",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_2c3c002d39ae4937a6142e0fbe795bcd",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_143e2f631ca54357a90f9e3a837465be",
        game_num: 4,
        score: randomScore,
      },
    });

    // Nick Mitchell - Game 4
    randomScore = 238;
    game = await prisma.game.upsert({
      where: {
        id: "gam_53526b5e5dba44a4815904e96af8fd8d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_95a0bbfcee284c91952482fb73b26643",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_53526b5e5dba44a4815904e96af8fd8d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_95a0bbfcee284c91952482fb73b26643",
        game_num: 4,
        score: randomScore,
      },
    });

    // Olivia Perez - Game 4
    randomScore = 170;
    game = await prisma.game.upsert({
      where: {
        id: "gam_0a08fc155de14a7792e13fdf9b43b62b",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_0a08fc155de14a7792e13fdf9b43b62b",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
        game_num: 4,
        score: randomScore,
      },
    });

    // Pete Roberts - Game 4
    randomScore = 213;
    game = await prisma.game.upsert({
      where: {
        id: "gam_b09a8922b27847ca900ce795cc6f0666",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_b09a8922b27847ca900ce795cc6f0666",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
        game_num: 4,
        score: randomScore,
      },
    });

    // Quinn Turner - Game 4
    randomScore = 245;
    game = await prisma.game.upsert({
      where: {
        id: "gam_155ea8cdba754d20a7f7004c2f64faa9",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_155ea8cdba754d20a7f7004c2f64faa9",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
        game_num: 4,
        score: randomScore,
      },
    });

    // Rick Phillips - Game 4
    randomScore = 215;
    game = await prisma.game.upsert({
      where: {
        id: "gam_0119b0e4a2a04707b9dc22fedf739415",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f2c2c26d8ceb4508b2d926e6b6d850cb",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_0119b0e4a2a04707b9dc22fedf739415",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f2c2c26d8ceb4508b2d926e6b6d850cb",
        game_num: 4,
        score: randomScore,
      },
    });

    // Sara Campbell - Game 4
    randomScore = 209;
    game = await prisma.game.upsert({
      where: {
        id: "gam_905aa7f4e4bf42459ebc79d5e831d90b",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f341276ce60540b9abaa3e376fca4610",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_905aa7f4e4bf42459ebc79d5e831d90b",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f341276ce60540b9abaa3e376fca4610",
        game_num: 4,
        score: randomScore,
      },
    });

    // Tony Parker - Game 4
    randomScore = 264;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f2aede6b16d84cf9aab9226932fb173b",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_84a7f01c3d9840738737be028fd63138",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_f2aede6b16d84cf9aab9226932fb173b",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_84a7f01c3d9840738737be028fd63138",
        game_num: 4,
        score: randomScore,
      },
    });

    // Uma Evans - Game 4
    randomScore = 186;
    game = await prisma.game.upsert({
      where: {
        id: "gam_27ecd6b3dad44d0ba3c6e6cefa6ed433",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_27ecd6b3dad44d0ba3c6e6cefa6ed433",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
        game_num: 4,
        score: randomScore,
      },
    });

    // Vince Edwards - Game 4
    randomScore = 194;
    game = await prisma.game.upsert({
      where: {
        id: "gam_83a6a9d08ccf40f78369824d2ae2f184",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_83a6a9d08ccf40f78369824d2ae2f184",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
        game_num: 4,
        score: randomScore,
      },
    });

    // Wendy Collins - Game 4
    randomScore = 212;
    game = await prisma.game.upsert({
      where: {
        id: "gam_5d40ebd7d6ef4ba5a07b3ca09c50363e",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_5d40ebd7d6ef4ba5a07b3ca09c50363e",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
        game_num: 4,
        score: randomScore,
      },
    });

    // Zane Stewart - Game 4
    randomScore = 225;
    game = await prisma.game.upsert({
      where: {
        id: "gam_da76375a46784958afe2484e538b223f",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_4b9dd90153254e5da0a8bbcd924055da",
        game_num: 4,
        score: randomScore,
      },
      create: {
        id: "gam_da76375a46784958afe2484e538b223f",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_4b9dd90153254e5da0a8bbcd924055da",
        game_num: 4,
        score: randomScore,
      },
    });

    /** lanes 21-28 players - Game 5 */

    // Amy Clark - Game 5
    randomScore = 151;
    game = await prisma.game.upsert({
      where: {
        id: "gam_35496bba3dc847dab1efb61d796f04e6",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_35496bba3dc847dab1efb61d796f04e6",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
        game_num: 5,
        score: randomScore,
      },
    });

    // Ben Lewis - Game 5
    randomScore = 158;
    game = await prisma.game.upsert({
      where: {
        id: "gam_458f5aa212c74505a07de771787390b4",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_458f5aa212c74505a07de771787390b4",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
        game_num: 5,
        score: randomScore,
      },
    });

    // Cathy Walker - Game 5
    randomScore = 203;
    game = await prisma.game.upsert({
      where: {
        id: "gam_fa1c7fde32104fdeb58931b15486ce71",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_fa1c7fde32104fdeb58931b15486ce71",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
        game_num: 5,
        score: randomScore,
      },
    });

    // Dan Hall - Game 5
    randomScore = 214;
    game = await prisma.game.upsert({
      where: {
        id: "gam_b333f0e991d64d4d8b4bb35dac33c377",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_b333f0e991d64d4d8b4bb35dac33c377",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
        game_num: 5,
        score: randomScore,
      },
    });

    // Ella Young - Game 5
    randomScore = 173;
    game = await prisma.game.upsert({
      where: {
        id: "gam_0e7a1874bf20487392ff4fc06b4501d1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_0e7a1874bf20487392ff4fc06b4501d1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
        game_num: 5,
        score: randomScore,
      },
    });

    // Frank King - Game 5
    randomScore = 192;
    game = await prisma.game.upsert({
      where: {
        id: "gam_c1d6f93fa82f4498a36935e6c57799ea",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7c957b2aea0c4a54af93ccc46ff4c1f1",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_c1d6f93fa82f4498a36935e6c57799ea",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7c957b2aea0c4a54af93ccc46ff4c1f1",
        game_num: 5,
        score: randomScore,
      },
    });

    // Grace Wright - Game 5
    randomScore = 230;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f21366a817fb42e8ab4db6721365323e",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_1769199259424c6da78ebd6909da44d6",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_f21366a817fb42e8ab4db6721365323e",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_1769199259424c6da78ebd6909da44d6",
        game_num: 5,
        score: randomScore,
      },
    });

    // Henry Scott - Game 5
    randomScore = 290;
    game = await prisma.game.upsert({
      where: {
        id: "gam_e841f60e7d194286a44f91df56ce0c5d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_e841f60e7d194286a44f91df56ce0c5d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
        game_num: 5,
        score: randomScore,
      },
    });

    // Ivy Green - Game 5
    randomScore = 185;
    game = await prisma.game.upsert({
      where: {
        id: "gam_3d71a540faaa409596ad518bca0340c0",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b7c5399a9313464c8332f095146825e7",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_3d71a540faaa409596ad518bca0340c0",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b7c5399a9313464c8332f095146825e7",
        game_num: 5,
        score: randomScore,
      },
    });

    // Jack Baker - Game 5
    randomScore = 274;
    game = await prisma.game.upsert({
      where: {
        id: "gam_fe02a95e516a4a539a31014adb03dacc",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_fe02a95e516a4a539a31014adb03dacc",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
        game_num: 5,
        score: randomScore,
      },
    });

    // Karen Adams - Game 5
    randomScore = 212;
    game = await prisma.game.upsert({
      where: {
        id: "gam_2a5d649b673a413fbd719aa70580fab2",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_2a5d649b673a413fbd719aa70580fab2",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
        game_num: 5,
        score: randomScore,
      },
    });

    // Leo Nelson - Game 5
    randomScore = 277;
    game = await prisma.game.upsert({
      where: {
        id: "gam_0c691e7de2424d6ebb00f2d3b0382f26",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b3b4f230c89348788d79a8af88c290a3",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_0c691e7de2424d6ebb00f2d3b0382f26",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b3b4f230c89348788d79a8af88c290a3",
        game_num: 5,
        score: randomScore,
      },
    });

    // Mia Carter - Game 5
    randomScore = 212;
    game = await prisma.game.upsert({
      where: {
        id: "gam_8c03ab7e9efa407aa583f2d5393ea713",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_143e2f631ca54357a90f9e3a837465be",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_8c03ab7e9efa407aa583f2d5393ea713",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_143e2f631ca54357a90f9e3a837465be",
        game_num: 5,
        score: randomScore,
      },
    });

    // Nick Mitchell - Game 5
    randomScore = 234;
    game = await prisma.game.upsert({
      where: {
        id: "gam_36cae4f641b04be6bcee0c03d015396a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_95a0bbfcee284c91952482fb73b26643",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_36cae4f641b04be6bcee0c03d015396a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_95a0bbfcee284c91952482fb73b26643",
        game_num: 5,
        score: randomScore,
      },
    });

    // Olivia Perez - Game 5
    randomScore = 195;
    game = await prisma.game.upsert({
      where: {
        id: "gam_b1c4bb19690743a49c206ac01c024a03",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_b1c4bb19690743a49c206ac01c024a03",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
        game_num: 5,
        score: randomScore,
      },
    });

    // Pete Roberts - Game 5
    randomScore = 258;
    game = await prisma.game.upsert({
      where: {
        id: "gam_b508615841ff4a2280f6adb033fc6975",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_b508615841ff4a2280f6adb033fc6975",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
        game_num: 5,
        score: randomScore,
      },
    });

    // Quinn Turner - Game 5
    randomScore = 213;
    game = await prisma.game.upsert({
      where: {
        id: "gam_63ce5ed729714bbaa297087c2da85399",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_63ce5ed729714bbaa297087c2da85399",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
        game_num: 5,
        score: randomScore,
      },
    });

    // Rick Phillips - Game 5
    randomScore = 155;
    game = await prisma.game.upsert({
      where: {
        id: "gam_0af944c72d8f42c89f5a62634d3ccfbe",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f2c2c26d8ceb4508b2d926e6b6d850cb",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_0af944c72d8f42c89f5a62634d3ccfbe",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f2c2c26d8ceb4508b2d926e6b6d850cb",
        game_num: 5,
        score: randomScore,
      },
    });

    // Sara Campbell - Game 5
    randomScore = 219;
    game = await prisma.game.upsert({
      where: {
        id: "gam_71efda97cb714b259c7e2e5c645dfcb1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f341276ce60540b9abaa3e376fca4610",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_71efda97cb714b259c7e2e5c645dfcb1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f341276ce60540b9abaa3e376fca4610",
        game_num: 5,
        score: randomScore,
      },
    });

    // Tony Parker - Game 5
    randomScore = 162;
    game = await prisma.game.upsert({
      where: {
        id: "gam_e3f065b80d824826bafac243cd76ab6a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_84a7f01c3d9840738737be028fd63138",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_e3f065b80d824826bafac243cd76ab6a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_84a7f01c3d9840738737be028fd63138",
        game_num: 5,
        score: randomScore,
      },
    });

    // Uma Evans - Game 5
    randomScore = 166;
    game = await prisma.game.upsert({
      where: {
        id: "gam_855b5f92636e4d35a7e6d4a8ad829730",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_855b5f92636e4d35a7e6d4a8ad829730",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
        game_num: 5,
        score: randomScore,
      },
    });

    // Vince Edwards - Game 5
    randomScore = 201;
    game = await prisma.game.upsert({
      where: {
        id: "gam_a6201f8ec24e400c9b0e140325dff130",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_a6201f8ec24e400c9b0e140325dff130",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
        game_num: 5,
        score: randomScore,
      },
    });

    // Wendy Collins - Game 5
    randomScore = 173;
    game = await prisma.game.upsert({
      where: {
        id: "gam_8dd368357d294f25837e0465699b425c",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_8dd368357d294f25837e0465699b425c",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
        game_num: 5,
        score: randomScore,
      },
    });

    // Zane Stewart - Game 5
    randomScore = 300;
    game = await prisma.game.upsert({
      where: {
        id: "gam_9e41277479a24e2bba9fc20bae8f7add",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_4b9dd90153254e5da0a8bbcd924055da",
        game_num: 5,
        score: randomScore,
      },
      create: {
        id: "gam_9e41277479a24e2bba9fc20bae8f7add",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_4b9dd90153254e5da0a8bbcd924055da",
        game_num: 5,
        score: randomScore,
      },
    });

    /** lanes 21-28 players - Game 6 */

    // Amy Clark - Game 6
    randomScore = 173;
    game = await prisma.game.upsert({
      where: {
        id: "gam_78e69866b17c40009934d8409a688e20",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_78e69866b17c40009934d8409a688e20",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
        game_num: 6,
        score: randomScore,
      },
    });

    // Ben Lewis - Game 6
    randomScore = 275;
    game = await prisma.game.upsert({
      where: {
        id: "gam_571cfccc243f42b594438c20a817dc26",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_571cfccc243f42b594438c20a817dc26",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
        game_num: 6,
        score: randomScore,
      },
    });

    // Cathy Walker - Game 6
    randomScore = 243;
    game = await prisma.game.upsert({
      where: {
        id: "gam_5c500d0b45a64ba3bd73e510dd17d6fe",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_5c500d0b45a64ba3bd73e510dd17d6fe",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
        game_num: 6,
        score: randomScore,
      },
    });

    // Dan Hall - Game 6
    randomScore = 263;
    game = await prisma.game.upsert({
      where: {
        id: "gam_e4e529a4343c4e48bccc94ae397a5c0d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_e4e529a4343c4e48bccc94ae397a5c0d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
        game_num: 6,
        score: randomScore,
      },
    });

    // Ella Young - Game 6
    randomScore = 268;
    game = await prisma.game.upsert({
      where: {
        id: "gam_77dabdab69ac43d182f327371ef5f3c1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_77dabdab69ac43d182f327371ef5f3c1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_73388c9f8eeb4270994d763ca37df4b5",
        game_num: 6,
        score: randomScore,
      },
    });

    // Frank King - Game 6
    randomScore = 165;
    game = await prisma.game.upsert({
      where: {
        id: "gam_7876709a06384fc79088a478eab4e074",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7c957b2aea0c4a54af93ccc46ff4c1f1",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_7876709a06384fc79088a478eab4e074",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7c957b2aea0c4a54af93ccc46ff4c1f1",
        game_num: 6,
        score: randomScore,
      },
    });

    // Grace Wright - Game 6
    randomScore = 242;
    game = await prisma.game.upsert({
      where: {
        id: "gam_d28be818cadb4201be563a9c81fff94a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_1769199259424c6da78ebd6909da44d6",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_d28be818cadb4201be563a9c81fff94a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_1769199259424c6da78ebd6909da44d6",
        game_num: 6,
        score: randomScore,
      },
    });

    // Henry Scott - Game 6
    randomScore = 227;
    game = await prisma.game.upsert({
      where: {
        id: "gam_0cab2eefb80046599113a3e981a05f5c",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_0cab2eefb80046599113a3e981a05f5c",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
        game_num: 6,
        score: randomScore,
      },
    });

    // Ivy Green - Game 6
    randomScore = 231;
    game = await prisma.game.upsert({
      where: {
        id: "gam_f0e3986aadac48b2b2c656595aba894d",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b7c5399a9313464c8332f095146825e7",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_f0e3986aadac48b2b2c656595aba894d",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b7c5399a9313464c8332f095146825e7",
        game_num: 6,
        score: randomScore,
      },
    });

    // Jack Baker - Game 6
    randomScore = 255;
    game = await prisma.game.upsert({
      where: {
        id: "gam_bb735f454fca4587a271e4bbc64245dc",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_bb735f454fca4587a271e4bbc64245dc",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
        game_num: 6,
        score: randomScore,
      },
    });

    // Karen Adams - Game 6
    randomScore = 150;
    game = await prisma.game.upsert({
      where: {
        id: "gam_4e14452cb3d64639ba2ff9167b00531a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_4e14452cb3d64639ba2ff9167b00531a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_246e5f7b8c1e4ff28ee49ed1e8ed31d9",
        game_num: 6,
        score: randomScore,
      },
    });

    // Leo Nelson - Game 6
    randomScore = 234;
    game = await prisma.game.upsert({
      where: {
        id: "gam_3413f22090a84a8385a60e024c8e02e2",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b3b4f230c89348788d79a8af88c290a3",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_3413f22090a84a8385a60e024c8e02e2",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b3b4f230c89348788d79a8af88c290a3",
        game_num: 6,
        score: randomScore,
      },
    });

    // Mia Carter - Game 6
    randomScore = 203;
    game = await prisma.game.upsert({
      where: {
        id: "gam_3a57c7f34f29450abcf11ab43a53d356",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_143e2f631ca54357a90f9e3a837465be",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_3a57c7f34f29450abcf11ab43a53d356",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_143e2f631ca54357a90f9e3a837465be",
        game_num: 6,
        score: randomScore,
      },
    });

    // Nick Mitchell - Game 6
    randomScore = 269;
    game = await prisma.game.upsert({
      where: {
        id: "gam_8659ac5d53284512a3ea3ba89e33fa06",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_95a0bbfcee284c91952482fb73b26643",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_8659ac5d53284512a3ea3ba89e33fa06",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_95a0bbfcee284c91952482fb73b26643",
        game_num: 6,
        score: randomScore,
      },
    });

    // Olivia Perez - Game 6
    randomScore = 168;
    game = await prisma.game.upsert({
      where: {
        id: "gam_91ecd48d16954f8db56e90d1024e2847",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_91ecd48d16954f8db56e90d1024e2847",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
        game_num: 6,
        score: randomScore,
      },
    });

    // Pete Roberts - Game 6
    randomScore = 219;
    game = await prisma.game.upsert({
      where: {
        id: "gam_4f80855242e848f5b1daf31ec8f956c3",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_4f80855242e848f5b1daf31ec8f956c3",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
        game_num: 6,
        score: randomScore,
      },
    });

    // Quinn Turner - Game 6
    randomScore = 269;
    game = await prisma.game.upsert({
      where: {
        id: "gam_5e9310752fd6400fb104455fe3b36ccd",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_5e9310752fd6400fb104455fe3b36ccd",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_b50c41e70fb847db90c3977e40e6fad3",
        game_num: 6,
        score: randomScore,
      },
    });

    // Rick Phillips - Game 6
    randomScore = 198;
    game = await prisma.game.upsert({
      where: {
        id: "gam_622d3f192a04426f83cabe1a99974188",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f2c2c26d8ceb4508b2d926e6b6d850cb",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_622d3f192a04426f83cabe1a99974188",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f2c2c26d8ceb4508b2d926e6b6d850cb",
        game_num: 6,
        score: randomScore,
      },
    });

    // Sara Campbell - Game 6
    randomScore = 151;
    game = await prisma.game.upsert({
      where: {
        id: "gam_08f385814c3b4e399ddcbcaa34c65a8a",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f341276ce60540b9abaa3e376fca4610",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_08f385814c3b4e399ddcbcaa34c65a8a",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_f341276ce60540b9abaa3e376fca4610",
        game_num: 6,
        score: randomScore,
      },
    });

    // Tony Parker - Game 6
    randomScore = 257;
    game = await prisma.game.upsert({
      where: {
        id: "gam_ddfcd59831c5442490c258c4c4c546f1",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_84a7f01c3d9840738737be028fd63138",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_ddfcd59831c5442490c258c4c4c546f1",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_84a7f01c3d9840738737be028fd63138",
        game_num: 6,
        score: randomScore,
      },
    });

    // Uma Evans - Game 6
    randomScore = 211;
    game = await prisma.game.upsert({
      where: {
        id: "gam_3f56891397ad4caca756c5349d075813",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_3f56891397ad4caca756c5349d075813",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
        game_num: 6,
        score: randomScore,
      },
    });

    // Vince Edwards - Game 6
    randomScore = 248;
    game = await prisma.game.upsert({
      where: {
        id: "gam_273e35677de14b88b8671cb11029a11e",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_273e35677de14b88b8671cb11029a11e",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
        game_num: 6,
        score: randomScore,
      },
    });

    // Wendy Collins - Game 6
    randomScore = 269;
    game = await prisma.game.upsert({
      where: {
        id: "gam_1f889f5b03fe4609bd481a0237121566",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_1f889f5b03fe4609bd481a0237121566",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_5134bb97330540c291ea0fd199e5bc44",
        game_num: 6,
        score: randomScore,
      },
    });

    // Zane Stewart - Game 6
    randomScore = 187;
    game = await prisma.game.upsert({
      where: {
        id: "gam_b76bf98829e74135a04c51747c14c80b",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_4b9dd90153254e5da0a8bbcd924055da",
        game_num: 6,
        score: randomScore,
      },
      create: {
        id: "gam_b76bf98829e74135a04c51747c14c80b",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        player_id: "ply_4b9dd90153254e5da0a8bbcd924055da",
        game_num: 6,
        score: randomScore,
      },
    });

    console.log("Upserted Games: ", 366);
    return 366;
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function main() {

  let count = await gamesUpsert_FullTmnt();
  if (count < 0) return;
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

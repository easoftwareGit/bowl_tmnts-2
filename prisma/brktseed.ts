import "dotenv/config"; // make sure DATABASE_URL is loaded

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set in the environment");
}

const adapter = new PrismaPg({ connectionString });

const prisma = new PrismaClient({ adapter });

async function byePlayerUpsert_FullTmnt() {
  try {
    await prisma.player.upsert({
      where: {
        id: "bye_d0b0d7e570744d208ee0837ca601939b",
      },
      update: {
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        first_name: "Bye",
        last_name: "",
        average: 0,
        lane: null,
        position: null,
      },
      create: {
        id: "bye_d0b0d7e570744d208ee0837ca601939b",
        squad_id: "sqd_8e4266e1174642c7a1bcec47a50f275f",
        first_name: "Bye",
        last_name: "",
        average: 0,
        lane: null,
        position: null,
      },
    });
    console.log("Upserted bye_player: ", 1); 
    return 1;
  } catch (error) {
    console.log(error);
    return -1;
  }  
}

async function oneBrktsUpset_FullTmnt() {
  const oneBrkts = [
    // scratch: games 1-3
    {
      id: "obk_4fca64c1cb144a78a8c9f778b03672f0",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 0,
    },
    {
      id: "obk_d763f13ac40742cd90a9e144da7900b1",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 1,
    },
    {
      id: "obk_86c7298c10cf42e8bd6a931b7f72c13b",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 2,
    },
    {
      id: "obk_6246afe30c3f49178c1d1a5d405c708f",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 3,
    },
    {
      id: "obk_a452a78ab0ff4f9da6fd441898a8a5a0",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 4,
    },
    {
      id: "obk_0f461fbf2098478eb77fe4a6d4d46ce7",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 5,
    },
    {
      id: "obk_d11572bd731f466296da76b87e588935",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 6,
    },
    {
      id: "obk_2b8b1507904f451f8e4d8af375ed9d88",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 7,
    },
    {
      id: "obk_ef581e545e6444828329480fce403be3",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 8,
    },
    {
      id: "obk_eb562288124144b8a1a6a4a7315963f4",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 9,
    },
    {
      id: "obk_730b29ac8bc342878e38d63911fc1989",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 10,
    },
    {
      id: "obk_d51d3a95baa54dec94a46a5aef8bc81a",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 11,
    },
    {
      id: "obk_f7f9b5da464c47a09c285de1213abf74",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 12,
    },
    {
      id: "obk_39f07490b29c4d62949ef177830e7af1",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 13,
    },
    {
      id: "obk_11346db367e84a50b4ab85ed8cda3924",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 14,
    },
    {
      id: "obk_2634a05fb34747829ea7d5d947d4164a",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 15,
    },
    {
      id: "obk_820d52c57f82412fa9511cdf70f979c1",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e0",
      bindex: 16,
    },
    // scratch: games 4-6
    {
      id: "obk_c5e5c28d4b4a4654965d0fba3e82a28f",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 0,
    },
    {
      id: "obk_b0ac013603604c8fa6b22e5b2e8cdbf6",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 1,
    },
    {
      id: "obk_0b1599f9e4af4970b9e7a99192fc5199",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 2,
    },
    {
      id: "obk_d39fa4725d3d45b5aacf4436f60374b5",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 3,
    },
    {
      id: "obk_96b963b6320b41e997a0617224aafdbd",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 4,
    },
    {
      id: "obk_a699501b31ca45499143ce192668e96b",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 5,
    },
    {
      id: "obk_fe660432481646d5bafa4335964295d7",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 6,
    },
    {
      id: "obk_fcc665e866ea470aaa279981f1ea18cb",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 7,
    },
    {
      id: "obk_c6e17101244740139675fd8b575b5fa6",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 8,
    },
    {
      id: "obk_c9790cb0df304d0ba79b8d1fe4e33d65",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 9,
    },
    {
      id: "obk_def297782adf4614a93ea4005dcef840",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 10,
    },
    {
      id: "obk_8c9410f8bdb746778e0da3c459b17809",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 11,
    },
    {
      id: "obk_b4bf5eb22756416b87ce5770e074853e",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 12,
    },
    {
      id: "obk_be8ff7b077b34fa49cf05bc90b4bd112",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 13,
    },
    {
      id: "obk_ebcbca78c2d34538bdf7bbe69fab3ed4",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 14,
    },
    {
      id: "obk_98b75b1acdac4b49aaf68f473d5b3a5a",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 15,
    },
    {
      id: "obk_334092709e974ccaa9e7680fe816c84f",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc83",
      bindex: 16,
    },
    // hdcp: games 1-3
    {
      id: "obk_d01e93e226c249049f6691021f81cac8",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 0,
    },
    {
      id: "obk_1c640e3b8e564c419d6efe3a2014986f",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 1,
    },
    {
      id: "obk_4619648459eb4f37ac4c2f46b8ebfc13",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 2,
    },
    {
      id: "obk_6975ee4786d84066a500c8aec4c865b1",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 3,
    },
    {
      id: "obk_1edf9345121f4f6083e5c87d2e0e4100",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 4,
    },
    {
      id: "obk_cad9ecd51f4e45f3be722ac1365501ac",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 5,
    },
    {
      id: "obk_cadd0e9bc17f45aaa0bf9f129a43f563",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 6,
    },
    {
      id: "obk_c4fb8620b6774344b4f18bdf8f450f5d",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 7,
    },
    {
      id: "obk_7b22b1607ac0432c82d69f8778ae4503",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 8,
    },
    {
      id: "obk_975f37e435d94946bd27a590f027dbeb",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 9,
    },
    {
      id: "obk_579b5c3d7cb34a9c8081518e28efcd7e",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 10,
    },
    {
      id: "obk_231c3ff839fc4445a8a62835e32a084f",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 11,
    },
    {
      id: "obk_36d9353682084fa2b7acdde782e6c1ff",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 12,
    },
    {
      id: "obk_b93a5bece9f1436988766055cbf340a0",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 13,
    },
    {
      id: "obk_a1dd1e0121b24222811da6a0ce9eba54",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 14,
    },
    {
      id: "obk_a0fac169234d40109651293f10cb7c6e",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 15,
    },
    {
      id: "obk_14b293ad47524002a50639844d708896",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 16,
    },
    {
      id: "obk_a3a1b5c706294df0816aebd2ae168f18",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 17,
    },
    {
      id: "obk_99279a656025409691c84f675692bafd",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 18,
    },
    {
      id: "obk_de8d3e1dbc584f03a3e29b202aa59f9a",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 19,
    },
    {
      id: "obk_5d9715904062441397491a29ed7b30b1",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 20,
    },
    {
      id: "obk_3b03c524194a49039203d2536d4d6666",
      brkt_id: "brk_3e6bf51cc1ca4748ad5e8abab88277e1",
      bindex: 21,
    },
    // hdcp: games 4-6
    {
      id: "obk_d8d3d08f3b9d456e85a5c6102f0371e0",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 0,
    },
    {
      id: "obk_4b08f30a04ab4b84a9ca8ebd193757a9",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 1,
    },
    {
      id: "obk_462f590fd0f44702a32e1d32420cf707",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 2,
    },
    {
      id: "obk_cfefc5e257014146969374abc22c6fff",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 3,
    },
    {
      id: "obk_8117820e86d742d780b91e9d4479d686",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 4,
    },
    {
      id: "obk_cfcb909cb7f24710880d440ebec56c71",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 5,
    },
    {
      id: "obk_71a9fe4318764d25937583d75a753762",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 6,
    },
    {
      id: "obk_8020bed8d511420f9a04f0766e723a6d",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 7,
    },
    {
      id: "obk_920cdb9135ff40bdbaad6607553f45d6",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 8,
    },
    {
      id: "obk_32d083c426d24ecd85a82224143f48d9",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 9,
    },
    {
      id: "obk_2d204976130149ecb323fe9fbec6ba98",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 10,
    },
    {
      id: "obk_173f4b46624546ababece20129c09ae1",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 11,
    },
    {
      id: "obk_03fb1b65f5534dd0975c6236099bda19",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 12,
    },
    {
      id: "obk_088bccce90a245649ba8962b0424d2a7",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 13,
    },
    {
      id: "obk_5a79b2191d4d4ce597735ba2be3c1801",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 14,
    },
    {
      id: "obk_2659aafa0ed64fc19e07b72e16b11def",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 15,
    },
    {
      id: "obk_9cabd1172e554fc1bfd392e2714ece6c",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 16,
    },
    {
      id: "obk_82f625bc02b94bedb4db15cfeca8a288",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 17,
    },
    {
      id: "obk_386ce5f0742e43d9ad7558b2e390d332",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 18,
    },
    {
      id: "obk_69a16205a9a34dc7973283f5fae2faec",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 19,
    },
    {
      id: "obk_c48c960e29b749459cce5a07cae0450f",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 20,
    },
    {
      id: "obk_7d0dd536a6ca4827a6c88dbebd961fd1",
      brkt_id: "brk_fd88cd2f5a164e8c8f758daae18bfc84",
      bindex: 21,
    },

  ];

  try {
    for (const oneBrktData of oneBrkts) {
      const { id, brkt_id, bindex } = oneBrktData;

      await prisma.one_Brkt.upsert({
        where: { id },
        update: { brkt_id, bindex },
        create: { id, brkt_id, bindex },
      });
    }

    console.log("Upserted one_Brkt: ", oneBrkts.length); 
    return oneBrkts.length; // 34 oneBrkts

  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function brktSeedUpset_FullTmnt() {
  const brktSeeds = [
    // scratch: games 1-3
    {
      one_brkt_id: "obk_4fca64c1cb144a78a8c9f778b03672f0",
      seed: 0,
      player_id: "bye_d0b0d7e570744d208ee0837ca601939b",
    },
    {
      one_brkt_id: "obk_4fca64c1cb144a78a8c9f778b03672f0",
      seed: 1,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_4fca64c1cb144a78a8c9f778b03672f0",
      seed: 2,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_4fca64c1cb144a78a8c9f778b03672f0",
      seed: 3,
      player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_4fca64c1cb144a78a8c9f778b03672f0",
      seed: 4,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_4fca64c1cb144a78a8c9f778b03672f0",
      seed: 5,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_4fca64c1cb144a78a8c9f778b03672f0",
      seed: 6,
      player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_4fca64c1cb144a78a8c9f778b03672f0",
      seed: 7,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d763f13ac40742cd90a9e144da7900b1",
      seed: 0,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d763f13ac40742cd90a9e144da7900b1",
      seed: 1,
      player_id: "bye_d0b0d7e570744d208ee0837ca601939b",
    },
    {
      one_brkt_id: "obk_d763f13ac40742cd90a9e144da7900b1",
      seed: 2,
      player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d763f13ac40742cd90a9e144da7900b1",
      seed: 3,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d763f13ac40742cd90a9e144da7900b1",
      seed: 4,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d763f13ac40742cd90a9e144da7900b1",
      seed: 5,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d763f13ac40742cd90a9e144da7900b1",
      seed: 6,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d763f13ac40742cd90a9e144da7900b1",
      seed: 7,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_86c7298c10cf42e8bd6a931b7f72c13b",
      seed: 0,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_86c7298c10cf42e8bd6a931b7f72c13b",
      seed: 1,
      player_id: "bye_d0b0d7e570744d208ee0837ca601939b",
    },
    {
      one_brkt_id: "obk_86c7298c10cf42e8bd6a931b7f72c13b",
      seed: 2,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_86c7298c10cf42e8bd6a931b7f72c13b",
      seed: 3,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_86c7298c10cf42e8bd6a931b7f72c13b",
      seed: 4,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_86c7298c10cf42e8bd6a931b7f72c13b",
      seed: 5,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_86c7298c10cf42e8bd6a931b7f72c13b",
      seed: 6,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_86c7298c10cf42e8bd6a931b7f72c13b",
      seed: 7,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_6246afe30c3f49178c1d1a5d405c708f",
      seed: 0,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_6246afe30c3f49178c1d1a5d405c708f",
      seed: 1,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_6246afe30c3f49178c1d1a5d405c708f",
      seed: 2,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_6246afe30c3f49178c1d1a5d405c708f",
      seed: 3,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_6246afe30c3f49178c1d1a5d405c708f",
      seed: 4,
      player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_6246afe30c3f49178c1d1a5d405c708f",
      seed: 5,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_6246afe30c3f49178c1d1a5d405c708f",
      seed: 6,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_6246afe30c3f49178c1d1a5d405c708f",
      seed: 7,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a452a78ab0ff4f9da6fd441898a8a5a0",
      seed: 0,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a452a78ab0ff4f9da6fd441898a8a5a0",
      seed: 1,
      player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a452a78ab0ff4f9da6fd441898a8a5a0",
      seed: 2,
      player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a452a78ab0ff4f9da6fd441898a8a5a0",
      seed: 3,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a452a78ab0ff4f9da6fd441898a8a5a0",
      seed: 4,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a452a78ab0ff4f9da6fd441898a8a5a0",
      seed: 5,
      player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a452a78ab0ff4f9da6fd441898a8a5a0",
      seed: 6,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a452a78ab0ff4f9da6fd441898a8a5a0",
      seed: 7,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_0f461fbf2098478eb77fe4a6d4d46ce7",
      seed: 0,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_0f461fbf2098478eb77fe4a6d4d46ce7",
      seed: 1,
      player_id: "bye_d0b0d7e570744d208ee0837ca601939b",
    },
    {
      one_brkt_id: "obk_0f461fbf2098478eb77fe4a6d4d46ce7",
      seed: 2,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_0f461fbf2098478eb77fe4a6d4d46ce7",
      seed: 3,
      player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_0f461fbf2098478eb77fe4a6d4d46ce7",
      seed: 4,
      player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_0f461fbf2098478eb77fe4a6d4d46ce7",
      seed: 5,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_0f461fbf2098478eb77fe4a6d4d46ce7",
      seed: 6,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_0f461fbf2098478eb77fe4a6d4d46ce7",
      seed: 7,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d11572bd731f466296da76b87e588935",
      seed: 0,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d11572bd731f466296da76b87e588935",
      seed: 1,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d11572bd731f466296da76b87e588935",
      seed: 2,
      player_id: "bye_d0b0d7e570744d208ee0837ca601939b",
    },
    {
      one_brkt_id: "obk_d11572bd731f466296da76b87e588935",
      seed: 3,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d11572bd731f466296da76b87e588935",
      seed: 4,
      player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d11572bd731f466296da76b87e588935",
      seed: 5,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d11572bd731f466296da76b87e588935",
      seed: 6,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d11572bd731f466296da76b87e588935",
      seed: 7,
      player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2b8b1507904f451f8e4d8af375ed9d88",
      seed: 0,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2b8b1507904f451f8e4d8af375ed9d88",
      seed: 1,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2b8b1507904f451f8e4d8af375ed9d88",
      seed: 2,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2b8b1507904f451f8e4d8af375ed9d88",
      seed: 3,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2b8b1507904f451f8e4d8af375ed9d88",
      seed: 4,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2b8b1507904f451f8e4d8af375ed9d88",
      seed: 5,
      player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2b8b1507904f451f8e4d8af375ed9d88",
      seed: 6,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2b8b1507904f451f8e4d8af375ed9d88",
      seed: 7,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_ef581e545e6444828329480fce403be3",
      seed: 0,
      player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_ef581e545e6444828329480fce403be3",
      seed: 1,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_ef581e545e6444828329480fce403be3",
      seed: 2,
      player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_ef581e545e6444828329480fce403be3",
      seed: 3,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_ef581e545e6444828329480fce403be3",
      seed: 4,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_ef581e545e6444828329480fce403be3",
      seed: 5,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_ef581e545e6444828329480fce403be3",
      seed: 6,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_ef581e545e6444828329480fce403be3",
      seed: 7,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_eb562288124144b8a1a6a4a7315963f4",
      seed: 0,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_eb562288124144b8a1a6a4a7315963f4",
      seed: 1,
      player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_eb562288124144b8a1a6a4a7315963f4",
      seed: 2,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_eb562288124144b8a1a6a4a7315963f4",
      seed: 3,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_eb562288124144b8a1a6a4a7315963f4",
      seed: 4,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_eb562288124144b8a1a6a4a7315963f4",
      seed: 5,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_eb562288124144b8a1a6a4a7315963f4",
      seed: 6,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_eb562288124144b8a1a6a4a7315963f4",
      seed: 7,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_730b29ac8bc342878e38d63911fc1989",
      seed: 0,
      player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_730b29ac8bc342878e38d63911fc1989",
      seed: 1,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_730b29ac8bc342878e38d63911fc1989",
      seed: 2,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_730b29ac8bc342878e38d63911fc1989",
      seed: 3,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_730b29ac8bc342878e38d63911fc1989",
      seed: 4,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_730b29ac8bc342878e38d63911fc1989",
      seed: 5,
      player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_730b29ac8bc342878e38d63911fc1989",
      seed: 6,
      player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_730b29ac8bc342878e38d63911fc1989",
      seed: 7,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d51d3a95baa54dec94a46a5aef8bc81a",
      seed: 0,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d51d3a95baa54dec94a46a5aef8bc81a",
      seed: 1,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d51d3a95baa54dec94a46a5aef8bc81a",
      seed: 2,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d51d3a95baa54dec94a46a5aef8bc81a",
      seed: 3,
      player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d51d3a95baa54dec94a46a5aef8bc81a",
      seed: 4,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d51d3a95baa54dec94a46a5aef8bc81a",
      seed: 5,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d51d3a95baa54dec94a46a5aef8bc81a",
      seed: 6,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d51d3a95baa54dec94a46a5aef8bc81a",
      seed: 7,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_f7f9b5da464c47a09c285de1213abf74",
      seed: 0,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_f7f9b5da464c47a09c285de1213abf74",
      seed: 1,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_f7f9b5da464c47a09c285de1213abf74",
      seed: 2,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_f7f9b5da464c47a09c285de1213abf74",
      seed: 3,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_f7f9b5da464c47a09c285de1213abf74",
      seed: 4,
      player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_f7f9b5da464c47a09c285de1213abf74",
      seed: 5,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_f7f9b5da464c47a09c285de1213abf74",
      seed: 6,
      player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_f7f9b5da464c47a09c285de1213abf74",
      seed: 7,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_39f07490b29c4d62949ef177830e7af1",
      seed: 0,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_39f07490b29c4d62949ef177830e7af1",
      seed: 1,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_39f07490b29c4d62949ef177830e7af1",
      seed: 2,
      player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_39f07490b29c4d62949ef177830e7af1",
      seed: 3,
      player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_39f07490b29c4d62949ef177830e7af1",
      seed: 4,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_39f07490b29c4d62949ef177830e7af1",
      seed: 5,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_39f07490b29c4d62949ef177830e7af1",
      seed: 6,
      player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_39f07490b29c4d62949ef177830e7af1",
      seed: 7,
      player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_11346db367e84a50b4ab85ed8cda3924",
      seed: 0,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_11346db367e84a50b4ab85ed8cda3924",
      seed: 1,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_11346db367e84a50b4ab85ed8cda3924",
      seed: 2,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_11346db367e84a50b4ab85ed8cda3924",
      seed: 3,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_11346db367e84a50b4ab85ed8cda3924",
      seed: 4,
      player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_11346db367e84a50b4ab85ed8cda3924",
      seed: 5,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_11346db367e84a50b4ab85ed8cda3924",
      seed: 6,
      player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_11346db367e84a50b4ab85ed8cda3924",
      seed: 7,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2634a05fb34747829ea7d5d947d4164a",
      seed: 0,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2634a05fb34747829ea7d5d947d4164a",
      seed: 1,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2634a05fb34747829ea7d5d947d4164a",
      seed: 2,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2634a05fb34747829ea7d5d947d4164a",
      seed: 3,
      player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2634a05fb34747829ea7d5d947d4164a",
      seed: 4,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2634a05fb34747829ea7d5d947d4164a",
      seed: 5,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2634a05fb34747829ea7d5d947d4164a",
      seed: 6,
      player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2634a05fb34747829ea7d5d947d4164a",
      seed: 7,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_820d52c57f82412fa9511cdf70f979c1",
      seed: 0,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_820d52c57f82412fa9511cdf70f979c1",
      seed: 1,
      player_id: "bye_d0b0d7e570744d208ee0837ca601939b",
    },
    {
      one_brkt_id: "obk_820d52c57f82412fa9511cdf70f979c1",
      seed: 2,
      player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_820d52c57f82412fa9511cdf70f979c1",
      seed: 3,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_820d52c57f82412fa9511cdf70f979c1",
      seed: 4,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_820d52c57f82412fa9511cdf70f979c1",
      seed: 5,
      player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_820d52c57f82412fa9511cdf70f979c1",
      seed: 6,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_820d52c57f82412fa9511cdf70f979c1",
      seed: 7,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    // scratch: games 4-6
    {
      one_brkt_id: "obk_c5e5c28d4b4a4654965d0fba3e82a28f",
      seed: 0,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c5e5c28d4b4a4654965d0fba3e82a28f",
      seed: 1,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c5e5c28d4b4a4654965d0fba3e82a28f",
      seed: 2,
      player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c5e5c28d4b4a4654965d0fba3e82a28f",
      seed: 3,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c5e5c28d4b4a4654965d0fba3e82a28f",
      seed: 4,
      player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c5e5c28d4b4a4654965d0fba3e82a28f",
      seed: 5,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c5e5c28d4b4a4654965d0fba3e82a28f",
      seed: 6,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c5e5c28d4b4a4654965d0fba3e82a28f",
      seed: 7,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b0ac013603604c8fa6b22e5b2e8cdbf6",
      seed: 0,
      player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b0ac013603604c8fa6b22e5b2e8cdbf6",
      seed: 1,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b0ac013603604c8fa6b22e5b2e8cdbf6",
      seed: 2,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b0ac013603604c8fa6b22e5b2e8cdbf6",
      seed: 3,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b0ac013603604c8fa6b22e5b2e8cdbf6",
      seed: 4,
      player_id: "bye_d0b0d7e570744d208ee0837ca601939b",
    },
    {
      one_brkt_id: "obk_b0ac013603604c8fa6b22e5b2e8cdbf6",
      seed: 5,
      player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b0ac013603604c8fa6b22e5b2e8cdbf6",
      seed: 6,
      player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b0ac013603604c8fa6b22e5b2e8cdbf6",
      seed: 7,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_0b1599f9e4af4970b9e7a99192fc5199",
      seed: 0,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_0b1599f9e4af4970b9e7a99192fc5199",
      seed: 1,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_0b1599f9e4af4970b9e7a99192fc5199",
      seed: 2,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_0b1599f9e4af4970b9e7a99192fc5199",
      seed: 3,
      player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_0b1599f9e4af4970b9e7a99192fc5199",
      seed: 4,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_0b1599f9e4af4970b9e7a99192fc5199",
      seed: 5,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_0b1599f9e4af4970b9e7a99192fc5199",
      seed: 6,
      player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_0b1599f9e4af4970b9e7a99192fc5199",
      seed: 7,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d39fa4725d3d45b5aacf4436f60374b5",
      seed: 0,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d39fa4725d3d45b5aacf4436f60374b5",
      seed: 1,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d39fa4725d3d45b5aacf4436f60374b5",
      seed: 2,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d39fa4725d3d45b5aacf4436f60374b5",
      seed: 3,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d39fa4725d3d45b5aacf4436f60374b5",
      seed: 4,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d39fa4725d3d45b5aacf4436f60374b5",
      seed: 5,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d39fa4725d3d45b5aacf4436f60374b5",
      seed: 6,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d39fa4725d3d45b5aacf4436f60374b5",
      seed: 7,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_96b963b6320b41e997a0617224aafdbd",
      seed: 0,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_96b963b6320b41e997a0617224aafdbd",
      seed: 1,
      player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_96b963b6320b41e997a0617224aafdbd",
      seed: 2,
      player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_96b963b6320b41e997a0617224aafdbd",
      seed: 3,
      player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_96b963b6320b41e997a0617224aafdbd",
      seed: 4,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_96b963b6320b41e997a0617224aafdbd",
      seed: 5,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_96b963b6320b41e997a0617224aafdbd",
      seed: 6,
      player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_96b963b6320b41e997a0617224aafdbd",
      seed: 7,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a699501b31ca45499143ce192668e96b",
      seed: 0,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a699501b31ca45499143ce192668e96b",
      seed: 1,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a699501b31ca45499143ce192668e96b",
      seed: 2,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a699501b31ca45499143ce192668e96b",
      seed: 3,
      player_id: "bye_d0b0d7e570744d208ee0837ca601939b",
    },
    {
      one_brkt_id: "obk_a699501b31ca45499143ce192668e96b",
      seed: 4,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a699501b31ca45499143ce192668e96b",
      seed: 5,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a699501b31ca45499143ce192668e96b",
      seed: 6,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a699501b31ca45499143ce192668e96b",
      seed: 7,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_fe660432481646d5bafa4335964295d7",
      seed: 0,
      player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_fe660432481646d5bafa4335964295d7",
      seed: 1,
      player_id: "ply_a20758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_fe660432481646d5bafa4335964295d7",
      seed: 2,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_fe660432481646d5bafa4335964295d7",
      seed: 3,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_fe660432481646d5bafa4335964295d7",
      seed: 4,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_fe660432481646d5bafa4335964295d7",
      seed: 5,
      player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_fe660432481646d5bafa4335964295d7",
      seed: 6,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_fe660432481646d5bafa4335964295d7",
      seed: 7,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_fcc665e866ea470aaa279981f1ea18cb",
      seed: 0,
      player_id: "bye_d0b0d7e570744d208ee0837ca601939b",
    },
    {
      one_brkt_id: "obk_fcc665e866ea470aaa279981f1ea18cb",
      seed: 1,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_fcc665e866ea470aaa279981f1ea18cb",
      seed: 2,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_fcc665e866ea470aaa279981f1ea18cb",
      seed: 3,
      player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_fcc665e866ea470aaa279981f1ea18cb",
      seed: 4,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_fcc665e866ea470aaa279981f1ea18cb",
      seed: 5,
      player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_fcc665e866ea470aaa279981f1ea18cb",
      seed: 6,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_fcc665e866ea470aaa279981f1ea18cb",
      seed: 7,
      player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c6e17101244740139675fd8b575b5fa6",
      seed: 0,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c6e17101244740139675fd8b575b5fa6",
      seed: 1,
      player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c6e17101244740139675fd8b575b5fa6",
      seed: 2,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c6e17101244740139675fd8b575b5fa6",
      seed: 3,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c6e17101244740139675fd8b575b5fa6",
      seed: 4,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c6e17101244740139675fd8b575b5fa6",
      seed: 5,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c6e17101244740139675fd8b575b5fa6",
      seed: 6,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c6e17101244740139675fd8b575b5fa6",
      seed: 7,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c9790cb0df304d0ba79b8d1fe4e33d65",
      seed: 0,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c9790cb0df304d0ba79b8d1fe4e33d65",
      seed: 1,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c9790cb0df304d0ba79b8d1fe4e33d65",
      seed: 2,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c9790cb0df304d0ba79b8d1fe4e33d65",
      seed: 3,
      player_id: "bye_d0b0d7e570744d208ee0837ca601939b",
    },
    {
      one_brkt_id: "obk_c9790cb0df304d0ba79b8d1fe4e33d65",
      seed: 4,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c9790cb0df304d0ba79b8d1fe4e33d65",
      seed: 5,
      player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c9790cb0df304d0ba79b8d1fe4e33d65",
      seed: 6,
      player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c9790cb0df304d0ba79b8d1fe4e33d65",
      seed: 7,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_def297782adf4614a93ea4005dcef840",
      seed: 0,
      player_id: "bye_d0b0d7e570744d208ee0837ca601939b",
    },
    {
      one_brkt_id: "obk_def297782adf4614a93ea4005dcef840",
      seed: 1,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_def297782adf4614a93ea4005dcef840",
      seed: 2,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_def297782adf4614a93ea4005dcef840",
      seed: 3,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_def297782adf4614a93ea4005dcef840",
      seed: 4,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_def297782adf4614a93ea4005dcef840",
      seed: 5,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_def297782adf4614a93ea4005dcef840",
      seed: 6,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_def297782adf4614a93ea4005dcef840",
      seed: 7,
      player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8c9410f8bdb746778e0da3c459b17809",
      seed: 0,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8c9410f8bdb746778e0da3c459b17809",
      seed: 1,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8c9410f8bdb746778e0da3c459b17809",
      seed: 2,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8c9410f8bdb746778e0da3c459b17809",
      seed: 3,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8c9410f8bdb746778e0da3c459b17809",
      seed: 4,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8c9410f8bdb746778e0da3c459b17809",
      seed: 5,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8c9410f8bdb746778e0da3c459b17809",
      seed: 6,
      player_id: "ply_a19758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8c9410f8bdb746778e0da3c459b17809",
      seed: 7,
      player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b4bf5eb22756416b87ce5770e074853e",
      seed: 0,
      player_id: "ply_a17758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b4bf5eb22756416b87ce5770e074853e",
      seed: 1,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b4bf5eb22756416b87ce5770e074853e",
      seed: 2,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b4bf5eb22756416b87ce5770e074853e",
      seed: 3,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b4bf5eb22756416b87ce5770e074853e",
      seed: 4,
      player_id: "ply_a10758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b4bf5eb22756416b87ce5770e074853e",
      seed: 5,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b4bf5eb22756416b87ce5770e074853e",
      seed: 6,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b4bf5eb22756416b87ce5770e074853e",
      seed: 7,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_be8ff7b077b34fa49cf05bc90b4bd112",
      seed: 0,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_be8ff7b077b34fa49cf05bc90b4bd112",
      seed: 1,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_be8ff7b077b34fa49cf05bc90b4bd112",
      seed: 2,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_be8ff7b077b34fa49cf05bc90b4bd112",
      seed: 3,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_be8ff7b077b34fa49cf05bc90b4bd112",
      seed: 4,
      player_id: "ply_a15758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_be8ff7b077b34fa49cf05bc90b4bd112",
      seed: 5,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_be8ff7b077b34fa49cf05bc90b4bd112",
      seed: 6,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_be8ff7b077b34fa49cf05bc90b4bd112",
      seed: 7,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_ebcbca78c2d34538bdf7bbe69fab3ed4",
      seed: 0,
      player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_ebcbca78c2d34538bdf7bbe69fab3ed4",
      seed: 1,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_ebcbca78c2d34538bdf7bbe69fab3ed4",
      seed: 2,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_ebcbca78c2d34538bdf7bbe69fab3ed4",
      seed: 3,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_ebcbca78c2d34538bdf7bbe69fab3ed4",
      seed: 4,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_ebcbca78c2d34538bdf7bbe69fab3ed4",
      seed: 5,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_ebcbca78c2d34538bdf7bbe69fab3ed4",
      seed: 6,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_ebcbca78c2d34538bdf7bbe69fab3ed4",
      seed: 7,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_98b75b1acdac4b49aaf68f473d5b3a5a",
      seed: 0,
      player_id: "bye_d0b0d7e570744d208ee0837ca601939b",
    },
    {
      one_brkt_id: "obk_98b75b1acdac4b49aaf68f473d5b3a5a",
      seed: 1,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_98b75b1acdac4b49aaf68f473d5b3a5a",
      seed: 2,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_98b75b1acdac4b49aaf68f473d5b3a5a",
      seed: 3,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_98b75b1acdac4b49aaf68f473d5b3a5a",
      seed: 4,
      player_id: "ply_a12758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_98b75b1acdac4b49aaf68f473d5b3a5a",
      seed: 5,
      player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_98b75b1acdac4b49aaf68f473d5b3a5a",
      seed: 6,
      player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_98b75b1acdac4b49aaf68f473d5b3a5a",
      seed: 7,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_334092709e974ccaa9e7680fe816c84f",
      seed: 0,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_334092709e974ccaa9e7680fe816c84f",
      seed: 1,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_334092709e974ccaa9e7680fe816c84f",
      seed: 2,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_334092709e974ccaa9e7680fe816c84f",
      seed: 3,
      player_id: "ply_a14758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_334092709e974ccaa9e7680fe816c84f",
      seed: 4,
      player_id: "ply_a16758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_334092709e974ccaa9e7680fe816c84f",
      seed: 5,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_334092709e974ccaa9e7680fe816c84f",
      seed: 6,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_334092709e974ccaa9e7680fe816c84f",
      seed: 7,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    // hdcp: games 1-3
    {
      one_brkt_id: "obk_d01e93e226c249049f6691021f81cac8",
      seed: 0,
      player_id: "ply_95a0bbfcee284c91952482fb73b26643",
    },
    {
      one_brkt_id: "obk_d01e93e226c249049f6691021f81cac8",
      seed: 1,
      player_id: "ply_f341276ce60540b9abaa3e376fca4610",
    },
    {
      one_brkt_id: "obk_d01e93e226c249049f6691021f81cac8",
      seed: 2,
      player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
    },
    {
      one_brkt_id: "obk_d01e93e226c249049f6691021f81cac8",
      seed: 3,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d01e93e226c249049f6691021f81cac8",
      seed: 4,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d01e93e226c249049f6691021f81cac8",
      seed: 5,
      player_id: "ply_143e2f631ca54357a90f9e3a837465be",
    },
    {
      one_brkt_id: "obk_d01e93e226c249049f6691021f81cac8",
      seed: 6,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d01e93e226c249049f6691021f81cac8",
      seed: 7,
      player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
    },
    {
      one_brkt_id: "obk_1c640e3b8e564c419d6efe3a2014986f",
      seed: 0,
      player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
    },
    {
      one_brkt_id: "obk_1c640e3b8e564c419d6efe3a2014986f",
      seed: 1,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_1c640e3b8e564c419d6efe3a2014986f",
      seed: 2,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_1c640e3b8e564c419d6efe3a2014986f",
      seed: 3,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_1c640e3b8e564c419d6efe3a2014986f",
      seed: 4,
      player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
    },
    {
      one_brkt_id: "obk_1c640e3b8e564c419d6efe3a2014986f",
      seed: 5,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_1c640e3b8e564c419d6efe3a2014986f",
      seed: 6,
      player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
    },
    {
      one_brkt_id: "obk_1c640e3b8e564c419d6efe3a2014986f",
      seed: 7,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_4619648459eb4f37ac4c2f46b8ebfc13",
      seed: 0,
      player_id: "ply_b7c5399a9313464c8332f095146825e7",
    },
    {
      one_brkt_id: "obk_4619648459eb4f37ac4c2f46b8ebfc13",
      seed: 1,
      player_id: "ply_f341276ce60540b9abaa3e376fca4610",
    },
    {
      one_brkt_id: "obk_4619648459eb4f37ac4c2f46b8ebfc13",
      seed: 2,
      player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
    },
    {
      one_brkt_id: "obk_4619648459eb4f37ac4c2f46b8ebfc13",
      seed: 3,
      player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
    },
    {
      one_brkt_id: "obk_4619648459eb4f37ac4c2f46b8ebfc13",
      seed: 4,
      player_id: "ply_1769199259424c6da78ebd6909da44d6",
    },
    {
      one_brkt_id: "obk_4619648459eb4f37ac4c2f46b8ebfc13",
      seed: 5,
      player_id: "ply_143e2f631ca54357a90f9e3a837465be",
    },
    {
      one_brkt_id: "obk_4619648459eb4f37ac4c2f46b8ebfc13",
      seed: 6,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_4619648459eb4f37ac4c2f46b8ebfc13",
      seed: 7,
      player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
    },
    {
      one_brkt_id: "obk_6975ee4786d84066a500c8aec4c865b1",
      seed: 0,
      player_id: "ply_143e2f631ca54357a90f9e3a837465be",
    },
    {
      one_brkt_id: "obk_6975ee4786d84066a500c8aec4c865b1",
      seed: 1,
      player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
    },
    {
      one_brkt_id: "obk_6975ee4786d84066a500c8aec4c865b1",
      seed: 2,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_6975ee4786d84066a500c8aec4c865b1",
      seed: 3,
      player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
    },
    {
      one_brkt_id: "obk_6975ee4786d84066a500c8aec4c865b1",
      seed: 4,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_6975ee4786d84066a500c8aec4c865b1",
      seed: 5,
      player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_6975ee4786d84066a500c8aec4c865b1",
      seed: 6,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_6975ee4786d84066a500c8aec4c865b1",
      seed: 7,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_1edf9345121f4f6083e5c87d2e0e4100",
      seed: 0,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_1edf9345121f4f6083e5c87d2e0e4100",
      seed: 1,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_1edf9345121f4f6083e5c87d2e0e4100",
      seed: 2,
      player_id: "ply_143e2f631ca54357a90f9e3a837465be",
    },
    {
      one_brkt_id: "obk_1edf9345121f4f6083e5c87d2e0e4100",
      seed: 3,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_1edf9345121f4f6083e5c87d2e0e4100",
      seed: 4,
      player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
    },
    {
      one_brkt_id: "obk_1edf9345121f4f6083e5c87d2e0e4100",
      seed: 5,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_1edf9345121f4f6083e5c87d2e0e4100",
      seed: 6,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_1edf9345121f4f6083e5c87d2e0e4100",
      seed: 7,
      player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
    },
    {
      one_brkt_id: "obk_cad9ecd51f4e45f3be722ac1365501ac",
      seed: 0,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_cad9ecd51f4e45f3be722ac1365501ac",
      seed: 1,
      player_id: "ply_b7c5399a9313464c8332f095146825e7",
    },
    {
      one_brkt_id: "obk_cad9ecd51f4e45f3be722ac1365501ac",
      seed: 2,
      player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
    },
    {
      one_brkt_id: "obk_cad9ecd51f4e45f3be722ac1365501ac",
      seed: 3,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_cad9ecd51f4e45f3be722ac1365501ac",
      seed: 4,
      player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
    },
    {
      one_brkt_id: "obk_cad9ecd51f4e45f3be722ac1365501ac",
      seed: 5,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_cad9ecd51f4e45f3be722ac1365501ac",
      seed: 6,
      player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
    },
    {
      one_brkt_id: "obk_cad9ecd51f4e45f3be722ac1365501ac",
      seed: 7,
      player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
    },
    {
      one_brkt_id: "obk_cadd0e9bc17f45aaa0bf9f129a43f563",
      seed: 0,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_cadd0e9bc17f45aaa0bf9f129a43f563",
      seed: 1,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_cadd0e9bc17f45aaa0bf9f129a43f563",
      seed: 2,
      player_id: "ply_95a0bbfcee284c91952482fb73b26643",
    },
    {
      one_brkt_id: "obk_cadd0e9bc17f45aaa0bf9f129a43f563",
      seed: 3,
      player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
    },
    {
      one_brkt_id: "obk_cadd0e9bc17f45aaa0bf9f129a43f563",
      seed: 4,
      player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
    },
    {
      one_brkt_id: "obk_cadd0e9bc17f45aaa0bf9f129a43f563",
      seed: 5,
      player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
    },
    {
      one_brkt_id: "obk_cadd0e9bc17f45aaa0bf9f129a43f563",
      seed: 6,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_cadd0e9bc17f45aaa0bf9f129a43f563",
      seed: 7,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c4fb8620b6774344b4f18bdf8f450f5d",
      seed: 0,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c4fb8620b6774344b4f18bdf8f450f5d",
      seed: 1,
      player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
    },
    {
      one_brkt_id: "obk_c4fb8620b6774344b4f18bdf8f450f5d",
      seed: 2,
      player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
    },
    {
      one_brkt_id: "obk_c4fb8620b6774344b4f18bdf8f450f5d",
      seed: 3,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c4fb8620b6774344b4f18bdf8f450f5d",
      seed: 4,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c4fb8620b6774344b4f18bdf8f450f5d",
      seed: 5,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c4fb8620b6774344b4f18bdf8f450f5d",
      seed: 6,
      player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
    },
    {
      one_brkt_id: "obk_c4fb8620b6774344b4f18bdf8f450f5d",
      seed: 7,
      player_id: "ply_f341276ce60540b9abaa3e376fca4610",
    },
    {
      one_brkt_id: "obk_7b22b1607ac0432c82d69f8778ae4503",
      seed: 0,
      player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
    },
    {
      one_brkt_id: "obk_7b22b1607ac0432c82d69f8778ae4503",
      seed: 1,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_7b22b1607ac0432c82d69f8778ae4503",
      seed: 2,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_7b22b1607ac0432c82d69f8778ae4503",
      seed: 3,
      player_id: "bye_d0b0d7e570744d208ee0837ca601939b",
    },
    {
      one_brkt_id: "obk_7b22b1607ac0432c82d69f8778ae4503",
      seed: 4,
      player_id: "ply_f341276ce60540b9abaa3e376fca4610",
    },
    {
      one_brkt_id: "obk_7b22b1607ac0432c82d69f8778ae4503",
      seed: 5,
      player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
    },
    {
      one_brkt_id: "obk_7b22b1607ac0432c82d69f8778ae4503",
      seed: 6,
      player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
    },
    {
      one_brkt_id: "obk_7b22b1607ac0432c82d69f8778ae4503",
      seed: 7,
      player_id: "ply_143e2f631ca54357a90f9e3a837465be",
    },
    {
      one_brkt_id: "obk_975f37e435d94946bd27a590f027dbeb",
      seed: 0,
      player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_975f37e435d94946bd27a590f027dbeb",
      seed: 1,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_975f37e435d94946bd27a590f027dbeb",
      seed: 2,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_975f37e435d94946bd27a590f027dbeb",
      seed: 3,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_975f37e435d94946bd27a590f027dbeb",
      seed: 4,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_975f37e435d94946bd27a590f027dbeb",
      seed: 5,
      player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
    },
    {
      one_brkt_id: "obk_975f37e435d94946bd27a590f027dbeb",
      seed: 6,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_975f37e435d94946bd27a590f027dbeb",
      seed: 7,
      player_id: "ply_1769199259424c6da78ebd6909da44d6",
    },
    {
      one_brkt_id: "obk_579b5c3d7cb34a9c8081518e28efcd7e",
      seed: 0,
      player_id: "ply_84a7f01c3d9840738737be028fd63138",
    },
    {
      one_brkt_id: "obk_579b5c3d7cb34a9c8081518e28efcd7e",
      seed: 1,
      player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
    },
    {
      one_brkt_id: "obk_579b5c3d7cb34a9c8081518e28efcd7e",
      seed: 2,
      player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
    },
    {
      one_brkt_id: "obk_579b5c3d7cb34a9c8081518e28efcd7e",
      seed: 3,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_579b5c3d7cb34a9c8081518e28efcd7e",
      seed: 4,
      player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_579b5c3d7cb34a9c8081518e28efcd7e",
      seed: 5,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_579b5c3d7cb34a9c8081518e28efcd7e",
      seed: 6,
      player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
    },
    {
      one_brkt_id: "obk_579b5c3d7cb34a9c8081518e28efcd7e",
      seed: 7,
      player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
    },
    {
      one_brkt_id: "obk_231c3ff839fc4445a8a62835e32a084f",
      seed: 0,
      player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
    },
    {
      one_brkt_id: "obk_231c3ff839fc4445a8a62835e32a084f",
      seed: 1,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_231c3ff839fc4445a8a62835e32a084f",
      seed: 2,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_231c3ff839fc4445a8a62835e32a084f",
      seed: 3,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_231c3ff839fc4445a8a62835e32a084f",
      seed: 4,
      player_id: "bye_d0b0d7e570744d208ee0837ca601939b",
    },
    {
      one_brkt_id: "obk_231c3ff839fc4445a8a62835e32a084f",
      seed: 5,
      player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
    },
    {
      one_brkt_id: "obk_231c3ff839fc4445a8a62835e32a084f",
      seed: 6,
      player_id: "ply_95a0bbfcee284c91952482fb73b26643",
    },
    {
      one_brkt_id: "obk_231c3ff839fc4445a8a62835e32a084f",
      seed: 7,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_36d9353682084fa2b7acdde782e6c1ff",
      seed: 0,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_36d9353682084fa2b7acdde782e6c1ff",
      seed: 1,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_36d9353682084fa2b7acdde782e6c1ff",
      seed: 2,
      player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_36d9353682084fa2b7acdde782e6c1ff",
      seed: 3,
      player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
    },
    {
      one_brkt_id: "obk_36d9353682084fa2b7acdde782e6c1ff",
      seed: 4,
      player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
    },
    {
      one_brkt_id: "obk_36d9353682084fa2b7acdde782e6c1ff",
      seed: 5,
      player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
    },
    {
      one_brkt_id: "obk_36d9353682084fa2b7acdde782e6c1ff",
      seed: 6,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_36d9353682084fa2b7acdde782e6c1ff",
      seed: 7,
      player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
    },
    {
      one_brkt_id: "obk_b93a5bece9f1436988766055cbf340a0",
      seed: 0,
      player_id: "ply_84a7f01c3d9840738737be028fd63138",
    },
    {
      one_brkt_id: "obk_b93a5bece9f1436988766055cbf340a0",
      seed: 1,
      player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
    },
    {
      one_brkt_id: "obk_b93a5bece9f1436988766055cbf340a0",
      seed: 2,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b93a5bece9f1436988766055cbf340a0",
      seed: 3,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b93a5bece9f1436988766055cbf340a0",
      seed: 4,
      player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
    },
    {
      one_brkt_id: "obk_b93a5bece9f1436988766055cbf340a0",
      seed: 5,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b93a5bece9f1436988766055cbf340a0",
      seed: 6,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_b93a5bece9f1436988766055cbf340a0",
      seed: 7,
      player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
    },
    {
      one_brkt_id: "obk_a1dd1e0121b24222811da6a0ce9eba54",
      seed: 0,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a1dd1e0121b24222811da6a0ce9eba54",
      seed: 1,
      player_id: "ply_1769199259424c6da78ebd6909da44d6",
    },
    {
      one_brkt_id: "obk_a1dd1e0121b24222811da6a0ce9eba54",
      seed: 2,
      player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
    },
    {
      one_brkt_id: "obk_a1dd1e0121b24222811da6a0ce9eba54",
      seed: 3,
      player_id: "ply_95a0bbfcee284c91952482fb73b26643",
    },
    {
      one_brkt_id: "obk_a1dd1e0121b24222811da6a0ce9eba54",
      seed: 4,
      player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
    },
    {
      one_brkt_id: "obk_a1dd1e0121b24222811da6a0ce9eba54",
      seed: 5,
      player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
    },
    {
      one_brkt_id: "obk_a1dd1e0121b24222811da6a0ce9eba54",
      seed: 6,
      player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
    },
    {
      one_brkt_id: "obk_a1dd1e0121b24222811da6a0ce9eba54",
      seed: 7,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a0fac169234d40109651293f10cb7c6e",
      seed: 0,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a0fac169234d40109651293f10cb7c6e",
      seed: 1,
      player_id: "ply_95a0bbfcee284c91952482fb73b26643",
    },
    {
      one_brkt_id: "obk_a0fac169234d40109651293f10cb7c6e",
      seed: 2,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a0fac169234d40109651293f10cb7c6e",
      seed: 3,
      player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
    },
    {
      one_brkt_id: "obk_a0fac169234d40109651293f10cb7c6e",
      seed: 4,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a0fac169234d40109651293f10cb7c6e",
      seed: 5,
      player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
    },
    {
      one_brkt_id: "obk_a0fac169234d40109651293f10cb7c6e",
      seed: 6,
      player_id: "ply_b7c5399a9313464c8332f095146825e7",
    },
    {
      one_brkt_id: "obk_a0fac169234d40109651293f10cb7c6e",
      seed: 7,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_14b293ad47524002a50639844d708896",
      seed: 0,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_14b293ad47524002a50639844d708896",
      seed: 1,
      player_id: "ply_143e2f631ca54357a90f9e3a837465be",
    },
    {
      one_brkt_id: "obk_14b293ad47524002a50639844d708896",
      seed: 2,
      player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
    },
    {
      one_brkt_id: "obk_14b293ad47524002a50639844d708896",
      seed: 3,
      player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
    },
    {
      one_brkt_id: "obk_14b293ad47524002a50639844d708896",
      seed: 4,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_14b293ad47524002a50639844d708896",
      seed: 5,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_14b293ad47524002a50639844d708896",
      seed: 6,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_14b293ad47524002a50639844d708896",
      seed: 7,
      player_id: "ply_f341276ce60540b9abaa3e376fca4610",
    },
    {
      one_brkt_id: "obk_a3a1b5c706294df0816aebd2ae168f18",
      seed: 0,
      player_id: "ply_95a0bbfcee284c91952482fb73b26643",
    },
    {
      one_brkt_id: "obk_a3a1b5c706294df0816aebd2ae168f18",
      seed: 1,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a3a1b5c706294df0816aebd2ae168f18",
      seed: 2,
      player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
    },
    {
      one_brkt_id: "obk_a3a1b5c706294df0816aebd2ae168f18",
      seed: 3,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a3a1b5c706294df0816aebd2ae168f18",
      seed: 4,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a3a1b5c706294df0816aebd2ae168f18",
      seed: 5,
      player_id: "ply_143e2f631ca54357a90f9e3a837465be",
    },
    {
      one_brkt_id: "obk_a3a1b5c706294df0816aebd2ae168f18",
      seed: 6,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_a3a1b5c706294df0816aebd2ae168f18",
      seed: 7,
      player_id: "ply_f341276ce60540b9abaa3e376fca4610",
    },
    {
      one_brkt_id: "obk_99279a656025409691c84f675692bafd",
      seed: 0,
      player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
    },
    {
      one_brkt_id: "obk_99279a656025409691c84f675692bafd",
      seed: 1,
      player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
    },
    {
      one_brkt_id: "obk_99279a656025409691c84f675692bafd",
      seed: 2,
      player_id: "ply_1769199259424c6da78ebd6909da44d6",
    },
    {
      one_brkt_id: "obk_99279a656025409691c84f675692bafd",
      seed: 3,
      player_id: "ply_84a7f01c3d9840738737be028fd63138",
    },
    {
      one_brkt_id: "obk_99279a656025409691c84f675692bafd",
      seed: 4,
      player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
    },
    {
      one_brkt_id: "obk_99279a656025409691c84f675692bafd",
      seed: 5,
      player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
    },
    {
      one_brkt_id: "obk_99279a656025409691c84f675692bafd",
      seed: 6,
      player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
    },
    {
      one_brkt_id: "obk_99279a656025409691c84f675692bafd",
      seed: 7,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_de8d3e1dbc584f03a3e29b202aa59f9a",
      seed: 0,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_de8d3e1dbc584f03a3e29b202aa59f9a",
      seed: 1,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_de8d3e1dbc584f03a3e29b202aa59f9a",
      seed: 2,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_de8d3e1dbc584f03a3e29b202aa59f9a",
      seed: 3,
      player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
    },
    {
      one_brkt_id: "obk_de8d3e1dbc584f03a3e29b202aa59f9a",
      seed: 4,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_de8d3e1dbc584f03a3e29b202aa59f9a",
      seed: 5,
      player_id: "ply_84a7f01c3d9840738737be028fd63138",
    },
    {
      one_brkt_id: "obk_de8d3e1dbc584f03a3e29b202aa59f9a",
      seed: 6,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_de8d3e1dbc584f03a3e29b202aa59f9a",
      seed: 7,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_5d9715904062441397491a29ed7b30b1",
      seed: 0,
      player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
    },
    {
      one_brkt_id: "obk_5d9715904062441397491a29ed7b30b1",
      seed: 1,
      player_id: "ply_1769199259424c6da78ebd6909da44d6",
    },
    {
      one_brkt_id: "obk_5d9715904062441397491a29ed7b30b1",
      seed: 2,
      player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
    },
    {
      one_brkt_id: "obk_5d9715904062441397491a29ed7b30b1",
      seed: 3,
      player_id: "ply_143e2f631ca54357a90f9e3a837465be",
    },
    {
      one_brkt_id: "obk_5d9715904062441397491a29ed7b30b1",
      seed: 4,
      player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
    },
    {
      one_brkt_id: "obk_5d9715904062441397491a29ed7b30b1",
      seed: 5,
      player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
    },
    {
      one_brkt_id: "obk_5d9715904062441397491a29ed7b30b1",
      seed: 6,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_5d9715904062441397491a29ed7b30b1",
      seed: 7,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_3b03c524194a49039203d2536d4d6666",
      seed: 0,
      player_id: "ply_b7c5399a9313464c8332f095146825e7",
    },
    {
      one_brkt_id: "obk_3b03c524194a49039203d2536d4d6666",
      seed: 1,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_3b03c524194a49039203d2536d4d6666",
      seed: 2,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_3b03c524194a49039203d2536d4d6666",
      seed: 3,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_3b03c524194a49039203d2536d4d6666",
      seed: 4,
      player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
    },
    {
      one_brkt_id: "obk_3b03c524194a49039203d2536d4d6666",
      seed: 5,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_3b03c524194a49039203d2536d4d6666",
      seed: 6,
      player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
    },
    {
      one_brkt_id: "obk_3b03c524194a49039203d2536d4d6666",
      seed: 7,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    // hdcp: games 4-6
    {
      one_brkt_id: "obk_d8d3d08f3b9d456e85a5c6102f0371e0",
      seed: 0,
      player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
    },
    {
      one_brkt_id: "obk_d8d3d08f3b9d456e85a5c6102f0371e0",
      seed: 1,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d8d3d08f3b9d456e85a5c6102f0371e0",
      seed: 2,
      player_id: "ply_143e2f631ca54357a90f9e3a837465be",
    },
    {
      one_brkt_id: "obk_d8d3d08f3b9d456e85a5c6102f0371e0",
      seed: 3,
      player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
    },
    {
      one_brkt_id: "obk_d8d3d08f3b9d456e85a5c6102f0371e0",
      seed: 4,
      player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
    },
    {
      one_brkt_id: "obk_d8d3d08f3b9d456e85a5c6102f0371e0",
      seed: 5,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_d8d3d08f3b9d456e85a5c6102f0371e0",
      seed: 6,
      player_id: "ply_1769199259424c6da78ebd6909da44d6",
    },
    {
      one_brkt_id: "obk_d8d3d08f3b9d456e85a5c6102f0371e0",
      seed: 7,
      player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
    },
    {
      one_brkt_id: "obk_4b08f30a04ab4b84a9ca8ebd193757a9",
      seed: 0,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_4b08f30a04ab4b84a9ca8ebd193757a9",
      seed: 1,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_4b08f30a04ab4b84a9ca8ebd193757a9",
      seed: 2,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_4b08f30a04ab4b84a9ca8ebd193757a9",
      seed: 3,
      player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
    },
    {
      one_brkt_id: "obk_4b08f30a04ab4b84a9ca8ebd193757a9",
      seed: 4,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_4b08f30a04ab4b84a9ca8ebd193757a9",
      seed: 5,
      player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
    },
    {
      one_brkt_id: "obk_4b08f30a04ab4b84a9ca8ebd193757a9",
      seed: 6,
      player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
    },
    {
      one_brkt_id: "obk_4b08f30a04ab4b84a9ca8ebd193757a9",
      seed: 7,
      player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
    },
    {
      one_brkt_id: "obk_462f590fd0f44702a32e1d32420cf707",
      seed: 0,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_462f590fd0f44702a32e1d32420cf707",
      seed: 1,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_462f590fd0f44702a32e1d32420cf707",
      seed: 2,
      player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
    },
    {
      one_brkt_id: "obk_462f590fd0f44702a32e1d32420cf707",
      seed: 3,
      player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
    },
    {
      one_brkt_id: "obk_462f590fd0f44702a32e1d32420cf707",
      seed: 4,
      player_id: "ply_84a7f01c3d9840738737be028fd63138",
    },
    {
      one_brkt_id: "obk_462f590fd0f44702a32e1d32420cf707",
      seed: 5,
      player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
    },
    {
      one_brkt_id: "obk_462f590fd0f44702a32e1d32420cf707",
      seed: 6,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_462f590fd0f44702a32e1d32420cf707",
      seed: 7,
      player_id: "ply_95a0bbfcee284c91952482fb73b26643",
    },
    {
      one_brkt_id: "obk_cfefc5e257014146969374abc22c6fff",
      seed: 0,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_cfefc5e257014146969374abc22c6fff",
      seed: 1,
      player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
    },
    {
      one_brkt_id: "obk_cfefc5e257014146969374abc22c6fff",
      seed: 2,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_cfefc5e257014146969374abc22c6fff",
      seed: 3,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_cfefc5e257014146969374abc22c6fff",
      seed: 4,
      player_id: "ply_95a0bbfcee284c91952482fb73b26643",
    },
    {
      one_brkt_id: "obk_cfefc5e257014146969374abc22c6fff",
      seed: 5,
      player_id: "ply_1769199259424c6da78ebd6909da44d6",
    },
    {
      one_brkt_id: "obk_cfefc5e257014146969374abc22c6fff",
      seed: 6,
      player_id: "ply_143e2f631ca54357a90f9e3a837465be",
    },
    {
      one_brkt_id: "obk_cfefc5e257014146969374abc22c6fff",
      seed: 7,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8117820e86d742d780b91e9d4479d686",
      seed: 0,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8117820e86d742d780b91e9d4479d686",
      seed: 1,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8117820e86d742d780b91e9d4479d686",
      seed: 2,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8117820e86d742d780b91e9d4479d686",
      seed: 3,
      player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
    },
    {
      one_brkt_id: "obk_8117820e86d742d780b91e9d4479d686",
      seed: 4,
      player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
    },
    {
      one_brkt_id: "obk_8117820e86d742d780b91e9d4479d686",
      seed: 5,
      player_id: "ply_95a0bbfcee284c91952482fb73b26643",
    },
    {
      one_brkt_id: "obk_8117820e86d742d780b91e9d4479d686",
      seed: 6,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8117820e86d742d780b91e9d4479d686",
      seed: 7,
      player_id: "ply_1769199259424c6da78ebd6909da44d6",
    },
    {
      one_brkt_id: "obk_cfcb909cb7f24710880d440ebec56c71",
      seed: 0,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_cfcb909cb7f24710880d440ebec56c71",
      seed: 1,
      player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
    },
    {
      one_brkt_id: "obk_cfcb909cb7f24710880d440ebec56c71",
      seed: 2,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_cfcb909cb7f24710880d440ebec56c71",
      seed: 3,
      player_id: "ply_b7c5399a9313464c8332f095146825e7",
    },
    {
      one_brkt_id: "obk_cfcb909cb7f24710880d440ebec56c71",
      seed: 4,
      player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
    },
    {
      one_brkt_id: "obk_cfcb909cb7f24710880d440ebec56c71",
      seed: 5,
      player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
    },
    {
      one_brkt_id: "obk_cfcb909cb7f24710880d440ebec56c71",
      seed: 6,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_cfcb909cb7f24710880d440ebec56c71",
      seed: 7,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_71a9fe4318764d25937583d75a753762",
      seed: 0,
      player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
    },
    {
      one_brkt_id: "obk_71a9fe4318764d25937583d75a753762",
      seed: 1,
      player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
    },
    {
      one_brkt_id: "obk_71a9fe4318764d25937583d75a753762",
      seed: 2,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_71a9fe4318764d25937583d75a753762",
      seed: 3,
      player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_71a9fe4318764d25937583d75a753762",
      seed: 4,
      player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
    },
    {
      one_brkt_id: "obk_71a9fe4318764d25937583d75a753762",
      seed: 5,
      player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
    },
    {
      one_brkt_id: "obk_71a9fe4318764d25937583d75a753762",
      seed: 6,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_71a9fe4318764d25937583d75a753762",
      seed: 7,
      player_id: "ply_b7c5399a9313464c8332f095146825e7",
    },
    {
      one_brkt_id: "obk_8020bed8d511420f9a04f0766e723a6d",
      seed: 0,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8020bed8d511420f9a04f0766e723a6d",
      seed: 1,
      player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
    },
    {
      one_brkt_id: "obk_8020bed8d511420f9a04f0766e723a6d",
      seed: 2,
      player_id: "ply_b7c5399a9313464c8332f095146825e7",
    },
    {
      one_brkt_id: "obk_8020bed8d511420f9a04f0766e723a6d",
      seed: 3,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8020bed8d511420f9a04f0766e723a6d",
      seed: 4,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8020bed8d511420f9a04f0766e723a6d",
      seed: 5,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8020bed8d511420f9a04f0766e723a6d",
      seed: 6,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_8020bed8d511420f9a04f0766e723a6d",
      seed: 7,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_920cdb9135ff40bdbaad6607553f45d6",
      seed: 0,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_920cdb9135ff40bdbaad6607553f45d6",
      seed: 1,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_920cdb9135ff40bdbaad6607553f45d6",
      seed: 2,
      player_id: "ply_95a0bbfcee284c91952482fb73b26643",
    },
    {
      one_brkt_id: "obk_920cdb9135ff40bdbaad6607553f45d6",
      seed: 3,
      player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
    },
    {
      one_brkt_id: "obk_920cdb9135ff40bdbaad6607553f45d6",
      seed: 4,
      player_id: "bye_d0b0d7e570744d208ee0837ca601939b",
    },
    {
      one_brkt_id: "obk_920cdb9135ff40bdbaad6607553f45d6",
      seed: 5,
      player_id: "ply_f341276ce60540b9abaa3e376fca4610",
    },
    {
      one_brkt_id: "obk_920cdb9135ff40bdbaad6607553f45d6",
      seed: 6,
      player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
    },
    {
      one_brkt_id: "obk_920cdb9135ff40bdbaad6607553f45d6",
      seed: 7,
      player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_32d083c426d24ecd85a82224143f48d9",
      seed: 0,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_32d083c426d24ecd85a82224143f48d9",
      seed: 1,
      player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
    },
    {
      one_brkt_id: "obk_32d083c426d24ecd85a82224143f48d9",
      seed: 2,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_32d083c426d24ecd85a82224143f48d9",
      seed: 3,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_32d083c426d24ecd85a82224143f48d9",
      seed: 4,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_32d083c426d24ecd85a82224143f48d9",
      seed: 5,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_32d083c426d24ecd85a82224143f48d9",
      seed: 6,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_32d083c426d24ecd85a82224143f48d9",
      seed: 7,
      player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
    },
    {
      one_brkt_id: "obk_2d204976130149ecb323fe9fbec6ba98",
      seed: 0,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2d204976130149ecb323fe9fbec6ba98",
      seed: 1,
      player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
    },
    {
      one_brkt_id: "obk_2d204976130149ecb323fe9fbec6ba98",
      seed: 2,
      player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
    },
    {
      one_brkt_id: "obk_2d204976130149ecb323fe9fbec6ba98",
      seed: 3,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2d204976130149ecb323fe9fbec6ba98",
      seed: 4,
      player_id: "ply_f341276ce60540b9abaa3e376fca4610",
    },
    {
      one_brkt_id: "obk_2d204976130149ecb323fe9fbec6ba98",
      seed: 5,
      player_id: "ply_143e2f631ca54357a90f9e3a837465be",
    },
    {
      one_brkt_id: "obk_2d204976130149ecb323fe9fbec6ba98",
      seed: 6,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2d204976130149ecb323fe9fbec6ba98",
      seed: 7,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_173f4b46624546ababece20129c09ae1",
      seed: 0,
      player_id: "ply_143e2f631ca54357a90f9e3a837465be",
    },
    {
      one_brkt_id: "obk_173f4b46624546ababece20129c09ae1",
      seed: 1,
      player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
    },
    {
      one_brkt_id: "obk_173f4b46624546ababece20129c09ae1",
      seed: 2,
      player_id: "ply_1769199259424c6da78ebd6909da44d6",
    },
    {
      one_brkt_id: "obk_173f4b46624546ababece20129c09ae1",
      seed: 3,
      player_id: "bye_d0b0d7e570744d208ee0837ca601939b",
    },
    {
      one_brkt_id: "obk_173f4b46624546ababece20129c09ae1",
      seed: 4,
      player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
    },
    {
      one_brkt_id: "obk_173f4b46624546ababece20129c09ae1",
      seed: 5,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_173f4b46624546ababece20129c09ae1",
      seed: 6,
      player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
    },
    {
      one_brkt_id: "obk_173f4b46624546ababece20129c09ae1",
      seed: 7,
      player_id: "ply_84a7f01c3d9840738737be028fd63138",
    },
    {
      one_brkt_id: "obk_03fb1b65f5534dd0975c6236099bda19",
      seed: 0,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_03fb1b65f5534dd0975c6236099bda19",
      seed: 1,
      player_id: "ply_f341276ce60540b9abaa3e376fca4610",
    },
    {
      one_brkt_id: "obk_03fb1b65f5534dd0975c6236099bda19",
      seed: 2,
      player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_03fb1b65f5534dd0975c6236099bda19",
      seed: 3,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_03fb1b65f5534dd0975c6236099bda19",
      seed: 4,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_03fb1b65f5534dd0975c6236099bda19",
      seed: 5,
      player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
    },
    {
      one_brkt_id: "obk_03fb1b65f5534dd0975c6236099bda19",
      seed: 6,
      player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
    },
    {
      one_brkt_id: "obk_03fb1b65f5534dd0975c6236099bda19",
      seed: 7,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_088bccce90a245649ba8962b0424d2a7",
      seed: 0,
      player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
    },
    {
      one_brkt_id: "obk_088bccce90a245649ba8962b0424d2a7",
      seed: 1,
      player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
    },
    {
      one_brkt_id: "obk_088bccce90a245649ba8962b0424d2a7",
      seed: 2,
      player_id: "ply_143e2f631ca54357a90f9e3a837465be",
    },
    {
      one_brkt_id: "obk_088bccce90a245649ba8962b0424d2a7",
      seed: 3,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_088bccce90a245649ba8962b0424d2a7",
      seed: 4,
      player_id: "ply_1769199259424c6da78ebd6909da44d6",
    },
    {
      one_brkt_id: "obk_088bccce90a245649ba8962b0424d2a7",
      seed: 5,
      player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
    },
    {
      one_brkt_id: "obk_088bccce90a245649ba8962b0424d2a7",
      seed: 6,
      player_id: "ply_a06758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_088bccce90a245649ba8962b0424d2a7",
      seed: 7,
      player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
    },
    {
      one_brkt_id: "obk_5a79b2191d4d4ce597735ba2be3c1801",
      seed: 0,
      player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
    },
    {
      one_brkt_id: "obk_5a79b2191d4d4ce597735ba2be3c1801",
      seed: 1,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_5a79b2191d4d4ce597735ba2be3c1801",
      seed: 2,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_5a79b2191d4d4ce597735ba2be3c1801",
      seed: 3,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_5a79b2191d4d4ce597735ba2be3c1801",
      seed: 4,
      player_id: "ply_f341276ce60540b9abaa3e376fca4610",
    },
    {
      one_brkt_id: "obk_5a79b2191d4d4ce597735ba2be3c1801",
      seed: 5,
      player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
    },
    {
      one_brkt_id: "obk_5a79b2191d4d4ce597735ba2be3c1801",
      seed: 6,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_5a79b2191d4d4ce597735ba2be3c1801",
      seed: 7,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2659aafa0ed64fc19e07b72e16b11def",
      seed: 0,
      player_id: "ply_a05758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2659aafa0ed64fc19e07b72e16b11def",
      seed: 1,
      player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
    },
    {
      one_brkt_id: "obk_2659aafa0ed64fc19e07b72e16b11def",
      seed: 2,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2659aafa0ed64fc19e07b72e16b11def",
      seed: 3,
      player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
    },
    {
      one_brkt_id: "obk_2659aafa0ed64fc19e07b72e16b11def",
      seed: 4,
      player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
    },
    {
      one_brkt_id: "obk_2659aafa0ed64fc19e07b72e16b11def",
      seed: 5,
      player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
    },
    {
      one_brkt_id: "obk_2659aafa0ed64fc19e07b72e16b11def",
      seed: 6,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_2659aafa0ed64fc19e07b72e16b11def",
      seed: 7,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_9cabd1172e554fc1bfd392e2714ece6c",
      seed: 0,
      player_id: "ply_a11758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_9cabd1172e554fc1bfd392e2714ece6c",
      seed: 1,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_9cabd1172e554fc1bfd392e2714ece6c",
      seed: 2,
      player_id: "ply_a09758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_9cabd1172e554fc1bfd392e2714ece6c",
      seed: 3,
      player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
    },
    {
      one_brkt_id: "obk_9cabd1172e554fc1bfd392e2714ece6c",
      seed: 4,
      player_id: "ply_143e2f631ca54357a90f9e3a837465be",
    },
    {
      one_brkt_id: "obk_9cabd1172e554fc1bfd392e2714ece6c",
      seed: 5,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_9cabd1172e554fc1bfd392e2714ece6c",
      seed: 6,
      player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
    },
    {
      one_brkt_id: "obk_9cabd1172e554fc1bfd392e2714ece6c",
      seed: 7,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_82f625bc02b94bedb4db15cfeca8a288",
      seed: 0,
      player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
    },
    {
      one_brkt_id: "obk_82f625bc02b94bedb4db15cfeca8a288",
      seed: 1,
      player_id: "ply_a03758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_82f625bc02b94bedb4db15cfeca8a288",
      seed: 2,
      player_id: "ply_b7c5399a9313464c8332f095146825e7",
    },
    {
      one_brkt_id: "obk_82f625bc02b94bedb4db15cfeca8a288",
      seed: 3,
      player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
    },
    {
      one_brkt_id: "obk_82f625bc02b94bedb4db15cfeca8a288",
      seed: 4,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_82f625bc02b94bedb4db15cfeca8a288",
      seed: 5,
      player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
    },
    {
      one_brkt_id: "obk_82f625bc02b94bedb4db15cfeca8a288",
      seed: 6,
      player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
    },
    {
      one_brkt_id: "obk_82f625bc02b94bedb4db15cfeca8a288",
      seed: 7,
      player_id: "ply_84a7f01c3d9840738737be028fd63138",
    },
    {
      one_brkt_id: "obk_386ce5f0742e43d9ad7558b2e390d332",
      seed: 0,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_386ce5f0742e43d9ad7558b2e390d332",
      seed: 1,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_386ce5f0742e43d9ad7558b2e390d332",
      seed: 2,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_386ce5f0742e43d9ad7558b2e390d332",
      seed: 3,
      player_id: "ply_85e3703169ca48e3aff25b2a692631ad",
    },
    {
      one_brkt_id: "obk_386ce5f0742e43d9ad7558b2e390d332",
      seed: 4,
      player_id: "ply_a18758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_386ce5f0742e43d9ad7558b2e390d332",
      seed: 5,
      player_id: "ply_95a0bbfcee284c91952482fb73b26643",
    },
    {
      one_brkt_id: "obk_386ce5f0742e43d9ad7558b2e390d332",
      seed: 6,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_386ce5f0742e43d9ad7558b2e390d332",
      seed: 7,
      player_id: "ply_15f4e265bddf43efb8f8dd70677a7435",
    },
    {
      one_brkt_id: "obk_69a16205a9a34dc7973283f5fae2faec",
      seed: 0,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_69a16205a9a34dc7973283f5fae2faec",
      seed: 1,
      player_id: "ply_538a7220343549209f1bff5e6cc8ad2e",
    },
    {
      one_brkt_id: "obk_69a16205a9a34dc7973283f5fae2faec",
      seed: 2,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_69a16205a9a34dc7973283f5fae2faec",
      seed: 3,
      player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
    },
    {
      one_brkt_id: "obk_69a16205a9a34dc7973283f5fae2faec",
      seed: 4,
      player_id: "ply_e0d628fc42a04c4fa6b0d934d21ae86b",
    },
    {
      one_brkt_id: "obk_69a16205a9a34dc7973283f5fae2faec",
      seed: 5,
      player_id: "ply_95a0bbfcee284c91952482fb73b26643",
    },
    {
      one_brkt_id: "obk_69a16205a9a34dc7973283f5fae2faec",
      seed: 6,
      player_id: "ply_78ec64eecf9540b6b1aa096e00bf805e",
    },
    {
      one_brkt_id: "obk_69a16205a9a34dc7973283f5fae2faec",
      seed: 7,
      player_id: "ply_f341276ce60540b9abaa3e376fca4610",
    },
    {
      one_brkt_id: "obk_c48c960e29b749459cce5a07cae0450f",
      seed: 0,
      player_id: "ply_b0c36fc6ac014301b2462e5c076416ad",
    },
    {
      one_brkt_id: "obk_c48c960e29b749459cce5a07cae0450f",
      seed: 1,
      player_id: "ply_a01758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c48c960e29b749459cce5a07cae0450f",
      seed: 2,
      player_id: "ply_b39234051a1b4c939ed8e1a4e3255ba1",
    },
    {
      one_brkt_id: "obk_c48c960e29b749459cce5a07cae0450f",
      seed: 3,
      player_id: "ply_7f85715a019641cbbe2e0e8de87a1f54",
    },
    {
      one_brkt_id: "obk_c48c960e29b749459cce5a07cae0450f",
      seed: 4,
      player_id: "ply_a02758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c48c960e29b749459cce5a07cae0450f",
      seed: 5,
      player_id: "ply_f341276ce60540b9abaa3e376fca4610",
    },
    {
      one_brkt_id: "obk_c48c960e29b749459cce5a07cae0450f",
      seed: 6,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_c48c960e29b749459cce5a07cae0450f",
      seed: 7,
      player_id: "ply_143e2f631ca54357a90f9e3a837465be",
    },
    {
      one_brkt_id: "obk_7d0dd536a6ca4827a6c88dbebd961fd1",
      seed: 0,
      player_id: "ply_ddacbfd494fb4222b6bd3631a7ed69b9",
    },
    {
      one_brkt_id: "obk_7d0dd536a6ca4827a6c88dbebd961fd1",
      seed: 1,
      player_id: "ply_a13758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_7d0dd536a6ca4827a6c88dbebd961fd1",
      seed: 2,
      player_id: "ply_84a7f01c3d9840738737be028fd63138",
    },
    {
      one_brkt_id: "obk_7d0dd536a6ca4827a6c88dbebd961fd1",
      seed: 3,
      player_id: "ply_a07758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_7d0dd536a6ca4827a6c88dbebd961fd1",
      seed: 4,
      player_id: "ply_83f5f5b7c8e445308af77f7216b86752",
    },
    {
      one_brkt_id: "obk_7d0dd536a6ca4827a6c88dbebd961fd1",
      seed: 5,
      player_id: "ply_a04758cff1cc4bab9d9133e661bd49b0",
    },
    {
      one_brkt_id: "obk_7d0dd536a6ca4827a6c88dbebd961fd1",
      seed: 6,
      player_id: "ply_143e2f631ca54357a90f9e3a837465be",
    },
    {
      one_brkt_id: "obk_7d0dd536a6ca4827a6c88dbebd961fd1",
      seed: 7,
      player_id: "ply_a08758cff1cc4bab9d9133e661bd49b0",
    },    
  ];

  try {
    for (const brktSeedData of brktSeeds) {
      const {
        one_brkt_id,
        seed,
        player_id,
      } = brktSeedData;

      await prisma.brkt_Seed.upsert({
        where: {
          one_brkt_id_seed: {
            one_brkt_id,
            seed,
          },
        },
        update: {
          player_id,
        },
        create: {
          one_brkt_id,
          seed,
          player_id,
        },
      });
    }

    console.log("Upserted brkt_Seed: ", brktSeeds.length * 8); 
    return brktSeeds.length; // 34 * 8 = 272
  } catch (error) {
    console.log(error);
    return -1;
  }
}

async function main() {

  let count = await byePlayerUpsert_FullTmnt();
  if (count < 0) return;

  count = await oneBrktsUpset_FullTmnt();
  if (count < 0) return;

  count = await brktSeedUpset_FullTmnt();
  if (count < 0) return;
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
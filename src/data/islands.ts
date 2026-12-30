export interface IslandData {
  id: string;
  name: string;
  requiredRodPower: number;
  recommendedLevel: number;
  terrainWeather: string;
  npcs: string;
  primaryBoss: string;
  fishPool: string[];
  safeDock: string;
  unlock: string;
  music: string;
  marketFactor: number;
}

export const ISLANDS: IslandData[] = [
  {
    "id": "ISL-001",
    "name": "Beginning Isle",
    "requiredRodPower": 0,
    "recommendedLevel": 1,
    "terrainWeather": "Ôn hòa, bờ cát vòng cung, sông nông và cầu gỗ; ban ngày nắng dịu, ban đêm có sương bạc.",
    "npcs": "Sage EU (bến dịch chuyển), Old Netter (hướng dẫn), Mira (đổi cá lấy tiền).",
    "primaryBoss": "Azure Carp Warden",
    "fishPool": [
      "Azure Carp",
      "Pebble Minnow",
      "Riverglass Koi",
      "Bronze Brook Trout",
      "Reedfin Pike"
    ],
    "safeDock": "tọa độ (0,0) theo local map",
    "unlock": "mở mặc định",
    "music": "theme_island_01",
    "marketFactor": 0.965
  },
  {
    "id": "ISL-002",
    "name": "Bamboo Isle",
    "requiredRodPower": 17,
    "recommendedLevel": 8,
    "terrainWeather": "Rừng tre dày, suối xoắn, vách đá phủ rêu; gió tre tạo tiếng sáo và mưa phùn theo chu kỳ.",
    "npcs": "Jade Fisher (mồi tre), Lin Bo (nhiệm vụ rồng), Cartographer Ren (bản đồ).",
    "primaryBoss": "Jiaolong Dragonfish",
    "fishPool": [
      "Jiaolong Dragonfish",
      "Bamboo Lantern Eel",
      "Jade Scale Carp",
      "Mistfin Catfish",
      "Twinstripe Perch"
    ],
    "safeDock": "tọa độ (0,0) theo local map",
    "unlock": "đạt Power yêu cầu và hoàn thành nhiệm vụ mở đảo trước đó",
    "music": "theme_island_02",
    "marketFactor": 0.98
  },
  {
    "id": "ISL-003",
    "name": "Fallout Isle",
    "requiredRodPower": 28,
    "recommendedLevel": 18,
    "terrainWeather": "Đầm khoáng, hồ tro, bãi thép gãy; mưa bụi xám và vùng nước nhiễm độc có cảnh báo.",
    "npcs": "Warden K (lọc độc), Tinker Sol (chế tạo), Nara (nghiên cứu cá máy).",
    "primaryBoss": "Chainbound Shark",
    "fishPool": [
      "Chainbound Shark",
      "Fallout Puffer",
      "Rustjaw Gar",
      "Ashen Stingray",
      "Radscale Barracuda"
    ],
    "safeDock": "tọa độ (0,0) theo local map",
    "unlock": "đạt Power yêu cầu và hoàn thành nhiệm vụ mở đảo trước đó",
    "music": "theme_island_03",
    "marketFactor": 0.995
  },
  {
    "id": "ISL-004",
    "name": "Sovereign Isle",
    "requiredRodPower": 35,
    "recommendedLevel": 32,
    "terrainWeather": "Thành cảng hoàng triều, hồ đấu trường và thác ba tầng; thời tiết đổi từ nắng sang bão.",
    "npcs": "Admiral Wei (chuỗi thử thách), Elder Han (nâng cần), Sage EU (dịch chuyển).",
    "primaryBoss": "Trueform Jiaolongfish",
    "fishPool": [
      "Trueform Jiaolongfish",
      "Adult Jiaolong Dragonfish",
      "Elder Jiaolong Dragonfish",
      "Elder Chainbound Shark",
      "Sovereign Carp"
    ],
    "safeDock": "tọa độ (0,0) theo local map",
    "unlock": "đạt Power yêu cầu và hoàn thành nhiệm vụ mở đảo trước đó",
    "music": "theme_island_04",
    "marketFactor": 1.01
  },
  {
    "id": "ISL-005",
    "name": "Perch Isle",
    "requiredRodPower": 45,
    "recommendedLevel": 45,
    "terrainWeather": "Hồ núi có bậc đá, cầu gỗ và vùng nước sâu hình vòng; lá vàng rơi theo gió.",
    "npcs": "Perch Scholar (nghiên cứu bảy cấp Perch), Master Yu (đổi vảy), Linh (nhiệm vụ).",
    "primaryBoss": "Trueform Perch",
    "fishPool": [
      "Elder Perch I",
      "Elder Perch II",
      "Elder Perch III",
      "Elder Perch IV",
      "Elder Perch V",
      "Elder Perch VI",
      "Elder Perch VII",
      "Ascended Perch",
      "Silver Crown Perch"
    ],
    "safeDock": "tọa độ (0,0) theo local map",
    "unlock": "đạt Power yêu cầu và hoàn thành nhiệm vụ mở đảo trước đó",
    "music": "theme_island_05",
    "marketFactor": 1.025
  },
  {
    "id": "ISL-006",
    "name": "Frost Isle",
    "requiredRodPower": 55,
    "recommendedLevel": 60,
    "terrainWeather": "Biển băng, hang xanh, hồ đóng băng mỏng và suối nóng; tuyết dày làm giảm tốc chạy ngoài đường mòn.",
    "npcs": "Ha Dieu De (nhiệm vụ chính), Frost Smith (rèn), Snow Guide (cảnh báo băng).",
    "primaryBoss": "Primordial Kunfish",
    "fishPool": [
      "Fleshripper Fish",
      "Kunfish I",
      "Kunfish II",
      "Kunfish III",
      "Adult Kunfish",
      "Elder Kunfish",
      "Primordial Kunfish"
    ],
    "safeDock": "tọa độ (0,0) theo local map",
    "unlock": "đạt Power yêu cầu và hoàn thành nhiệm vụ mở đảo trước đó",
    "music": "theme_island_06",
    "marketFactor": 1.04
  },
  {
    "id": "ISL-007",
    "name": "Coconut Isle",
    "requiredRodPower": 65,
    "recommendedLevel": 75,
    "terrainWeather": "Rừng dừa, đầm nhiệt đới, xác tàu và vịnh nước ấm; mưa nhiệt đới ngắn, gió biển mạnh.",
    "npcs": "Captain Coco (đổi vỏ), War-Carp Keeper (nghiên cứu), Toma (thương nhân).",
    "primaryBoss": "Mutated Koi Whale",
    "fishPool": [
      "Armored Battlefish",
      "Darkness Battlefish",
      "Dragon Battlefish",
      "Phantom Battlefish",
      "Crimson War Carp",
      "Emerald War Carp",
      "Mutated Koi Whale"
    ],
    "safeDock": "tọa độ (0,0) theo local map",
    "unlock": "đạt Power yêu cầu và hoàn thành nhiệm vụ mở đảo trước đó",
    "music": "theme_island_07",
    "marketFactor": 1.055
  },
  {
    "id": "ISL-008",
    "name": "Amber Isle",
    "requiredRodPower": 75,
    "recommendedLevel": 90,
    "terrainWeather": "Bãi san hô hổ phách, đầm cỏ, vách đá vàng và hang phát quang; hoàng hôn kéo dài.",
    "npcs": "Amber Biologist (sổ cá), Diver Isha (lặn), Relic Trader (đổi cổ vật).",
    "primaryBoss": "Toxic Chromatic Koi",
    "fishPool": [
      "Sand Anchovy",
      "Abyssal Glow Fish",
      "Lapis Fish",
      "Grass Tilapia",
      "Scarlet Frinehead",
      "Stormscale Tautog",
      "Darkscale Fish",
      "Radiant Goldfish",
      "Deadmare Eel",
      "Toxic Chromatic Koi"
    ],
    "safeDock": "tọa độ (0,0) theo local map",
    "unlock": "đạt Power yêu cầu và hoàn thành nhiệm vụ mở đảo trước đó",
    "music": "theme_island_08",
    "marketFactor": 1.07
  },
  {
    "id": "ISL-009",
    "name": "Celestial Isle",
    "requiredRodPower": 90,
    "recommendedLevel": 110,
    "terrainWeather": "Đảo lơ lửng, hồ mây, thác ngược và đài thiên văn; trọng lực nhẹ tại vùng đánh dấu.",
    "npcs": "Astral Monk (tu luyện), Cloudwright (chế tác), Star Keeper (thử thách).",
    "primaryBoss": "Celestial Leviathan",
    "fishPool": [
      "Cloudveil Ray",
      "Astral Moonfish"
    ],
    "safeDock": "tọa độ (0,0) theo local map",
    "unlock": "đạt Power yêu cầu và hoàn thành nhiệm vụ mở đảo trước đó",
    "music": "theme_island_09",
    "marketFactor": 1.085
  },
  {
    "id": "ISL-010",
    "name": "Abyssal Void Isle",
    "requiredRodPower": 110,
    "recommendedLevel": 135,
    "terrainWeather": "Vực tối, đá nổi, rãnh sâu và phế tích không gian; ánh sáng bị hấp thụ ở khu vực nguy hiểm.",
    "npcs": "Void Diver (kháng áp), Null Archivist (lore), Rift Smith (rèn).",
    "primaryBoss": "Void Maw Sovereign",
    "fishPool": [
      "Nullfin Eel",
      "Abyssal Glassjaw"
    ],
    "safeDock": "tọa độ (0,0) theo local map",
    "unlock": "đạt Power yêu cầu và hoàn thành nhiệm vụ mở đảo trước đó",
    "music": "theme_island_10",
    "marketFactor": 1.1
  },
  {
    "id": "ISL-011",
    "name": "Dragon Palace Isle",
    "requiredRodPower": 135,
    "recommendedLevel": 165,
    "terrainWeather": "Cung điện dưới biển, mái ngói ngọc, cổng san hô và dòng hải lưu xoáy; bong bóng khí tạo đường đi.",
    "npcs": "Dragon Envoy (phái nhiệm vụ), Pearl Regent (đổi ngọc), Tide Marshal (đấu trường).",
    "primaryBoss": "Dragon Emperor of Tides",
    "fishPool": [
      "Pearlcrest Dragonfish",
      "Imperial Tide Carp"
    ],
    "safeDock": "tọa độ (0,0) theo local map",
    "unlock": "đạt Power yêu cầu và hoàn thành nhiệm vụ mở đảo trước đó",
    "music": "theme_island_11",
    "marketFactor": 1.115
  },
  {
    "id": "ISL-012",
    "name": "Vermilion Sanctuary",
    "requiredRodPower": 165,
    "recommendedLevel": 200,
    "terrainWeather": "Thánh địa núi lửa biển, hồ tro đỏ, cột đá chim lửa và bầu trời bình minh vĩnh cửu.",
    "npcs": "Vermilion Oracle (nghi lễ), Ashen Smith (rèn cuối), Phoenix Keeper (thử thách).",
    "primaryBoss": "Vermilion Birdblood",
    "fishPool": [
      "Vermilion Birdblood",
      "Ashen Phoenix Koi"
    ],
    "safeDock": "tọa độ (0,0) theo local map",
    "unlock": "đạt Power yêu cầu và hoàn thành nhiệm vụ mở đảo trước đó",
    "music": "theme_island_12",
    "marketFactor": 1.13
  },
  {
    "id": "ISL-013",
    "name": "Primordial Ocean",
    "requiredRodPower": 200,
    "recommendedLevel": 200,
    "terrainWeather": "Đại dương nguyên sơ vô tận, cột nước cổ, xoáy thời gian và vùng biển đa nguyên tố; không có bờ an toàn ngoài bến.",
    "npcs": "Primordial Navigator (định tuyến), Ocean Archivist (thư viện), Last Angler (thử thách cuối).",
    "primaryBoss": "Primordial Ocean Heart",
    "fishPool": [
      "Primordial Starwhale",
      "Eon-Tide Colossus Fish"
    ],
    "safeDock": "tọa độ (0,0) theo local map",
    "unlock": "đạt Power yêu cầu và hoàn thành nhiệm vụ mở đảo trước đó",
    "music": "theme_island_13",
    "marketFactor": 1.145
  }
];

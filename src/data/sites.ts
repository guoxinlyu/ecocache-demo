import { Site } from '../types';

export const SITES: Site[] = [
  {
    id: 'spoonbill',
    name: '湿地观察点',
    venue: '滩涂与红树林',
    northMeters: 20,
    eastMeters: 8,
    radiusMeters: 45,
    points: 50,
    creature: {
      name: '黑脸琵鹭',
      latin: 'Platalea minor',
      emoji: '🦢',
      status: '濒危',
    },
    summary: '用匙状的喙在浅水里左右扫食的候鸟。香港米埔和后海湾是它重要的越冬地。',
    facts: [
      {
        title: '外形',
        text: '黑脸琵鹭的喙长而扁平，前端像汤匙。它觅食时把喙探进浅水，左右扫动来滤出小鱼和虾。',
        keywords: ['喙', '嘴', '匙', '外形', '长什么样', '样子', '觅食', '吃'],
      },
      {
        title: '栖息地',
        text: '它在东亚繁殖，冬天飞到沿海滩涂。香港的米埔湿地和后海湾浅水区是全球重要的越冬地点之一。',
        keywords: ['哪里', '栖息', '越冬', '米埔', '后海', '湿地', '地点', '香港'],
      },
      {
        title: '威胁',
        text: '滩涂被填海、开发和污染后，黑脸琵鹭能停下来觅食的地方就会变少。保护剩余湿地是这个物种存续的关键。',
        keywords: ['威胁', '危险', '保护', '为什么', '濒危', '填海', '污染'],
      },
    ],
    prompts: ['它的喙有什么特点？', '它在香港什么地方越冬？', '它为什么濒危？'],
    quiz: {
      question: '黑脸琵鹭觅食时，最有辨识度的身体部位是？',
      options: ['匙状的喙', '分叉的尾巴', '鲜红色的脚蹼', '头顶的冠羽'],
      answerIndex: 0,
    },
  },
  {
    id: 'dolphin',
    name: '海岸线观察点',
    venue: '河口与近岸海域',
    northMeters: 30,
    eastMeters: 160,
    radiusMeters: 55,
    points: 80,
    creature: {
      name: '中华白海豚',
      latin: 'Sousa chinensis',
      emoji: '🐬',
      status: '易危',
    },
    summary: '生活在珠江口和香港西部水域的近岸海豚。成年个体皮肤常呈粉红色。',
    facts: [
      {
        title: '外形',
        text: '中华白海豚幼年偏灰，成年后皮肤常常变成粉红色，所以也会被叫做粉红海豚。',
        keywords: ['颜色', '粉色', '粉红', '外形', '长什么样', '样子', '皮肤'],
      },
      {
        title: '栖息地',
        text: '它主要生活在河口和近岸浅海，香港西部水域、珠江口一带都能见到。它不像远洋鲸类那样远离海岸。',
        keywords: ['哪里', '栖息', '珠江', '香港', '海域', '海岸', '地点'],
      },
      {
        title: '威胁',
        text: '船只往来、填海和水质变差都会挤压它的生活空间。近岸工程越多，海豚能安静觅食的水域就越少。',
        keywords: ['威胁', '危险', '保护', '为什么', '船只', '填海', '易危'],
      },
    ],
    prompts: ['成年后是什么颜色？', '它生活在哪片海域？', '什么活动会威胁它？'],
    quiz: {
      question: '中华白海豚成年后，皮肤常见的颜色是？',
      options: ['粉红色', '墨黑色', '翠绿色', '金黄色'],
      answerIndex: 0,
    },
  },
  {
    id: 'frog',
    name: '林地小径',
    venue: '灌丛与林下积水',
    northMeters: -170,
    eastMeters: -30,
    radiusMeters: 55,
    points: 60,
    creature: {
      name: '卢文氏树蛙',
      latin: 'Liuixalus romeri',
      emoji: '🐸',
      status: '濒危',
    },
    summary: '体长只有约两厘米的香港特有树蛙，依赖林下潮湿的小水洼繁殖。',
    facts: [
      {
        title: '外形',
        text: '卢文氏树蛙很小，成体大约只有两厘米。身体偏褐色，适合藏在落叶和灌丛里。',
        keywords: ['多大', '体长', '外形', '多小', '厘米', '样子', '长什么样'],
      },
      {
        title: '分布',
        text: '它是香港特有种，自然分布在香港的海岛和林地，例如南丫岛一带的林下环境，而不是广泛分布的普通青蛙。',
        keywords: ['哪里', '分布', '香港', '特有', '南丫', '地点', '栖息'],
      },
      {
        title: '威胁',
        text: '林地被开发和水源被改变后，它用来繁殖的小水洼就会消失。因为分布范围本来就小，栖息地一点损失影响都很大。',
        keywords: ['威胁', '危险', '保护', '为什么', '濒危', '繁殖', '水洼'],
      },
    ],
    prompts: ['它有多大？', '它是哪里的特有种？', '繁殖依赖什么样的环境？'],
    quiz: {
      question: '卢文氏树蛙的分布范围，哪一项是对的？',
      options: ['香港特有', '只生活在北极苔原', '广泛分布于撒哈拉', '只出现在亚马逊河'],
      answerIndex: 0,
    },
  },
];

export function getSite(id: string): Site | undefined {
  return SITES.find((site) => site.id === id);
}

export function parseSiteId(raw: string): string | null {
  const text = raw.trim();
  const match =
    text.match(/^ECOCACHE:([a-z0-9-]+)$/i) ??
    text.match(/^ecocache:\/\/site\/([a-z0-9-]+)\/?$/i) ??
    text.match(/\/site\/([a-z0-9-]+)\/?$/i);
  if (!match) {
    return null;
  }
  const id = match[1].toLowerCase();
  return getSite(id) ? id : null;
}

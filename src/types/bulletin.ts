export type BulletinFontId =
  | 'noto-sans'
  | 'noto-serif'
  | 'nanum-myeongjo'
  | 'gowun-dodum';

export interface BulletinFontOption {
  id: BulletinFontId;
  label: string;
  fontFamily: string;
}

export const BULLETIN_FONTS: BulletinFontOption[] = [
  {
    id: 'noto-sans',
    label: '본고딕',
    fontFamily:
      '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif',
  },
  {
    id: 'noto-serif',
    label: '본명조',
    fontFamily:
      '"Noto Serif KR", "Batang", "AppleMyungjo", Georgia, serif',
  },
  {
    id: 'nanum-myeongjo',
    label: '나눔명조',
    fontFamily:
      '"Nanum Myeongjo", "Batang", "AppleMyungjo", Georgia, serif',
  },
  {
    id: 'gowun-dodum',
    label: '고운돋움',
    fontFamily:
      '"Gowun Dodum", "Nanum Gothic", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif',
  },
];

export function getBulletinFontFamily(fontId: BulletinFontId): string {
  return (
    BULLETIN_FONTS.find((f) => f.id === fontId)?.fontFamily ??
    BULLETIN_FONTS[0].fontFamily
  );
}

export interface BulletinData {
  dateText: string;
  serviceTitle: string;
  openingCall: string;
  hymn1Title: string;
  hymn1Lyrics: string;
  prayerNote: string;
  scriptureRef: string;
  scriptureText: string;
  sermonTitle: string;
  sermonPart1: string;
  sermonPart2: string;
  hymn2Title: string;
  hymn2Lyrics: string;
  lordsPrayerIntro: string;
  lordsPrayerBody: string;
}

export const BLANK_BULLETIN: BulletinData = {
  dateText: '',
  serviceTitle: '중앙교회 전도회주일',
  openingCall: '',
  hymn1Title: '',
  hymn1Lyrics: '',
  prayerNote: '',
  scriptureRef: '',
  scriptureText: '',
  sermonTitle: '',
  sermonPart1: '',
  sermonPart2: '',
  hymn2Title: '',
  hymn2Lyrics: '',
  lordsPrayerIntro: '',
  lordsPrayerBody: '',
};

export const LORDS_PRAYER_INTRO_DEFAULT =
  '주님이 가르쳐 주신 기도로 전도회주일예배를 마치겠습니다.';

export const LORDS_PRAYER_BODY_DEFAULT = `하늘에 계신 우리 아버지 아버지의 이름을 거룩하게 하시며
아버지의 나라가 오게 하시며, 아버지의 뜻이 하늘에서와 같이 땅에서도 이루어
지게 하소서. 오늘 우리에게 일용할 양식을 주시고,
우리가 우리에게 잘못한 사람을 용서하여 준 것 같이, 우리 죄를 용서하여 주시고,
우리를 시험에 빠지지 않게 하시고, 악에서 구하소서.
나라와 권능과 영광이 영원히 아버지의 것입니다. 아멘`;

export const SAMPLE_BULLETIN: BulletinData = {
  dateText: '2026년 12월 6일',
  serviceTitle: '중앙교회 전도회주일',
  openingCall:
    '영생을 주신 하나님께 감사하는 마음을 담아 12월 전도회주일예배를 드리겠습니다.',
  hymn1Title: '오 베들레헴 작은 곳 120장(통120장)',
  hymn1Lyrics: `1. 오 베들레헴 작은 골 너 잠들었느냐 별들만 높이 빛나고 잠잠히 있으니
   저 놀라운 빛 지금 캄캄한 이 밤에 온 하늘 두루 비춘 줄 너 어찌 모르나
2. 온 세상 모든 사람들 잠자는 동안에 평화의 왕이 세상에 탄생하셨도다
   저 새벽별이 홀로 그 일을 아는 듯 밤새껏 귀한 그 일을 말없이 지켰네
3. 오 놀라우신 하나님 큰 선물 주시니 주 믿는 사람 마음에 큰 은혜 받도다
   이 죄악 세상 사람 주 오심 모르나 주 영접하는 사람들 그 맘에 오시네
4. 오 베들레헴 예수님 내 맘에 오셔서 내 죄를 모두 사하고 늘 함께하소서
   저 천사들의 소식 나 기뻐 들으니 오 임마누엘 예수님 내 맘에 오소서 아멘`,
  prayerNote: '',
  scriptureRef: '누가복음 2:6~7',
  scriptureText: `6 거기 있을 그 때에 해산할 날이 차서

7 첫아들을 낳아 강보로 싸서 구유에 뉘었으니 이는 여관에 있을 곳이 없음이러라`,
  sermonTitle: '고요한 오심',
  sermonPart1: `한 해를 마무리하는 12월은 유난히 분주합니다. 거리는 연말의 소음으로 가득하고, 우리의 일정표 역시 빼곡하게 채워져 있습니다. 그러나 대림절 두 번째 주일을 맞아 우리가 마주하는 예수님의 오심은 세상의 소란과는 전혀 다른 '고요한 오심'이었습니다. 누가복음 2장 6~7절은 이렇게 기록합니다. (거기 있을 그 때에 해산할 날이 차서 첫아들을 낳아 강보로 싸서 구유에 뉘었으니 이는 여관에 있을 곳이 없음이러라) 하나님의 아들이 이 땅에서 보낸 첫 밤은 화려한 궁전이 아니라 여관에 빈 방이 없어 뉘어진 차가운 구유였습니다. 만왕의 왕이 구유에 누이셨다는 사실은 참으로 낯설게 느껴집니다. 하지만 백성 가운데 친히 거하시는 일은 하나님께 새로운 일이 아니었습니다. 하나님은 이미 광야의 성막에서, 그리고 솔로몬의 성전에서 자기 백성과 함께 계셨습니다. 성막과 성전은 언제나 하나님의 한결같은 열망을 증언했습니다. 하나님은 저 멀리 계신 이가 아니라, 우리 가장 가까이 계시기를 원하시는 분입니다. 그러나 광야의 장막은 접힐 수 있고, 돌로 지은 성전은 무너질 수 있습니다.`,
  sermonPart2: `그래서 하나님은 베들레헴에서 결코 무너지지 않을 새로운 처소를 정하셨습니다. 바로 인간의 몸입니다. 요한복음 1장 14절은 이 신비를 선포합니다. (말씀이 육신이 되어 우리 가운데 거하시매 우리가 그의 영광을 보니 아버지의 독생자의 영광이요 은혜와 진리가 충만하더라) 여기서 '거하시매'에 해당하는 헬라어 '스케노오(σκηνόω)'는 '장막을 치다'라는 뜻입니다. 구약의 모든 처소가 가리키던 하나님의 열망이 예수 그리스도라는 한 인격 안에서 완전히 응답된 것입니다. 요한복음 1장 3절의 고백처럼, (만물이 그로 말미암아 지은 바 되었으니 지은 것이 하나도 그가 없이는 된 것이 없느니라) 온 우주를 지으신 창조주께서 친히 피조 세계 안으로 걸어 들어와 거처를 삼으셨습니다. 그분은 요란한 나팔 소리가 아니라 고요함 속에 오셨습니다. 고향을 떠나 낯선 곳에 선 젊은 여인 마리아에게, 어둠 속에서 양 떼를 지키던 목자들에게, 그리고 주님을 알아채기엔 너무나 바쁘게 돌아가는 세상 속으로 찾아오셨습니다. 오늘 우리의 모습은 어떠합니까? 우리의 일상이 너무 분주해서 정작 내 마음의 여관에 주님을 모실 빈 방조차 내어드리지 못하고 있지는 않습니까? 주님이 우리 가운데 친히 장막을 치신 것, 이것이 바로 대림절의 경이로움입니다. 오늘 전도회주일 모임으로 함께 모인 사랑하는 성도 여러분, 주님은 지금도 화려한 자리가 아니라 겸손히 마음의 문을 여는 곳에 거하십니다. 먼저 우리 각자의 마음과 전도회 공동체 안에 주님이 편히 머무실 거처를 내어드립시다. 그리고 우리 안에서 시작된 임마누엘의 은혜가 우리만의 기쁨으로 머물지 않게 합시다. 여전히 어둠과 분주함 속에 지쳐 있는 이웃들에게 다가가, 주님의 따뜻한 임재를 삶으로 증언하는 전도회가 되기를 바랍니다. 고요히 오셔서 우리 삶의 주인이 되어 주시는 주님과 동행하는 복된 대림절이 되시기를 축복합니다.`,
  hymn2Title: '구주를 생각만 해도 85장(통85장)',
  hymn2Lyrics: `1. 구주를 생각만 해도 이렇게 좋거든 주 얼굴 뵈올 때에야 얼마나 좋으랴

2. 만민의 구주 예수여 귀하신 이름은 천지에 있는 이름 중 비할데 없도다

3. 예수의 넓은 사랑을 어찌다 말하랴 그 사랑 받은 사람만 그 사랑 알도다

4. 사랑의 구주 예수여 내 기쁨 되시고 이제로 부터 영원히 영광이 되소서

                                                              아멘.`,
  lordsPrayerIntro: LORDS_PRAYER_INTRO_DEFAULT,
  lordsPrayerBody: LORDS_PRAYER_BODY_DEFAULT,
};

import type { Topic } from '../types';

export const TOPICS: Topic[] = [
  // ===================== KOREAN CULTURE (01 - 07) =====================
  {
    id: 'kr-01',
    number: '01',
    culture: 'kr',
    image: './images/kr-01.jpg',
    title: {
      'zh-TW': '便利商店冰塊杯',
      ko: '편의점 얼음컵',
      en: 'Convenience Store Ice Cups',
    },
    script: {
      'zh-TW':
        '在韓國的便利商店，你可以買到一杯已經裝好冰塊的杯子。旁邊通常有各種袋裝咖啡、果汁、茶或其他飲料，你可以挑選自己喜歡的飲料倒進冰塊杯裡。有些人還會購買不同的飲料，自己混合出新的口味，例如把草莓牛奶和冰咖啡混在一起。這樣就能在便利商店製作一杯屬於自己的特調飲料。',
      ko: '한국의 편의점에서는 얼음이 미리 담겨 있는 컵을 살 수 있어요. 옆에는 보통 다양한 파우치 커피, 주스, 차, 에이드 같은 음료가 놓여 있어서, 자신이 좋아하는 음료를 골라 얼음컵에 부어 마실 수 있습니다. 어떤 사람들은 여러 가지 음료를 사서 직접 섞어 새로운 맛을 만들기도 해요. 예를 들어 딸기우유와 아이스 커피를 섞는 것처럼요. 이렇게 편의점에서 나만의 특별한 음료를 직접 만들어 마실 수 있답니다.',
      en: 'In Korean convenience stores, you can buy a cup already filled with ice. Right next to it, there are usually all kinds of pouched drinks like coffee, juice, tea, and ades, so you can pick your favorite and pour it straight into the ice cup. Some people even buy two or more drinks and mix them together to invent new flavors—like mixing strawberry milk with iced coffee. That way, you can make your very own custom drink right inside a convenience store.',
    },
    questions: [
      {
        'zh-TW': '你平常去便利商店最常買哪一種飲料？',
        ko: '평소에 편의점에 가면 가장 자주 사는 음료는 무엇인가요?',
        en: 'What drink do you buy most often when you go to a convenience store?',
      },
      {
        'zh-TW': '如果可以混合便利商店裡的任意兩種飲料，你會選擇哪兩種？',
        ko: '편의점에 있는 음료 중 아무거나 두 가지를 섞을 수 있다면, 어떤 두 가지를 고르고 싶나요?',
        en: 'If you could mix any two drinks from a convenience store, which two would you choose?',
      },
      {
        'zh-TW': '看到便利商店推出新口味的飲料時，你通常會立刻購買、等別人推薦，還是繼續買自己原本喜歡的飲料？',
        ko: '편의점에 새로운 맛의 음료가 나오면 보통 바로 사 먹나요, 다른 사람 추천을 기다리나요, 아니면 원래 좋아하던 음료만 계속 사나요?',
        en: 'When a convenience store releases a new drink flavor, do you try it right away, wait for recommendations, or stick to your usual favorite?',
      },
      {
        'zh-TW': '你曾經喝過最好喝或最難喝的飲料是什麼？',
        ko: '지금까지 마셔 본 음료 중에서 가장 맛있었던 것과 가장 맛없었던 것은 무엇인가요?',
        en: 'What is the best or worst drink you have ever tried?',
      },
      {
        'zh-TW': '如果自己調製飲料和購買現成飲料的價格相同，你會選擇哪一種？',
        ko: '직접 섞어 만드는 음료와 이미 만들어진 음료의 가격이 같다면, 어느 쪽을 선택할 건가요?',
        en: 'If making your own mixed drink and buying a ready-made drink cost the same, which would you choose?',
      },
    ],
  },
  {
    id: 'kr-02',
    number: '02',
    culture: 'kr',
    image: './images/kr-02.jpg',
    title: {
      'zh-TW': '汗蒸幕',
      ko: '찜질방',
      en: 'Jjimjilbang (Korean Sauna & Bathhouse)',
    },
    script: {
      'zh-TW':
        '在韓國，汗蒸幕不只是洗澡的地方，也是一個可以和家人或朋友一起休息的地方。進去之後，通常可以換上店家提供的衣服，進入不同溫度的汗蒸房，也可以在公共休息區吃東西、聊天、看電視或睡覺。有些汗蒸幕還有其他娛樂設施。大家可以在裡面待上好幾個小時，有些提供過夜服務的汗蒸幕甚至可以讓人待到隔天早上。',
      ko: '한국에서 찜질방은 단순히 목욕만 하는 곳이 아니라 가족이나 친구들과 함께 쉬는 공간이에요. 들어가면 보통 찜질방에서 주는 옷으로 갈아입고, 다양한 온도의 찜질방에 들어가거나 넓은 공용 휴게 공간에서 음식을 먹고, 수다를 떨고, TV를 보거나 잠을 잘 수도 있어요. 어떤 찜질방에는 다른 즐길 거리도 마련되어 있어요. 보통 몇 시간씩 머무르기도 하고, 24시간 운영하는 곳에서는 다음 날 아침까지 자고 갈 수도 있답니다.',
      en: 'In Korea, a jjimjilbang is much more than a place to bathe—it is a relaxing hangout spot to visit with family or friends. Inside, you usually change into comfortable clothes provided by the venue, try sauna rooms at different temperatures, and eat snacks, chat, watch TV, or nap in the large shared lounge. Some jjimjilbangs even have extra entertainment facilities. People often stay for hours, and overnight ones even let you stay until the next morning.',
    },
    questions: [
      {
        'zh-TW': '你和朋友見面時，通常會在哪些地方停留最久？',
        ko: '친구들과 만날 때 보통 어떤 곳에서 가장 오래 머무르나요?',
        en: 'When you hang out with friends, where do you usually stay the longest?',
      },
      {
        'zh-TW': '如果和朋友一起旅行，你能接受大家在同一個公共空間睡覺，還是一定需要自己的房間？',
        ko: '친구들과 여행을 간다면 다 같이 넓은 공용 공간에서 자는 것도 괜찮나요, 아니면 꼭 각자 방이 있어야 하나요?',
        en: 'If you travel with friends, are you okay sleeping together in one open shared space, or do you definitely need your own room?',
      },
      {
        'zh-TW': '如果有一個地方可以讓你花一筆固定的費用，從早到晚待在裡面，你希望這個地方提供哪三種活動？',
        ko: '정해진 요금만 내면 아침부터 밤까지 머무를 수 있는 공간이 있다면, 어떤 활동 세 가지가 있었으면 좋겠나요?',
        en: 'If there were a place where you paid one flat fee to stay all day, what three activities would you want it to offer?',
      },
      {
        'zh-TW': '和朋友相處一整天之後，你通常還想繼續和大家待在一起，還是會想要一些獨處的時間？',
        ko: '친구들과 하루 종일 함께 보낸 뒤에는 계속 같이 있고 싶나요, 아니면 혼자만의 시간이 필요한가요?',
        en: 'After spending a whole day with friends, do you still want to keep hanging out or do you crave some alone time?',
      },
      {
        'zh-TW': '如果你和朋友有三個小時的空閒時間，而且不花錢，你們通常會怎麼度過？',
        ko: '친구들과 3시간의 자유 시간이 있는데 돈을 전혀 쓰지 않는다면, 보통 무엇을 하며 보낼 건가요?',
        en: 'If you and your friends have three free hours and spend zero money, how would you usually spend the time?',
      },
    ],
  },
  {
    id: 'kr-03',
    number: '03',
    culture: 'kr',
    image: './images/kr-03.svg',
    title: {
      'zh-TW': '到學校換室內鞋',
      ko: '학교에서 실내화 갈아신기',
      en: 'Changing into Indoor Shoes at School',
    },
    script: {
      'zh-TW':
        '在韓國，有些學校會要求學生到校之後，把原本穿來上學的鞋子脫掉，放進鞋櫃裡，再換上室內鞋。學生在教室上課、下課聊天，或是在校內的室內空間走動時，都會穿著室內鞋。到了放學時間，再換回原本的鞋子。這樣不但可以減少從外面帶進教室的泥土和灰塵，也讓學生不需要整天穿著外出用的鞋子。',
      ko: '한국에서는 등교한 뒤에 밖에서 신고 온 신발을 벗어 신발장에 넣고 실내화로 갈아신는 학교들이 있어요. 학생들은 교실에서 수업을 듣거나 쉬는 시간에 친구들과 이야기를 나눌 때, 그리고 학교 건물 안을 돌아다닐 때 모두 실내화를 신습니다. 하교할 때가 되면 다시 원래 신발로 갈아신고 집에 가요. 이렇게 하면 밖의 흙이나 먼지가 교실로 들어오는 것을 줄일 수 있고, 하루 종일 답답한 외출용 신발을 신지 않아도 돼서 편해요.',
      en: 'In Korea, many schools have students take off their outdoor shoes when they arrive, put them into a shoe locker, and change into indoor shoes. Students wear these indoor shoes during class, while chatting during breaks, and whenever walking around inside the school building. At dismissal time, they switch back to their outdoor shoes. This keeps mud and dust out of the classrooms and saves students from wearing heavy outdoor shoes all day.',
    },
    questions: [
      {
        'zh-TW': '你的學校允許學生穿哪些種類的鞋子上學？',
        ko: '여러분의 학교에서는 어떤 종류의 신발을 신고 등교하는 것이 허용되나요?',
        en: 'What kinds of shoes does your school allow students to wear?',
      },
      {
        'zh-TW': '如果進入教室後可以換鞋，你會希望穿拖鞋、布鞋，還是原本的鞋子？',
        ko: '교실에 들어가서 신발을 갈아신을 수 있다면 슬리퍼, 천 실내화, 아니면 원래 신발 중 어떤 걸 신고 싶나요?',
        en: 'If you could change shoes in the classroom, would you prefer slippers, canvas indoor shoes, or your regular outdoor shoes?',
      },
      {
        'zh-TW': '你上學時選擇鞋子的主要考量是舒適、外觀、運動方便，還是學校規定？',
        ko: '등교할 신발을 고를 때 가장 중요하게 생각하는 것은 편안함, 디자인, 운동하기 좋은지, 아니면 학교 규정인가요?',
        en: 'When choosing shoes for school, is your top priority comfort, style, suitability for sports, or school rules?',
      },
      {
        'zh-TW': '你曾經因為下雨、運動或走太多路，而希望學校有地方可以換鞋嗎？',
        ko: '비가 오거나 운동을 했거나 너무 많이 걸어서 학교에 신발을 갈아신을 곳이 있었으면 좋겠다고 생각한 적이 있나요?',
        en: 'Have you ever wished your school had a place to change shoes because of rain, sports, or lots of walking?',
      },
      {
        'zh-TW': '如果學校讓學生自行決定一項服裝規定，你最希望修改哪一項？你會怎麼修改？',
        ko: '학교에서 학생들에게 복장 규정 하나를 직접 바꿀 기회를 준다면, 어떤 규정을 어떻게 바꾸고 싶나요?',
        en: 'If your school let students change one dress-code rule, which rule would you pick and how would you change it?',
      },
    ],
  },
  {
    id: 'kr-04',
    number: '04',
    culture: 'kr',
    image: './images/kr-04.svg',
    title: {
      'zh-TW': '第一次見面會詢問年齡',
      ko: '처음 만났을 때 나이 묻기',
      en: 'Asking Age When First Meeting',
    },
    script: {
      'zh-TW':
        '在韓國，剛認識一個人時，有些人會先詢問對方幾歲，或是哪一年出生的。這是因為韓文有不同的說話方式，對長輩、年紀比自己大的人，以及同年齡的朋友，可能會使用不同的稱呼和語氣。即使兩個人只差一歲，說話的方式也可能不同。所以詢問年齡不一定只是因為好奇，也是在確認接下來應該怎麼稱呼對方。',
      ko: '한국에서는 누군가를 처음 알게 되었을 때 몇 살인지, 혹은 몇 년생인지 먼저 물어보는 경우가 많아요. 한국어에는 말하는 방식이 여러 가지 있어서 어른이나 자기보다 나이가 많은 사람, 그리고 동갑인 친구에게 쓰는 호칭과 말투가 다르기 때문이에요. 심지어 딱 한 살 차이만 나도 말투가 달라질 수 있어요. 그래서 나이를 묻는 것은 단순히 궁금해서라기보다 앞으로 상대를 어떻게 부르고 말해야 할지 정하기 위한 것이랍니다.',
      en: 'In Korea, when meeting someone new, people often ask how old they are or what year they were born. That is because the Korean language has different speech levels and titles depending on whether someone is an elder, slightly older than you, or the exact same age. Even a one-year difference can change how you address each other. So asking someone’s age is not just curiosity—it helps both people know how to speak to each other comfortably.',
    },
    questions: [
      {
        'zh-TW': '第一次認識新朋友時，你通常會先問對方什麼問題？',
        ko: '새로운 친구를 처음 만났을 때 보통 가장 먼저 어떤 질문을 하나요?',
        en: 'When you meet a new friend for the first time, what question do you usually ask first?',
      },
      {
        'zh-TW': '你平常如何稱呼比自己大一兩歲、但已經很熟悉的朋友？',
        ko: '자기보다 한두 살 많지만 이미 아주 친해진 사람은 평소에 어떻게 부르나요?',
        en: 'How do you usually address a close friend who is one or two years older than you?',
      },
      {
        'zh-TW': '有沒有什麼問題是你不希望別人在第一次見面時就問你的？',
        ko: '처음 만난 자리에서는 상대방이 묻지 않았으면 하는 질문이 있나요?',
        en: 'Are there any questions you hope people will not ask you the very first time you meet?',
      },
      {
        'zh-TW': '如果你和一位學長姐的意見不同，你會直接表達自己的想法，還是使用比較委婉的方式？',
        ko: '선배와 의견이 다를 때, 자신의 생각을 솔직하게 바로 말하나요, 아니면 조금 돌려서 부드럽게 말하나요?',
        en: 'If you disagree with an older student or senior, do you express your opinion directly or in a more indirect way?',
      },
      {
        'zh-TW': '在你的學校，高年級學生和低年級學生通常會透過什麼活動認識彼此？',
        ko: '여러분의 학교에서는 선배와 후배가 보통 어떤 활동을 통해 서로 친해지나요?',
        en: 'At your school, through what activities do older and younger students usually get to know each other?',
      },
    ],
  },
  {
    id: 'kr-05',
    number: '05',
    culture: 'kr',
    image: './images/kr-05.jpg',
    title: {
      'zh-TW': 'MBTI人格類型文化',
      ko: 'MBTI 성격 유형 문화',
      en: 'MBTI Personality Type Culture',
    },
    script: {
      'zh-TW':
        'MBTI是一種將人的個性分成16種類型的性格測驗，在韓國年輕人之間是很流行的聊天話題。有些人剛認識彼此時，就會詢問對方的MBTI，或是在自我介紹時直接說出自己是哪一種人格類型。大家也經常透過MBTI討論自己比較喜歡獨處還是和別人相處、做事情時比較喜歡事先規劃還是臨時決定。不過，每個人的個性都很複雜，即使有相同的MBTI，也不代表兩個人的個性完全一樣。',
      ko: 'MBTI는 사람의 성격을 16가지 유형으로 나누는 성격 검사로, 한국 젊은 세대 사이에서 아주 인기 있는 대화 주제예요. 처음 만났을 때 서로의 MBTI를 물어보거나, 자기소개를 할 때 아예 자신의 유형을 바로 말하기도 해요. 사람들은 MBTI를 통해 혼자 있는 걸 좋아하는지 사람들과 어울리는 걸 좋아하는지, 미리 계획을 세우는 편인지 즉흥적인 편인지 자주 이야기를 나눠요. 물론 사람마다 성격이 다양해서 MBTI가 같다고 모든 성격이 똑같은 것은 아니에요.',
      en: 'MBTI is a personality test that groups people into 16 types, and it is a hugely popular conversation topic among young people in Korea. People often ask each other’s MBTI right after meeting, or mention their type when introducing themselves. It is a fun way to talk about whether you prefer alone time or socializing, or whether you like planning ahead or being spontaneous. Of course, everyone is unique—sharing the same MBTI doesn’t mean two people are completely alike.',
    },
    questions: [
      {
        'zh-TW': '如果只能用三個詞形容自己的個性，你會選擇哪三個詞？',
        ko: '자신의 성격을 딱 세 단어로만 표현해야 한다면 어떤 세 단어를 고를 건가요?',
        en: 'If you could only use three words to describe your personality, which three words would you pick?',
      },
      {
        'zh-TW': '當一群朋友要決定去哪裡吃飯時，你通常是提出建議、做最後決定，還是配合大家的人？',
        ko: '친구들과 어디서 밥을 먹을지 정할 때, 보통 아이디어를 내는 편인가요, 최종 결정을 하는 편인가요, 아니면 다 같이 따르는 편인가요?',
        en: 'When a group of friends is deciding where to eat, are you usually the one suggesting ideas, making the final call, or going along with everyone?',
      },
      {
        'zh-TW': '你在學校和在家裡的行為有什麼具體的不同？',
        ko: '학교에 있을 때와 집에 있을 때, 자신의 행동이나 모습에 어떤 구체적인 차이가 있나요?',
        en: 'What specific differences are there between how you act at school and how you act at home?',
      },
      {
        'zh-TW': '如果你要和同學合作完成一份報告，你最希望搭檔具備哪一種個性或能力？',
        ko: '친구와 팀 프로젝트를 함께 해야 한다면, 파트너가 어떤 성격이나 능력을 가지고 있으면 가장 좋겠나요?',
        en: 'If you have to partner with a classmate on a report, what personality trait or skill do you hope your partner has?',
      },
      {
        'zh-TW': '別人第一次見到你時，最容易對你產生什麼錯誤的印象？',
        ko: '다른 사람들이 여러분을 처음 봤을 때 가장 흔하게 가지는 오해나 첫인상은 무엇인가요?',
        en: 'What mistaken first impression do people most often have when they meet you for the first time?',
      },
    ],
  },
  {
    id: 'kr-06',
    number: '06',
    culture: 'kr',
    image: './images/kr-06.jpg',
    title: {
      'zh-TW': '大學入學考試期間暫停飛機起降',
      ko: '수능 날 비행기 이착륙 통제',
      en: 'Pausing Flights During the College Entrance Exam',
    },
    script: {
      'zh-TW':
        '韓國的大學入學考試是一場非常受到重視的考試。在考試當天，為了讓考生能夠順利抵達考場，有些公司會調整上班時間，交通系統也會配合考試做出安排。到了英文聽力測驗的那段時間，機場甚至會暫時限制飛機起飛和降落，以免飛機的聲音干擾正在考試的學生。這一天不只是考生和家人的大事，整個社會也會配合考試調整一些日常活動。',
      ko: '한국의 대학수학능력시험(수능)은 매우 중요하게 여겨지는 시험이에요. 시험 당일에는 수험생들이 시험장에 무사히 도착할 수 있도록 많은 회사가 출근 시간을 늦추고, 대중교통도 시험 일정에 맞춰 운영돼요. 특히 영어 듣기 평가가 진행되는 시간에는 비행기 소음이 방해되지 않도록 전국 공항에서 비행기 이착륙을 잠시 통제하기도 합니다. 이 날은 수험생과 가족뿐만 아니라 사회 전체가 함께 배려하고 응원하는 큰 날이에요.',
      en: 'Korea’s college entrance exam (Suneung) is taken very seriously across the whole country. On exam day, many offices delay their starting hours and public transit adjusts schedules so students can reach test centers smoothly. During the English listening test, airports even pause takeoffs and landings so airplane noise won’t distract test-takers. It is a major day not just for students and families, but for society as a whole.',
    },
    questions: [
      {
        'zh-TW': '你曾經在考試時受到什麼外在因素干擾？',
        ko: '시험을 볼 때 어떤 외부 요인 때문에 방해를 받은 적이 있나요?',
        en: 'What outside distractions have ever bothered you during an exam?',
      },
      {
        'zh-TW': '重要考試的前一天，你通常會繼續讀書、提早睡覺，還是和平常一樣生活？',
        ko: '중요한 시험 전날에는 보통 밤늦게까지 공부하나요, 일찍 자나요, 아니면 평소와 똑같이 보내나요?',
        en: 'The day before a big exam, do you keep studying, go to bed early, or just keep your usual routine?',
      },
      {
        'zh-TW': '如果家人知道你隔天有重要考試，他們通常會為你做什麼？',
        ko: '다음 날 중요한 시험이 있다는 걸 아시면 가족분들은 보통 무엇을 해 주시나요?',
        en: 'When your family knows you have an important exam the next day, what do they usually do for you?',
      },
      {
        'zh-TW': '假設一場重要考試結束後，老師宣布隔天不用上課，你會如何安排那一天？',
        ko: '중요한 시험이 끝난 뒤 선생님이 다음 날 휴교라고 발표하신다면, 그 하루를 어떻게 보내고 싶나요?',
        en: 'Suppose your teacher announces a day off right after a major exam—how would you plan that day?',
      },
      {
        'zh-TW': '如果你能決定一場重要考試要在上午、下午或晚上舉行，你會選擇哪個時段？為什麼？',
        ko: '중요한 시험을 오전, 오후, 저녁 중에서 직접 고를 수 있다면 어느 시간대를 선택할 건가요? 이유는 무엇인가요?',
        en: 'If you could choose whether a big exam happens in the morning, afternoon, or evening, which would you pick and why?',
      },
    ],
  },
  {
    id: 'kr-07',
    number: '07',
    culture: 'kr',
    image: './images/kr-07.jpg',
    title: {
      'zh-TW': '放學後的補習文化',
      ko: '방과 후 학원 문화',
      en: 'After-School Hagwon (Cram School) Culture',
    },
    script: {
      'zh-TW':
        '韓國有很多補習班，韓文稱為「학원」（Hagwon）。有些學生放學後不會直接回家，而是前往補習班繼續上課。一個學生可能在不同的日子去上數學、英文或其他科目的課程，有些人甚至會在補習班待到晚上才回家。這一點和台灣許多高中生的生活很相似。除了為了考試而補習，也有人會到校外學習音樂、舞蹈、運動或其他自己感興趣的技能。',
      ko: '한국에는 ‘학원’이 정말 많아요. 많은 학생들이 학교가 끝난 뒤 바로 집에 가지 않고 학원에 가서 공부를 계속합니다. 요일마다 수학, 영어, 또는 다른 과목 학원을 다니기도 하고, 어떤 학생들은 밤늦게까지 학원에 있다가 집에 돌아가요. 이런 점은 대만의 많은 고등학생들의 생활과도 아주 비슷해요. 시험 공부를 위한 학원뿐만 아니라 음악, 춤, 운동처럼 자신이 관심 있는 분야를 배우러 다니는 학생들도 많답니다.',
      en: 'Korea has lots of private academies called “hagwon.” Many students do not go straight home after school; instead, they head to hagwons for extra classes. A student might take math, English, or other subjects on different days, and some stay until late at night—very similar to many high school students in Taiwan! Besides exam prep, plenty of students also attend academies for music, dance, sports, or other hobbies they enjoy.',
    },
    questions: [
      {
        'zh-TW': '你平常幾點離開學校，又大約幾點回到家？',
        ko: '평소에 학교는 몇 시에 끝나고, 집에는 보통 몇 시쯤 도착하나요?',
        en: 'What time do you usually leave school, and around what time do you get home?',
      },
      {
        'zh-TW': '如果放學後可以自由選擇一門課程，你會選擇運動、藝術、科技、語言，還是其他課程？',
        ko: '방과 후에 원하는 수업을 자유롭게 하나 고를 수 있다면 운동, 예술, IT/기술, 외국어, 아니면 다른 무엇을 배우고 싶나요?',
        en: 'If you could freely pick one after-school class, would you choose sports, art, tech, languages, or something else?',
      },
      {
        'zh-TW': '遇到課業上不懂的問題時，你通常會自己查資料、詢問老師、詢問同學，還是使用AI？',
        ko: '공부하다가 모르는 문제가 생기면 보통 직접 검색하나요, 선생님이나 친구에게 물어보나요, 아니면 AI를 사용하나요?',
        en: 'When you get stuck on schoolwork, do you usually search it yourself, ask a teacher, ask classmates, or use AI?',
      },
      {
        'zh-TW': '在學校以外，你曾經學過什麼不是為了考試，而是因為自己有興趣的東西？',
        ko: '학교 밖에서 시험 때문이 아니라 순수하게 관심이 있어서 배워 본 것이 있나요?',
        en: 'Outside of school, have you ever learned something purely out of interest rather than for exams?',
      },
      {
        'zh-TW': '如果每天可以自己決定上學及放學的時間，但總上課時數不變，你會如何安排？',
        ko: '총 수업 시간은 같지만 등교와 하교 시간을 직접 정할 수 있다면, 하루 일정을 어떻게 짜고 싶나요?',
        en: 'If total class hours stayed the same but you could set your own school start and end times, how would you schedule your day?',
      },
    ],
  },

  // ===================== TAIWANESE CULTURE (01 - 07) =====================
  {
    id: 'tw-01',
    number: '01',
    culture: 'tw',
    image: './images/tw-01.svg',
    title: {
      'zh-TW': '什麼事情都能做的便利商店',
      ko: '무엇이든 할 수 있는 편의점',
      en: 'Do-It-All Convenience Stores',
    },
    script: {
      'zh-TW':
        '在台灣，便利商店幾乎到處都有，而且很多都是24小時營業。在比較熱鬧的地方，走幾分鐘甚至就能看到另一間便利商店。便利商店不只是買食物和飲料的地方，還可以寄包裹、領取網購商品、繳費、列印作業、購買票券，甚至洗照片。許多便利商店也設有供顧客使用的廁所及座位，所以在外面突然想上廁所、需要休息，或是臨時需要處理一些事情時，便利商店經常是大家第一個想到的地方。',
      ko: '대만에서는 편의점이 거의 어디에나 있고, 대부분 24시간 문을 열어요. 번화가에서는 몇 분만 걸어도 또 다른 편의점을 볼 수 있을 정도예요. 편의점은 단순히 음식과 음료를 사는 곳을 넘어 택배 발송, 온라인 쇼핑 픽업, 공과금 납부, 숙제 인쇄, 티켓 예매, 심지어 사진 인화까지 할 수 있어요. 화장실과 좌석이 마련된 곳도 많아서 밖에 있을 때 갑자기 화장실에 가고 싶거나 쉬고 싶을 때, 급한 일을 처리해야 할 때 가장 먼저 떠올리는 곳이에요.',
      en: 'In Taiwan, convenience stores are almost everywhere, and most are open 24 hours a day. In busy neighborhoods, you can walk just a few minutes and spot another one. They aren’t just for snacks and drinks—you can ship parcels, pick up online orders, pay bills, print homework, buy concert or train tickets, and even print photos. Many also have restrooms and seating areas, so whenever you need a break or a quick errand on the go, a convenience store is the first place people think of.',
    },
    questions: [
      {
        'zh-TW': '從你家走到最近的便利商店，大約需要幾分鐘？',
        ko: '집에서 가장 가까운 편의점까지 걸어서 보통 몇 분 정도 걸리나요?',
        en: 'About how many minutes does it take to walk from your home to the nearest convenience store?',
      },
      {
        'zh-TW': '除了購買食物和飲料之外，你曾經在便利商店使用過哪些服務？',
        ko: '음식이나 음료를 사는 것 외에 편의점에서 이용해 본 서비스가 있나요?',
        en: 'Besides buying food and drinks, what other services have you used at a convenience store?',
      },
      {
        'zh-TW': '如果你在外面突然想上廁所，通常會去哪裡？',
        ko: '밖에 있다가 갑자기 화장실에 가고 싶어지면 보통 어디로 가나요?',
        en: 'When you are out and suddenly need a restroom, where do you usually go?',
      },
      {
        'zh-TW': '如果你忘記列印隔天要繳交的作業，而且已經很晚了，你會怎麼解決？',
        ko: '내일 내야 할 숙제를 출력하는 걸 깜빡했는데 이미 밤늦은 시간이라면, 어떻게 해결할 건가요?',
        en: 'If you forgot to print homework due tomorrow and it is already very late at night, how would you solve it?',
      },
      {
        'zh-TW': '如果便利商店可以增加一項目前沒有的服務，你最希望是什麼？',
        ko: '편의점에 지금은 없는 새로운 서비스 하나를 추가할 수 있다면, 무엇이 생기면 가장 좋겠나요?',
        en: 'If convenience stores could add one brand-new service they don’t offer yet, what would you wish for?',
      },
    ],
  },
  {
    id: 'tw-02',
    number: '02',
    culture: 'tw',
    image: './images/tw-02.jpg',
    title: {
      'zh-TW': '種類豐富的早餐店',
      ko: '메뉴가 정말 다양한 아침 식사 가게',
      en: 'Variety-Packed Breakfast Shops',
    },
    script: {
      'zh-TW':
        '在台灣，住宅區和學校附近經常有專門賣早餐的店。這些店通常很早就開始營業，學生可以在上學途中購買現做的早餐，例如蛋餅、漢堡、三明治、飯糰、蘿蔔糕、豆漿或奶茶。很多餐點還可以在點餐時依照自己的喜好調整，例如不要加醬、另外加一顆蛋，或是更換不同的配料。有些學生會在早餐店吃完再去上學，也有人會把早餐帶到學校再吃。',
      ko: '대만에서는 주택가나 학교 근처에 아침 식사만 전문으로 파는 가게가 정말 많아요. 아주 이른 아침부터 문을 열어서, 학생들이 등교하는 길에 딴빙(달걀 전병), 햄버거, 샌드위치, 주먹밥, 무떡, 두유, 밀크티 같은 갓 만든 아침을 사 먹을 수 있어요. 주문할 때 소스를 빼거나 달걀을 추가하거나 토핑을 바꾸는 등 자기 취향에 맞게 조절할 수도 있답니다. 가게에서 먹고 등교하기도 하고, 포장해서 학교에 가져가 먹기도 해요.',
      en: 'In Taiwan, neighborhoods and areas near schools are full of dedicated breakfast shops. They open very early so students can grab freshly cooked breakfast on their way to school—like egg crepes (danbing), burgers, sandwiches, rice rolls, radish cake, soy milk, or milk tea. You can easily customize orders too, like no sauce, adding an extra egg, or swapping toppings. Some students eat at the shop, while others bring their breakfast to school.',
    },
    questions: [
      {
        'zh-TW': '你平常上學日的早餐都吃什麼？',
        ko: '평소 등교하는 날 아침에는 주로 무엇을 먹나요?',
        en: 'What do you usually eat for breakfast on school days?',
      },
      {
        'zh-TW': '你的早餐通常是家人準備的、自己做的，還是在外面購買的？',
        ko: '아침 식사는 보통 가족이 준비해 주시나요, 직접 만드나요, 아니면 밖에서 사 먹나요?',
        en: 'Is your breakfast usually made by family, made by yourself, or bought outside?',
      },
      {
        'zh-TW': '如果早上起床太晚，沒有足夠的時間吃早餐，你會怎麼處理？',
        ko: '아침에 너무 늦게 일어나서 아침 먹을 시간이 부족하면 보통 어떻게 하나요?',
        en: 'If you wake up too late and don’t have enough time for breakfast, what do you do?',
      },
      {
        'zh-TW': '如果每天都必須吃同一種早餐，連續吃一個星期，你會選擇什麼？',
        ko: '일주일 동안 매일 똑같은 아침 메뉴만 먹어야 한다면 무엇을 고를 건가요?',
        en: 'If you had to eat the exact same breakfast every day for a whole week, what would you choose?',
      },
      {
        'zh-TW': '如果有一間早餐店專門為你們學校的學生設計早餐，你會建議它賣什麼？',
        ko: '여러분 학교 학생들만을 위한 아침 식사 가게가 생긴다면 어떤 메뉴를 팔았으면 좋겠나요?',
        en: 'If a breakfast shop created a menu specially for students at your school, what would you recommend it sell?',
      },
    ],
  },
  {
    id: 'tw-03',
    number: '03',
    culture: 'tw',
    image: './images/tw-03.jpg',
    title: {
      'zh-TW': '普遍的機車文化',
      ko: '일상 속의 스쿠터(오토바이) 문화',
      en: 'Everyday Scooter Culture',
    },
    script: {
      'zh-TW':
        '在台灣，機車是非常常見的交通工具。很多人會騎機車上班、買東西、吃飯或接送孩子。因為機車體積比較小，停車也比較方便，所以即使家裡有汽車，有些人出門時還是會選擇騎機車。在上下班及上下學時間，經常可以看到大量機車停在路口等紅燈。對許多台灣學生來說，從小坐在家人的機車後座，被接送上下學，也是一段很熟悉的生活經驗。',
      ko: '대만에서는 스쿠터(오토바이)가 아주 흔한 교통수단이에요. 많은 사람들이 출근하거나 장을 보고, 밥을 먹으러 가고, 아이들을 데려다줄 때 스쿠터를 타요. 크기가 작고 주차하기 편해서 집에 자동차가 있어도 스쿠터를 타고 나가는 경우가 많습니다. 출퇴근이나 등하교 시간에는 교차로 신호 대기선에 수많은 스쿠터가 모여 있는 모습을 자주 볼 수 있어요. 많은 대만 학생들에게 어릴 때 가족의 스쿠터 뒤에 타고 등하교하던 기억은 아주 친숙한 일상이에요.',
      en: 'In Taiwan, scooters are an everyday form of transportation. People ride them to work, run errands, grab meals, and drop kids off at school. Because scooters are compact and much easier to park, many people choose them even if their family owns a car. During rush hour, you often see a huge wave of scooters waiting together at traffic lights. For many Taiwanese students, riding on the back of a parent’s scooter to school is a familiar childhood memory.',
    },
    questions: [
      {
        'zh-TW': '從你家到學校通常需要使用什麼交通工具？',
        ko: '집에서 학교까지 갈 때 보통 어떤 교통수단을 이용하나요?',
        en: 'What kind of transportation do you usually use to get from home to school?',
      },
      {
        'zh-TW': '如果有人可以每天接送你上學，你會選擇讓家人接送，還是自己前往學校？',
        ko: '매일 등교할 때 데려다줄 사람이 있다면 가족 차나 오토바이를 탈 건가요, 아니면 혼자 통학하는 게 좋나요?',
        en: 'If someone could drive you to school every day, would you prefer a ride from family or commuting on your own?',
      },
      {
        'zh-TW': '你上學途中最常經過哪些地方？',
        ko: '등교하는 길에 가장 자주 지나가는 장소나 풍경은 어떤 곳인가요?',
        en: 'What places do you pass by most often on your way to school?',
      },
      {
        'zh-TW': '如果學校搬到離你家更遠的地方，你能接受花多少時間通勤？',
        ko: '만약 학교가 집에서 더 먼 곳으로 옮겨진다면, 통학 시간은 최대 몇 분까지 괜찮나요?',
        en: 'If your school moved farther away from your home, how long of a commute could you accept?',
      },
      {
        'zh-TW': '未來有能力自由選擇交通工具時，你最希望擁有汽車、機車、自行車，還是主要搭乘大眾交通工具？',
        ko: '나중에 교통수단을 자유롭게 고를 수 있다면 자동차, 스쿠터, 자전거 중 무엇을 갖고 싶나요? 아니면 대중교통을 주로 이용할 건가요?',
        en: 'In the future, when you can freely choose how to get around, would you prefer a car, scooter, bicycle, or mostly public transit?',
      },
    ],
  },
  {
    id: 'tw-04',
    number: '04',
    culture: 'tw',
    image: './images/tw-04.jpg',
    title: {
      'zh-TW': '全班一起趴著午睡',
      ko: '반 전체가 책상에 엎드려 자는 낮잠 시간',
      en: 'Class-Wide Desk Nap Time',
    },
    script: {
      'zh-TW':
        '在台灣，不少學校會在午餐結束後安排一段午休時間，讓學生在下午上課之前休息一下。因為學校通常沒有專門的睡覺空間，所以學生會直接趴在自己的書桌上睡覺。有些人會準備小枕頭或外套，讓自己睡得舒服一點。午休時，教室通常會關燈或拉上窗簾，大家必須保持安靜。即使自己不想睡覺，也不能影響正在休息的同學。',
      ko: '대만의 많은 학교에서는 점심시간이 끝난 뒤 오후 수업 전에 잠시 쉬는 낮잠 시간(오수 시간)이 있어요. 학교에 따로 자는 공간이 없기 때문에 학생들은 자기 책상에 그대로 엎드려 잡니다. 좀 더 편하게 자려고 작은 베개나 겉옷을 준비하는 학생도 많아요. 낮잠 시간에는 보통 교실 불을 끄거나 커튼을 치고 모두가 조용히 있어야 해요. 자고 싶지 않더라도 쉬고 있는 친구들을 방해해서는 안 된답니다.',
      en: 'In Taiwan, many schools schedule a midday nap period right after lunch so students can recharge before afternoon classes. Since schools don’t have separate sleeping rooms, students rest with their heads down on their desks—many even bring a small nap pillow or jacket to get cozy. The classroom lights are turned off or curtains drawn, and everyone stays quiet so even students who aren’t sleepy don’t disturb resting classmates.',
    },
    questions: [
      {
        'zh-TW': '你在學校吃完午餐後，通常會做什麼？',
        ko: '학교에서 점심을 다 먹고 나면 보통 무엇을 하나요?',
        en: 'What do you usually do after finishing lunch at school?',
      },
      {
        'zh-TW': '如果下午上課時感到非常想睡，你通常會怎麼讓自己保持清醒？',
        ko: '오후 수업 시간에 너무 졸릴 때는 보통 어떻게 잠을 깨우나요?',
        en: 'When you feel super sleepy during afternoon classes, how do you usually keep yourself awake?',
      },
      {
        'zh-TW': '如果學校提供30分鐘完全自由的午休時間，你會怎麼使用？',
        ko: '학교에서 점심 후 30분 동안 완전히 자유로운 휴식 시간을 준다면 어떻게 쓰고 싶나요?',
        en: 'If school gave you 30 completely free minutes during lunch break, how would you spend them?',
      },
      {
        'zh-TW': '如果你不想睡午覺，但身邊的同學都在睡覺，你會選擇做什麼？',
        ko: '낮잠은 자고 싶지 않은데 주변 친구들이 다 자고 있다면, 조용히 무엇을 할 건가요?',
        en: 'If you don’t feel like napping while everyone around you is asleep, what would you choose to do?',
      },
      {
        'zh-TW': '如果學校可以取消午休，讓下午提早30分鐘放學，你會支持保留午休還是提早放學？',
        ko: '낮잠 시간을 없애는 대신 오후에 30분 일찍 하교할 수 있다면, 낮잠 유지와 조기 하교 중 어느 쪽에 찬성하나요?',
        en: 'If school could cancel nap time so you get dismissed 30 minutes earlier, would you keep nap time or leave earlier?',
      },
    ],
  },
  {
    id: 'tw-05',
    number: '05',
    culture: 'tw',
    image: './images/tw-05.jpg',
    title: {
      'zh-TW': '學生自己打掃教室和校園',
      ko: '학생들이 직접 교실과 학교 청소하기',
      en: 'Students Cleaning the Classroom & Campus',
    },
    script: {
      'zh-TW':
        '在台灣，許多學校每天都會安排打掃時間，由學生負責維護校園環境。每個班級通常會被分配不同的打掃區域，除了自己的教室，也可能包括走廊、樓梯、廁所、操場附近或其他公共空間。班上的學生會分工，有人掃地、有人拖地、有人擦窗戶，也有人負責倒垃圾及資源回收。打掃不是由某一個學生單獨完成，而是全班共同負責的日常工作。',
      ko: '대만에서는 많은 학교가 매일 청소 시간을 정해 두고 학생들이 직접 학교 환경을 관리해요. 각 반마다 담당 구역이 배정되는데, 자기 교실뿐만 아니라 복도, 계단, 화장실, 운동장 주변 같은 공용 공간도 맡게 됩니다. 반 친구들끼리 역할을 나누어 쓸기, 닦기, 창문 닦기, 쓰레기 버리기와 분리수거를 함께 해요. 청소는 한 사람이 하는 일이 아니라 반 전체가 매일 같이 책임지는 일과예요.',
      en: 'In Taiwan, many schools set aside daily cleaning time where students take care of the campus together. Each class is assigned specific areas—not just their own classroom, but sometimes hallways, stairs, restrooms, or spots near the sports field. Classmates divide up tasks like sweeping, mopping, wiping windows, and taking out trash and recycling. Cleaning isn’t one person’s job—it is a daily team effort by the whole class.',
    },
    questions: [
      {
        'zh-TW': '你曾經在學校負責過哪些清潔工作？',
        ko: '학교에서 어떤 청소 구역이나 역할을 맡아 본 적이 있나요?',
        en: 'What kinds of cleaning duties have you ever been in charge of at school?',
      },
      {
        'zh-TW': '如果可以自由選擇一項打掃工作，你會選擇什麼？',
        ko: '청소 역할 중 하나를 자유롭게 고를 수 있다면 어떤 일을 고르고 싶나요?',
        en: 'If you could freely pick one cleaning job, which one would you choose?',
      },
      {
        'zh-TW': '如果和你分配到同一組的同學沒有完成自己的工作，你會怎麼處理？',
        ko: '같은 청소 조 친구가 자기 몫을 하지 않는다면 어떻게 대처할 건가요?',
        en: 'If a classmate assigned to your cleaning group doesn’t finish their part, how would you handle it?',
      },
      {
        'zh-TW': '如果學校可以聘請專業人員打掃，但因此需要減少其他校園設備的預算，你會支持這個做法嗎？',
        ko: '학교에서 전문 청소 업체를 고용하는 대신 다른 학교 시설 예산을 줄여야 한다면, 이 방법에 찬성하나요?',
        en: 'If your school could hire professional cleaners, but had to reduce the budget for other school facilities, would you support that?',
      },
      {
        'zh-TW': '除了學校以外，你平常在家裡負責哪些家事？',
        ko: '학교 밖에서, 평소 집에서는 어떤 집안일을 맡고 있나요?',
        en: 'Outside of school, what household chores do you usually help with at home?',
      },
    ],
  },
  {
    id: 'tw-06',
    number: '06',
    culture: 'tw',
    image: './images/tw-06.jpg',
    title: {
      'zh-TW': '突然不用上學的颱風假',
      ko: '갑자기 학교를 쉬는 태풍 휴교일',
      en: 'Sudden Typhoon Day Off',
    },
    script: {
      'zh-TW':
        '台灣每年都可能受到颱風影響。颱風來臨時，可能出現強風及大雨，讓通勤變得危險。因此，地方政府會根據天氣預報及實際狀況，決定是否停止上班上課。消息有時會在前一天晚上公布，所以當颱風快要接近台灣時，學生可能會不斷查看手機，和同學在群組裡討論隔天到底要不要上學。如果宣布停課，原本需要到學校的一天就會突然改變。不過，颱風假主要是為了安全，大家仍然需要依照風雨情況，避免不必要的外出。',
      ko: '대만은 매년 태풍의 영향을 받을 수 있어요. 태풍이 오면 강한 바람과 폭우 때문에 등하교가 위험해질 수 있어서, 지방 정부가 일기예보와 실제 상황을 보고 휴교 및 휴무 여부를 결정해요. 발표가 전날 밤에 나오기도 해서, 태풍이 다가오면 학생들은 계속 휴대폰을 확인하며 단톡방에서 내일 학교에 갈지 말지 이야기하곤 해요. 휴교가 결정되면 평범한 등교일이 갑자기 바뀌게 되죠. 물론 안전을 위한 휴일이라 비바람이 거셀 때는 불필요한 외출을 피해야 해요.',
      en: 'Taiwan experiences typhoons almost every year. Strong winds and heavy rain can make commuting dangerous, so local governments check weather forecasts and decide whether to suspend work and school. Announcements often come out the night before, so students constantly refresh their phones and chat in group messages wondering if school will be canceled. If a typhoon day is called, a regular school day changes overnight—though it’s meant for safety, so everyone still needs to stay indoors during severe weather.',
    },
    questions: [
      {
        'zh-TW': '你的學校曾經因為天氣或其他突發事件而臨時停課嗎？',
        ko: '여러분 학교도 날씨나 갑작스러운 일 때문에 임시 휴교를 한 적이 있나요?',
        en: 'Has your school ever been suddenly closed because of weather or another unexpected event?',
      },
      {
        'zh-TW': '如果晚上突然收到明天不用上學的通知，你接下來的第一個行動會是什麼？',
        ko: '밤에 갑자기 내일 학교에 안 가도 된다는 알림을 받으면, 가장 먼저 무엇을 할 건가요?',
        en: 'If you suddenly got a notification at night that there’s no school tomorrow, what would be your very first action?',
      },
      {
        'zh-TW': '如果學校宣布停課，但老師要求在家上網路課程，你比較希望維持原本的上課時間，還是自行安排學習進度？',
        ko: '휴교지만 집에서 온라인 수업을 해야 한다면, 원래 시간표대로 실시간 수업을 듣고 싶나요, 아니면 스스로 진도를 조절하고 싶나요?',
        en: 'If school is closed but classes move online, would you rather keep the regular class schedule or study at your own pace?',
      },
      {
        'zh-TW': '如果停課當天不能出門，你會怎麼在家度過一整天？',
        ko: '휴교일에 밖에 나갈 수 없다면 집에서 하루를 어떻게 보낼 건가요?',
        en: 'If you couldn’t go outside on a day off from school, how would you spend the whole day at home?',
      },
      {
        'zh-TW': '如果停課導致原本期待已久的校園活動取消，你最不希望被取消的是哪一種活動？',
        ko: '휴교 때문에 오랫동안 기다린 학교 행사가 취소된다면, 가장 취소되지 않았으면 하는 행사는 무엇인가요?',
        en: 'If a closure forced a long-awaited school event to be canceled, which event would you hate to lose the most?',
      },
    ],
  },
  {
    id: 'tw-07',
    number: '07',
    culture: 'tw',
    image: './images/tw-07.jpg',
    title: {
      'zh-TW': '自己選菜的自助餐便當',
      ko: '반찬을 직접 골라 담는 뷔페식 도시락',
      en: 'Pick-Your-Own Bento Buffet (Zizhucan)',
    },
    script: {
      'zh-TW':
        '在台灣，有一種很常見的餐廳叫自助餐店。店家會把許多已經煮好的料理擺在櫃台上，例如不同種類的蔬菜、肉類、雞蛋、豆腐或魚。顧客可以拿著餐盤或便當盒，挑選自己想吃的料理，再搭配白飯。店家會按照挑選的菜色、份量或重量來計算價格。即使幾個朋友一起去同一間店吃飯，每個人也可以選擇完全不同的菜色，不需要購買固定搭配的套餐。',
      ko: '대만에는 ‘쯔주찬(自助餐)’이라고 부르는 아주 흔한 식당이 있어요. 카운터에 다양한 채소 볶음, 고기, 달걀, 두부, 생선 등 미리 조리된 반찬들이 쭉 놓여 있습니다. 손님이 식판이나 도시락통을 들고 먹고 싶은 반찬만 직접 골라 담은 뒤 흰쌀밥과 함께 먹어요. 가격은 고른 반찬의 종류나 양, 무게에 따라 계산됩니다. 친구들과 같은 식당에 가도 정해진 세트 메뉴 대신 각자 완전히 다른 조합으로 먹을 수 있어서 좋아요.',
      en: 'In Taiwan, a very popular type of eatery is the buffet-style bento shop (zizhucan). Dozens of freshly cooked dishes—vegetables, meats, eggs, tofu, and fish—are lined up along a counter. Customers grab a tray or bento box, pick exactly the dishes they want, and pair them with steamed rice. Prices are calculated based on the dishes, portion size, or weight. Even when friends eat at the same shop, everyone gets their own completely custom meal instead of a fixed set.',
    },
    questions: [
      {
        'zh-TW': '你在學校吃午餐時，可以自己選擇要吃哪些食物嗎？',
        ko: '학교에서 점심을 먹을 때 먹고 싶은 음식을 직접 고를 수 있나요?',
        en: 'When you eat lunch at school, can you choose which foods you want to eat?',
      },
      {
        'zh-TW': '如果一個便當只能選擇三種配菜，你會選擇哪些食物？',
        ko: '도시락에 반찬을 딱 세 가지만 고를 수 있다면 어떤 음식들을 고르고 싶나요?',
        en: 'If you could only pick three side dishes for your bento box, which foods would you choose?',
      },
      {
        'zh-TW': '如果看到一道自己從來沒有吃過的菜，你通常會先取一點嘗試，還是只選擇熟悉的食物？',
        ko: '한 번도 먹어 본 적 없는 요리가 보이면 조금이라도 도전해 보나요, 아니면 익숙한 음식만 고르나요?',
        en: 'When you see a dish you have never tried before, do you take a little to taste it or stick to familiar foods?',
      },
      {
        'zh-TW': '如果自選便當比固定搭配的便當稍微貴一點，你會願意多付錢自己選菜嗎？',
        ko: '반찬을 직접 고르는 도시락이 정해진 세트 도시락보다 조금 더 비싸다면, 돈을 더 내고 직접 고를 건가요?',
        en: 'If a pick-your-own bento costs slightly more than a fixed bento set, would you pay extra to choose your own dishes?',
      },
      {
        'zh-TW': '如果學校讓學生投票決定下週的午餐菜單，你最希望哪一道料理獲選？',
        ko: '학교에서 다음 주 점심 메뉴를 학생 투표로 정한다면, 어떤 요리가 뽑히기를 가장 바라나요?',
        en: 'If your school let students vote on next week’s lunch menu, what dish would you hope wins?',
      },
    ],
  },
];

export function getTopicById(id: string | null): Topic | undefined {
  if (!id) return undefined;
  return TOPICS.find((t) => t.id === id);
}

export function getTopicsByCulture(culture: 'tw' | 'kr'): Topic[] {
  return TOPICS.filter((t) => t.culture === culture);
}

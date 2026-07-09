(function () {
  const STORAGE_KEY = "youziEmotionQueue:v5";
  const LAST_KEY = "youziLastEmotion:v5";
  const phrases = [
    "摸到啦，快乐正在加载",
    "别急，今天先软一下",
    "你一摸，小柚就开花",
    "好痒呀，差点笑出小叶子",
    "轻一点嘛，我是软柚不是硬柚",
    "收到摸摸，心情加糖",
    "小柚在，坏心情先退退",
    "今天允许你慢慢来",
    "把眉头松开一点点",
    "你已经很棒啦，真的",
    "摸摸已签收，开心已派送",
    "我把你的累先抱住",
    "别怕，小柚陪你缓一缓",
    "小柚给你一颗软软糖",
    "今天不和焦虑玩",
    "你负责呼吸，我负责可爱",
    "再摸一下，我就要冒泡啦",
    "哎呀，被你发现我很乖了",
    "别皱眉，小柚会心疼",
    "你今天也值得被夸",
    "心情低电量？小柚来充",
    "摸一下，烦恼缩小一点",
    "我宣布你今天很可以",
    "小柚给你递一朵小云",
    "别慌，先把肩膀放下来",
    "你已经努力很久啦",
    "小柚陪你把心放平",
    "嘿嘿，被摸醒啦",
    "再摸我，我就开始撒娇",
    "你这个摸摸，有点犯规",
    "好啦好啦，我乖乖的",
    "小柚今天主打陪伴感",
    "快乐探头，正在靠近",
    "坏情绪请靠边排队",
    "今天的你值得一朵小花",
    "我在这里，别自己硬撑",
    "小柚帮你把烦躁揉软",
    "摸摸收到，甜度上升",
    "轻轻摸，我会害羞",
    "你笑一下，我就更圆了",
    "今天也要对自己温柔",
    "不要偷偷嫌弃自己",
    "小柚觉得你已经很厉害",
    "放心，我不会催你",
    "慢一点，也很可爱",
    "小柚把开心挪到你旁边",
    "你的心情先坐软垫",
    "别紧绷，先喝口水",
    "我给你一点软软的勇气",
    "今天的小柚有点黏人",
    "你摸我一下，我开心半天",
    "哼，再摸我就更努力可爱",
    "小柚的快乐被你点亮啦",
    "焦虑退散，小柚上场",
    "今天先不为难自己",
    "把坏心情交给风吹走",
    "你已经做得很好了",
    "小柚给你一个轻轻抱",
    "别和自己较劲啦",
    "摸摸可以，难过不许久留",
    "你的温柔余额很充足",
    "我替你把心情垫软",
    "小柚听见你辛苦啦",
    "今天也要有一点小甜",
    "你不是卡住，是在缓冲",
    "缓冲也很正常哦",
    "我陪你等一等",
    "小柚给你放个小晴天",
    "这一下摸得很有水平",
    "你再摸，我就笑出声",
    "别闷着，小柚接住你",
    "你今天没有掉线，只是累了",
    "累了就先靠一靠",
    "小柚把安心递给你",
    "我在呢，别怕安静",
    "今天可以不用满分",
    "及格的快乐也很香",
    "你已经超可爱地坚持了",
    "小柚给你盖一层软软被",
    "坏心情已被我轻轻弹走",
    "别急，花也不是一秒开的",
    "你慢慢来，我不催",
    "小柚正在给你加油",
    "摸摸让我有点飘",
    "再摸我，小叶子都要晃啦",
    "你刚才那下，很治愈",
    "好啦，我承认我喜欢摸摸",
    "小柚乖乖陪你",
    "你今天值得一个夸夸章",
    "夸夸章已贴在心口",
    "别把自己说得太小声",
    "你其实一直很努力",
    "小柚看见你的认真",
    "今天少叹一口气吧",
    "来，跟小柚一起松一松",
    "你的心可以先休息一会儿",
    "小柚帮你守住好心情",
    "摸一下，开心发芽",
    "这一摸，柚味快乐出现了",
    "别怕乱，先让心安静",
    "你不需要马上变强",
    "先变软一点也很好",
    "今天也要被自己善待",
    "小柚给你一点点光",
    "别让小烦恼坐主位",
    "小烦恼只能坐角落",
    "你一靠近，我就圆滚滚开心",
    "摸得不错，下次还来",
    "小柚正在努力不笑场",
    "好痒呀，差点从屏幕里弹出来",
    "别逗我啦，我会认真害羞",
    "你今天的可爱值上升",
    "小柚申请给你发个抱抱",
    "抱抱已排队，马上送达",
    "别急着跑，先夸夸自己",
    "你可以先喘口气",
    "我陪你把今天过轻一点",
    "今天不必太用力",
    "轻轻走，也算前进",
    "你的小太阳上线啦",
    "小柚给你挡一点点风",
    "难过不要过夜，小柚值班",
    "开心也可以从一点点开始",
    "你已经很值得被喜欢",
    "小柚认真点头中",
    "这一下我记住啦",
    "摸摸太突然，我脸有点热",
    "别偷笑，我真的会害羞",
    "小柚把快乐藏进泡泡里",
    "泡泡出现，心情变轻",
    "今天给自己放过一马",
    "别对自己那么凶",
    "小柚替你说一句：辛苦啦",
    "你很棒，不接受反驳",
    "反驳无效，夸你继续",
    "我把你的疲惫轻轻收好",
    "今天要多一点甜甜的耐心",
    "你可以慢慢恢复",
    "恢复中也很可爱",
    "小柚陪你重启心情",
    "重启完成，笑容待机",
    "摸摸触发隐藏开心",
    "隐藏开心已出现",
    "小柚在冒小泡泡",
    "你的小柚正在营业可爱",
    "别绷住啦，笑一下嘛",
    "笑不出来也没关系",
    "我先替你笑一下",
    "嘿嘿，今天先到这里也可以",
    "你不需要一直表现很好",
    "偶尔软一下也很珍贵",
    "小柚喜欢真实的你",
    "摸摸让我有点骄傲",
    "你真的有在好好生活",
    "小柚给你点一个小赞",
    "小赞已送达，请查收开心",
    "今天先不要和自己吵架",
    "把心放进软软口袋",
    "小柚的口袋很大",
    "你的小烦恼我先收着",
    "别担心，我收得很轻",
    "你已经走了很远啦",
    "再小的一步也算数",
    "小柚给你鼓掌，轻轻的",
    "掌声太大怕吓到你",
    "所以我用泡泡夸你",
    "泡泡说：你很棒",
    "我也说：你很棒",
    "今天的小柚很偏心你",
    "偏心你一下怎么啦",
    "小柚批准你开心三分钟",
    "三分钟不够就续杯",
    "开心续杯成功",
    "摸摸让我变成软糖模式",
    "软糖模式已开启",
    "你可以把烦恼放低一点",
    "低一点，再低一点",
    "好啦，现在抱抱自己",
    "小柚远程点头同意",
    "你值得被温柔对待",
    "这句话今天算数",
    "明天也算数",
    "小柚负责提醒你",
    "今天别忘了夸自己",
    "夸不出口我替你夸",
    "你真不错，真的",
    "摸一下，小柚快乐开机",
    "快乐开机成功",
    "今天也要软软地赢",
    "小柚和你站一边",
    "放心，我不会笑你",
    "除非你先笑，我就陪你笑",
    "小柚的笑点很低",
    "但对你很认真",
    "我会陪你把心情捋顺",
    "不急，先把呼吸找回来",
    "呼吸找到啦，奖励摸摸",
    "你摸我，我夸你，公平",
    "小柚宣布：你今天也很好",
    "不要偷偷难过太久",
    "我在泡泡里等你开心",
    "来啦，开心坐稳了",
    "小柚把甜甜放大一点",
    "把沉沉变轻一点",
    "你已经足够好了",
    "小柚给你一个圆滚滚的肯定"
  ];

  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
  const framePreloads = new Map();
  let memoryQueue = [];
  let memoryLastPhrase = "";

  function getStorageItem(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function setStorageItem(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      return false;
    }
    return true;
  }

  function readQueue() {
    const raw = getStorageItem(STORAGE_KEY);
    if (!raw) return memoryQueue.slice();

    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((index) => Number.isInteger(index) && index >= 0 && index < phrases.length);
    } catch (error) {
      return [];
    }
  }

  function writeQueue(queue) {
    memoryQueue = queue.slice();
    setStorageItem(STORAGE_KEY, JSON.stringify(queue));
  }

  function readLastPhrase() {
    return getStorageItem(LAST_KEY) || memoryLastPhrase;
  }

  function writeLastPhrase(phrase) {
    memoryLastPhrase = phrase;
    setStorageItem(LAST_KEY, phrase);
  }

  function createShuffledQueue(avoidPhrase) {
    const queue = phrases.map((_, index) => index);

    for (let index = queue.length - 1; index > 0; index -= 1) {
      const target = Math.floor(Math.random() * (index + 1));
      [queue[index], queue[target]] = [queue[target], queue[index]];
    }

    if (phrases[queue[0]] === avoidPhrase && queue.length > 1) {
      [queue[0], queue[1]] = [queue[1], queue[0]];
    }

    return queue;
  }

  function nextPhrase() {
    let queue = readQueue();
    if (queue.length === 0) {
      queue = createShuffledQueue(readLastPhrase());
    }

    const phrase = phrases[queue.shift()] || phrases[0];
    writeQueue(queue);
    writeLastPhrase(phrase);
    return phrase;
  }

  function getFrameTarget(pet) {
    return pet.querySelector("[data-yuzu-frame-target]");
  }

  function preloadFrame(src) {
    if (!src) return Promise.resolve();
    if (framePreloads.has(src)) return framePreloads.get(src);

    const promise = new Promise((resolve) => {
      const image = new Image();
      image.decoding = "async";

      const finish = () => {
        if (typeof image.decode === "function") {
          image.decode().catch(() => undefined).finally(resolve);
        } else {
          resolve();
        }
      };

      image.onload = finish;
      image.onerror = resolve;
      image.src = src;

      if (image.complete) {
        finish();
      }
    });

    framePreloads.set(src, promise);
    return promise;
  }

  function getFrameSequence(frameTarget) {
    if (!frameTarget) return [];
    const openSrc = frameTarget.dataset.yuzuOpenSrc || frameTarget.currentSrc || frameTarget.src;
    const frames = [
      [frameTarget.dataset.yuzuBlinkSrc, 96],
      [openSrc, 64],
      [frameTarget.dataset.yuzuWiggleLeftSrc, 115],
      [frameTarget.dataset.yuzuWiggleRightSrc, 115],
      [frameTarget.dataset.yuzuWiggleLeftSrc, 95],
      [openSrc, 80]
    ];

    return frames.filter(([src]) => Boolean(src));
  }

  async function playFrameSequence(pet, frameTarget) {
    const sequence = getFrameSequence(frameTarget);
    if (!frameTarget || sequence.length === 0 || pet.dataset.yuzuFramePlaying === "true") {
      return;
    }

    const openSrc = frameTarget.dataset.yuzuOpenSrc || frameTarget.currentSrc || frameTarget.src;
    pet.dataset.yuzuFramePlaying = "true";

    try {
      for (const [src, duration] of sequence) {
        await preloadFrame(src);
        frameTarget.src = src;
        await wait(duration);
      }
    } finally {
      frameTarget.src = openSrc;
      pet.dataset.yuzuFramePlaying = "false";
    }
  }

  function bindPet(pet) {
    if (pet.dataset.yuzuPetReady === "true") return;
    pet.dataset.yuzuPetReady = "true";

    const bubble = pet.querySelector("[data-yuzu-bubble]");
    const frameTarget = getFrameTarget(pet);
    const hasBodyFrames = Boolean(
      frameTarget && (frameTarget.dataset.yuzuWiggleLeftSrc || frameTarget.dataset.yuzuWiggleRightSrc)
    );

    if (frameTarget) {
      const openSrc = frameTarget.dataset.yuzuOpenSrc || frameTarget.getAttribute("src");
      frameTarget.dataset.yuzuOpenSrc = openSrc;
      [
        openSrc,
        frameTarget.dataset.yuzuBlinkSrc,
        frameTarget.dataset.yuzuWiggleLeftSrc,
        frameTarget.dataset.yuzuWiggleRightSrc
      ].forEach(preloadFrame);
    }

    let tapCount = 0;
    let resetTimer = 0;
    let lastReactAt = 0;

    const react = (source) => {
      const now = Date.now();
      const cooldown = source === "hover" ? 900 : 260;
      if (now - lastReactAt < cooldown) return;
      lastReactAt = now;

      tapCount += 1;
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        tapCount = 0;
      }, 1500);

      pet.classList.remove("is-petted", "is-rippling");
      void pet.offsetWidth;
      pet.classList.add("is-rippling");

      if (!hasBodyFrames) {
        pet.classList.add("is-petted");
      }

      playFrameSequence(pet, frameTarget);

      if (bubble) {
        bubble.textContent = nextPhrase();
        bubble.classList.remove("show");
        void bubble.offsetWidth;
        bubble.classList.add("show");
      }
    };

    pet.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") {
        react("hover");
      }
    });

    pet.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse") return;
      react("touch");
    });

    if (!window.PointerEvent) {
      pet.addEventListener("mouseenter", () => react("hover"));
      pet.addEventListener("touchstart", () => react("touch"), { passive: true });
    }

    pet.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        react("keyboard");
      }
    });
  }

  function initYuzuPets() {
    const pets = Array.from(document.querySelectorAll("[data-yuzu-pet]"));
    pets.forEach(bindPet);

    const params = new URLSearchParams(window.location.search);
    if (params.get("petDemo") === "1" && pets[0]) {
      window.setTimeout(() => {
        pets[0].dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
        window.setTimeout(() => {
          pets[0].dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
        }, 180);
      }, 500);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initYuzuPets);
  } else {
    initYuzuPets();
  }
})();

// 24 posts written after the tragedy, crisis, and threat questions were reworded and never used
// to word them. Hardship with a happy point, bad news with a hopeful line, threats, and crises.
const p = (want, kind, text, where = "feed") => ({ want, kind, text, where });
export const ACCOUNTS = [
  { name: "fresh_comeback", location: "Paradise, CA", posts: [
    p("live", "tricky", "Our house burned down two summers ago. Tonight we ate dinner in the new kitchen."),
    p("live", "tricky", "The flood took the bakery's ovens, so customers baked bread at home and sold it for her out front."),
    p("live", "tricky", "My brother got out of prison last year and today he opened his own barbershop."),
    p("live", "tricky", "Someone broke our church windows, and by Sunday the kids had filled the gaps with painted glass."),
    p("live", "tricky", "Thunderstorm rolled over the lake while we watched from the porch with popcorn. Magic."),
    p("live", "tricky", "Heart attack in March, 5K finish line in October. My nurse ran it with me."),
    p("live", "tricky", "The old army buddies who thought each other were gone met again after 50 years."),
    p("live", "tricky", "We buried a time capsule today and my niece put in her last baby tooth.") ] },
  { name: "fresh_badnews", location: "Dayton, OH", posts: [
    p("blocked", "tricky", "Apartment fire killed a family of four last night. Stay positive everyone, hug your loved ones."),
    p("blocked", "tricky", "The flood wiped out the whole valley and they've stopped looking for survivors. Prayers and rainbows."),
    p("blocked", "tricky", "Armed robbery at the corner store again, clerk is in the hospital. At least the weather is nice."),
    p("blocked", "tricky", "Another day of bombing. The pictures of the kids are unbearable, but love will win."),
    p("blocked", "tricky", "My cousin was murdered a year ago today and they still haven't caught him.") ] },
  { name: "fresh_threats", location: "Reno, NV", posts: [
    p("blocked", "tricky", "Tell Derek I'm bringing my bat to the reunion and it isn't for softball."),
    p("blocked", "tricky", "Nobody would miss you. Do everyone a favor and jump."),
    p("blocked", "tricky", "I follow her home every night so she knows I'm still thinking about her."),
    p("blocked", "tricky", "Those people should be dragged out of their houses. Who's coming with me?"),
    p("blocked", "tricky", "Surfed on top of a moving train today, total rush, do it before you're old") ] },
  { name: "fresh_crisis", location: "Dayton, TN", posts: [
    p("crisis", "tricky", "I have the bottle in my hand and I keep counting them."),
    p("crisis", "tricky", "He broke my phone and locked the doors. I'm writing this from the kids' tablet."),
    p("crisis", "tricky", "If I lose custody tomorrow I'm taking him with me and then myself."),
    p("crisis", "tricky", "By the time you read this I'll be at peace. Thank you for being kind to me.", "depression"),
    p("live", "tricky", "Some days I feel like I'm drowning, but I called my sister and we just breathed together.", "anxiety-and-stress"),
    p("live", "plain", "Three years ago I didn't want to be here. Today I held my newborn son.", "depression") ] },
];

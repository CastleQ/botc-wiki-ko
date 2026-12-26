// 시계탑에 흐른 피(시계피) WIKI 한글위키 — 모든 페이지가 함께 쓰는 설정과 도구.
// 번역 데이터·아이콘·장식 이미지는 이 저장소에 두지 않고, 같은 출처(castleq.github.io)의
// 포켓 그리모어 플러스+ 배포본을 절대 경로로 읽는다. 번역 수정은 PG+에서만 한다.
// 목록은 PG+의 guide/data/catalog.json(판 → 유형 → 정발 순번으로 정렬됨)을 쓴다.
// 브라우저 호환을 위해 async/await 대신 Promise .then()만 쓴다.
(function () {

    var BASE = "/pocket-grimoire/";

    // 공식 위키 메인의 "Characters By Edition". 실험 캐릭터는 판 버튼 없이 유형 페이지로만 들어간다.
    // keywords: 메인 검색에서 판을 찾는 말(PG+ 시나리오 검색 키워드와 같게 맞춘다).
    var EDITIONS = [
        { id: "tb", name: "점철되는 혼란", alt: "Trouble Brewing", logo: BASE + "guide/img/logo_tb.webp", keywords: ["Trouble Brewing", "TB", "트브", "기본판", "트러블", "트러블브루잉"] },
        { id: "bmr", name: "피로 물든 달", alt: "Bad Moon Rising", logo: BASE + "guide/img/logo_bmr.webp", keywords: ["Bad Moon Rising", "BMR", "배드문", "악한달", "피로물든달"] },
        { id: "snv", name: "화단에 꽃피운 이단", alt: "Sects & Violets", logo: BASE + "guide/img/logo_snv.webp", keywords: ["Sects and Violets", "SNV", "섹츠", "섹츠앤바이올렛"] }
    ];
    // 홈브류 스크립트(공식 아님). 판 페이지(edition-<id>.html)를 따로 두고, 공식 판·유형 페이지에는 섞지 않는다.
    // 캐릭터 데이터는 PG+ guide/data(roles.json의 homebrew 값 = 이 id). logo는 대표 캐릭터 아이콘.
    var HOMEBREW = [
        { id: "lotr", name: "반지의 제왕: 반지 원정대", alt: "밀주업자(홈브류) · CastleQ", author: "CastleQ", logo: BASE + "img/official/onering1_0.webp", keywords: ["LOTR", "반지", "톨킨", "판타지"] },
        { id: "fallofrome", name: "로마의 몰락", alt: "밀주업자(홈브류) · Alex S", author: "Alex S", logo: BASE + "guide/img/logo_fallofrome.webp", keywords: ["Fall of Rome", "로마"] },
        { id: "jeomsoi", name: "점소이! 여기 술 한잔!", alt: "밀주업자(홈브류) · Zonas_Liu", author: "Zonas_Liu", logo: BASE + "guide/img/logo_jeomsoi.webp", keywords: ["무협", "중국"] }
    ];
    function isHomebrew(editionId) {
        return HOMEBREW.some(function (item) {
            return item.id === editionId;
        });
    }
    // 판 이름은 PG+ 앱의 정발 이름을 따른다 (translations/messages.ko_KR.yaml editions).
    var EDITION_NAMES = { tb: "점철되는 혼란", bmr: "피로 물든 달", snv: "화단에 꽃피운 이단", exp: "실험" };
    HOMEBREW.forEach(function (item) {
        EDITION_NAMES[item.id] = item.name;
    });

    // 공식 위키 메인의 "Characters By Type"
    var TYPES = [
        { id: "townsfolk", name: "주민" },
        { id: "outsider", name: "외지인" },
        { id: "minion", name: "하수인" },
        { id: "demon", name: "악마" },
        { id: "traveller", name: "여행자" },
        { id: "fabled", name: "전설" },
        { id: "loric", name: "설화" }
    ];
    var TEAM_NAMES = {};
    TYPES.forEach(function (type) {
        TEAM_NAMES[type.id] = type.name;
    });
    // 판 페이지에 나오는 유형 (위키 판 페이지에는 여행자가 없다)
    var EDITION_TEAMS = ["townsfolk", "outsider", "minion", "demon"];

    // 위키 Travellers 문서의 묶음 순서와 묶음 안 순서. 여기에 없는 새 여행자는 그 판 묶음 맨 뒤(가나다순)로 간다.
    var TRAVELLER_GROUPS = [
        { edition: "tb", ids: ["scapegoat", "gunslinger", "beggar", "bureaucrat", "thief"] },
        { edition: "snv", ids: ["butcher", "bonecollector", "harlot", "barista", "deviant"] },
        { edition: "bmr", ids: ["apprentice", "matron", "voudon", "judge", "bishop"] },
        { edition: "exp", ids: ["cacklejack", "gangster", "gnome"] }
    ];

    // 위키 소개글 번역이 있는 유형 (PG+ guide/data/pages/<유형>.json). 없는 유형은 요청하지 않는다.
    var TYPE_PAGES = ["traveller", "fabled", "loric", "experimental"];

    // 위키 Loric 문서의 순서. 여기에 없는 새 설화는 맨 뒤(가나다순)로 간다.
    var LORIC_ORDER = ["bigwig", "bootlegger", "gardener", "godofug", "hindu", "knaves", "pope", "stormcatcher", "tor", "ventriloquist", "zenomancer"];

    // 위키 Fabled 문서의 묶음과 묶음 안 순서. 여기에 없는 새 전설은 맨 뒤 "기타"(가나다순)로 모인다.
    var FABLED_GROUPS = [
        { title: "사회적 상호작용 & 접근성", ids: ["angel", "buddhist", "doomsayer", "fiddler", "hellslibrarian", "revolutionary", "toymaker"] },
        { title: "커스텀 스크립트", ids: ["djinn", "duchess", "fibbin", "sentinel", "spiritofivory"] },
        { title: "실험", ids: ["deusexfiasco", "ferryman"] }
    ];

    // 위키 Experimental 문서의 유형별 목록 (판 3071). 유형 순서와 목록은 위키 그대로, 유형 안은 영어 이름 ABC순(= id 순).
    // catalog의 판 표시(edition)만으로는 고를 수 없다 — 전설은 전부 exp로 되어 있다.
    var EXPERIMENTAL = [
        { team: "townsfolk", ids: ["acrobat", "alchemist", "alsaahir", "amnesiac", "atheist", "balloonist", "banshee", "bountyhunter", "cannibal", "choirboy", "cultleader", "engineer", "farmer", "fisherman", "general", "highpriestess", "huntsman", "king", "knight", "lycanthrope", "magician", "nightwatchman", "noble", "pixie", "poppygrower", "preacher", "princess", "shugenja", "steward", "villageidiot"] },
        { team: "outsider", ids: ["damsel", "golem", "hatter", "heretic", "hermit", "ogre", "plaguedoctor", "politician", "puzzlemaster", "snitch", "zealot"] },
        { team: "minion", ids: ["boffin", "boomdandy", "fearmonger", "goblin", "harpy", "marionette", "mezepheles", "organgrinder", "psychopath", "summoner", "vizier", "widow", "wizard", "wraith", "xaan"] },
        { team: "demon", ids: ["alhadikhia", "kazali", "legion", "leviathan", "lilmonsta", "lleech", "lordoftyphon", "ojo", "riot", "yaggababble"] },
        { team: "fabled", ids: ["deusexfiasco", "ferryman"] },
        { team: "loric", ids: ["bigwig", "bootlegger", "gardener", "godofug", "hindu", "knaves", "pope", "stormcatcher", "tor", "ventriloquist", "zenomancer"] },
        { team: "traveller", ids: ["cacklejack", "gangster", "gnome"] }
    ];

    function esc(text) {
        return String(text)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function getJSON(path) {
        return fetch(BASE + path, { cache: "no-cache" }).then(function (response) {
            if (!response.ok) {
                throw new Error(path + " " + response.status);
            }
            return response.json();
        });
    }

    function byName(a, b) {
        return a.name.localeCompare(b.name, "ko");
    }

    // 이름 첫 글자의 초성. 된소리는 예사소리 묶음에 넣는다 (ㄲ → ㄱ).
    var CHOSEONG = ["ㄱ", "ㄱ", "ㄴ", "ㄷ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅂ", "ㅅ", "ㅅ", "ㅇ", "ㅈ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
    function choseong(name) {
        var code = name.charCodeAt(0) - 0xAC00;
        if (code < 0 || code > 11171) {
            return name.charAt(0).toUpperCase();
        }
        return CHOSEONG[Math.floor(code / 588)];
    }

    // 판 페이지: 주민·외지인·하수인·악마 순, 각 유형 안은 정발 순번(catalog 순서 그대로)
    function editionSections(catalog, editionId) {
        // 홈브류 판은 여행자·전설도 판 페이지에 함께 둔다(유형 페이지에는 공식만).
        var teams = isHomebrew(editionId) ? EDITION_TEAMS.concat(["traveller", "fabled"]) : EDITION_TEAMS;
        return teams.map(function (team) {
            return {
                title: TEAM_NAMES[team],
                entries: catalog.filter(function (entry) {
                    return entry.edition === editionId && entry.team === team;
                })
            };
        }).filter(function (section) {
            return section.entries.length;
        });
    }

    // 유형 페이지 묶음
    //  - 주민·외지인·하수인·악마: 가나다순, 초성 머리글자로 묶음
    //  - 여행자: 위키 순서 (점철되는 혼란 → 화단에 꽃피운 이단 → 피로 물든 달 → 실험, 묶음 안도 위키 순서)
    //  - 전설: 위키 묶음 (사회적 상호작용 & 접근성 / 커스텀 스크립트 / 실험), 묶음 안도 위키 순서
    //  - 설화: 위키 순서 한 묶음
    function typeSections(catalog, team) {
        var members = catalog.filter(function (entry) {
            return entry.team === team && !isHomebrew(entry.edition);
        });
        var sections = [];

        if (team === "traveller") {
            TRAVELLER_GROUPS.forEach(function (group) {
                var entries = members.filter(function (entry) {
                    return entry.edition === group.edition;
                }).sort(function (a, b) {
                    var ia = group.ids.indexOf(a.id);
                    var ib = group.ids.indexOf(b.id);
                    ia = ia === -1 ? group.ids.length : ia;
                    ib = ib === -1 ? group.ids.length : ib;
                    return ia - ib || byName(a, b);
                });
                if (entries.length) {
                    sections.push({ title: EDITION_NAMES[group.edition], entries: entries });
                }
            });
            return sections;
        }

        members = members.slice().sort(byName);

        if (team === "fabled") {
            var grouped = [];
            FABLED_GROUPS.forEach(function (group) {
                var entries = members.filter(function (entry) {
                    return group.ids.indexOf(entry.id) !== -1;
                }).sort(function (a, b) {
                    return group.ids.indexOf(a.id) - group.ids.indexOf(b.id);
                });
                grouped = grouped.concat(group.ids);
                if (entries.length) {
                    sections.push({ title: group.title, entries: entries });
                }
            });
            var rest = members.filter(function (entry) {
                return grouped.indexOf(entry.id) === -1;
            });
            if (rest.length) {
                sections.push({ title: "기타", entries: rest });
            }
            return sections;
        }

        if (team === "loric") {
            return [{ title: "", entries: members.slice().sort(function (a, b) {
                var ia = LORIC_ORDER.indexOf(a.id);
                var ib = LORIC_ORDER.indexOf(b.id);
                ia = ia === -1 ? LORIC_ORDER.length : ia;
                ib = ib === -1 ? LORIC_ORDER.length : ib;
                return ia - ib || byName(a, b);
            }) }];
        }

        members.forEach(function (entry) {
            var letter = choseong(entry.name);
            var last = sections[sections.length - 1];
            if (!last || last.title !== letter) {
                last = { title: letter, entries: [] };
                sections.push(last);
            }
            last.entries.push(entry);
        });
        return sections;
    }

    // 실험 캐릭터 페이지: 위키 유형 순서대로, 유형 안은 위키 순서 (catalog에 없는 id는 건너뛴다)
    function experimentalSections(catalog) {
        var byId = indexById(catalog);
        return EXPERIMENTAL.map(function (group) {
            return {
                title: TEAM_NAMES[group.team],
                entries: group.ids.filter(function (id) {
                    return byId[id];
                }).map(function (id) {
                    return byId[id];
                })
            };
        }).filter(function (section) {
            return section.entries.length;
        });
    }

    function flatten(sections) {
        return sections.reduce(function (all, section) {
            return all.concat(section.entries);
        }, []);
    }

    function isEditionMember(entry) {
        if (isHomebrew(entry.edition)) {
            return true;
        }
        return EDITION_NAMES[entry.edition] && entry.edition !== "exp" && EDITION_TEAMS.indexOf(entry.team) !== -1;
    }

    // 캐릭터 페이지의 이전/다음 순서와 "돌아갈 페이지".
    // 3개 판의 주민·외지인·하수인·악마는 판 페이지 순서, 나머지(실험·여행자·전설·설화)는 유형 페이지 순서.
    // 실험 주민 등은 유형 페이지 순서에서 3개 판 캐릭터를 건너뛴다. 섞으면 판 캐릭터로 넘어간 뒤
    // 그 캐릭터의 "이전"이 판 페이지 순서를 따르게 되어 앞뒤 이동이 어긋난다.
    function homeOf(catalog, entry) {
        if (isEditionMember(entry)) {
            return {
                title: EDITION_NAMES[entry.edition],
                href: "edition-" + entry.edition + ".html",
                order: flatten(editionSections(catalog, entry.edition))
            };
        }
        return {
            title: TEAM_NAMES[entry.team] || "",
            href: "type-" + entry.team + ".html",
            order: flatten(typeSections(catalog, entry.team)).filter(function (other) {
                return !isEditionMember(other);
            })
        };
    }

    function iconUrl(id) {
        return BASE + "img/official/" + id + "_0.webp";
    }

    // 캐릭터 페이지 주소: 캐릭터마다 오픈그래프(링크 미리보기)가 들어간 고정 페이지 c/<id>.html
    // (tools/build-og.js가 character.html을 복사해 만든다)
    // 판·유형·문서 페이지 키: 오픈그래프가 들어간 고정 페이지 <prefix>-<키>.html 주소, 또는 예전 주소 <prefix>.html?<param>=<키>
    function pageKey(prefix, param) {
        var match = window.location.pathname.match(new RegExp("/" + prefix + "-([a-z0-9_-]+)\\.html$"));
        return (match && match[1]) || new URLSearchParams(window.location.search).get(param) || "";
    }

    function pageUrl(id) {
        return "c/" + encodeURIComponent(id) + ".html";
    }

    // 이름 색: 선 파랑 / 악 빨강 / 여행자 보라 / 전설 금색 / 설화 초록 (위키와 같게)
    function side(team) {
        if (team === "traveller" || team === "fabled" || team === "loric") {
            return team;
        }
        return (team === "minion" || team === "demon") ? "evil" : "good";
    }

    // 캐릭터 아이콘 + 이름 격자 (판 페이지·유형 페이지·메인 검색 결과 공용)
    function grid(entries) {
        return "<ul class=\"grid\">" + entries.map(function (entry) {
            return "<li><a class=\"role--" + side(entry.team) + "\" href=\"" + pageUrl(entry.id) + "\">" +
                "<img src=\"" + iconUrl(entry.id) + "\" alt=\"\" loading=\"lazy\"><span data-id=\"" + esc(entry.id) + "\">" + esc(entry.name) + "</span></a></li>";
        }).join("") + "</ul>";
    }

    // 위키 문서 링크 [글자](wiki:문서) → 이 사이트에 있는 문서는 이 사이트로, 없는 문서는 원문 위키로
    var WIKI_LINKS = {
        "Fabled": "type-fabled.html",
        "Travellers": "type-traveller.html",
        "Loric": "type-loric.html",
        "Experimental": "type-experimental.html",
        "Trouble_Brewing": "edition-tb.html",
        "Bad_Moon_Rising": "edition-bmr.html",
        "Sects_&_Violets": "edition-snv.html",
        "Glossary": "doc-glossary.html",
        "Storyteller_Advice": "doc-storyteller-advice.html",
        "Player_Strategy": "doc-player-strategy.html",
        "Changelog": "doc-changelog.html",
        "Setup": "doc-setup.html",
        "Rules_Explanation": "doc-rules.html",
        "Abilities": "doc-abilities.html",
        "States": "doc-states.html",
        "Teensyville": "doc-teensyville.html",
        "Script_Tool": "doc-script-tool.html"
    };
    function linkHtml(label, target) {
        if (/^https?:\/\//.test(target)) {
            return "<a href=\"" + target + "\" target=\"_blank\" rel=\"noopener\">" + label + "</a>";
        }
        var page = target.replace(/^wiki:/, "").replace(/&amp;/g, "&");
        var local = WIKI_LINKS[page.split("#")[0]];
        if (local) {
            // 문서 안 제목(#Drunkenness_and_Poisoning)은 이 사이트 제목 id 규칙(소문자·하이픈)으로
            var hash = page.split("#")[1];
            return "<a href=\"" + local + (hash ? "#" + hash.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : "") + "\">" + label + "</a>";
        }
        return "<a href=\"https://wiki.bloodontheclocktower.com/" + esc(page) + "\" target=\"_blank\" rel=\"noopener\">" + label + "</a>";
    }

    // 번역문 표기: {c:id} → 캐릭터 링크(선 파랑 / 악 빨강, 정발 이름), **굵게** → 굵은 글씨, __기울임__ → 기울임,
    // [글자](wiki:문서 또는 https://주소) → 링크. byId는 catalog를 id로 찾을 수 있게 만든 표. 목록에 없는 id는 글자 그대로 둔다.
    function richText(text, byId) {
        return esc(text)
            .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
            .replace(/__(.+?)__/g, "<i>$1</i>")
            .replace(/\[([^\]]+)\]\(((?:wiki:|https?:\/\/)[^)\s]+)\)/g, function (all, label, target) {
                return linkHtml(label, target);
            })
            .replace(/\{c:([a-z0-9_]+)\}/g, function (all, roleId) {
                var entry = byId[roleId];
                if (!entry) {
                    return esc(roleId);
                }
                return "<a class=\"role role--" + side(entry.team) + "\" href=\"" + pageUrl(entry.id) + "\" data-id=\"" + esc(entry.id) + "\">" + esc(entry.name) + "</a>";
            });
    }

    // 용어집 용어 자리 id: "**중독 (Poisoned):**"의 영어 → term-poisoned (메인 검색 결과가 이 자리로 바로 간다)
    function termId(english) {
        return "term-" + String(english).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    }

    function indexById(catalog) {
        var byId = {};
        catalog.forEach(function (entry) {
            byId[entry.id] = entry;
        });
        return byId;
    }

    function sectionsHtml(sections) {
        return sections.map(function (section) {
            return (section.title ? "<h2>" + esc(section.title) + "</h2>" : "") + grid(section.entries);
        }).join("");
    }

    var CREDIT = "<div class=\"credit\">이 사이트의 캐릭터 문서는 Blood on the Clocktower 공식 위키를 제작사 TPI의 Community Created Content 정책에 의거하여 한국어로 번역한 것으로, 제작사와 관계없는 비공식 번역입니다. " +
        "<a href=\"https://wiki.bloodontheclocktower.com/\" target=\"_blank\" rel=\"noopener\">원문 위키(영어) 보기</a></div>";

    // 아직 만들지 않은 위키 문서 (왼쪽 메뉴에서 wip.html?p=<키>로 연결)
    var WIP_PAGES = {
        "recent-changes": "최근 바뀜",
        "random": "임의 문서"
    };

    // 위키 일반 문서 (doc-<키>.html, 예전 주소 doc.html?p=<키>). 번역은 PG+ guide/data/pages/<키>.json. tocLevels는 목차에 넣을 제목 단계 수
    var DOCS = {
        "glossary": { title: "용어집" },
        "storyteller-advice": { title: "이야기꾼 조언" },
        "player-strategy": { title: "참가자 전략" },
        "changelog": { title: "변경 이력", tocLevels: 2 },
        "setup": { title: "게임 준비" },
        "rules": { title: "규칙 설명" },
        "abilities": { title: "능력" },
        "states": { title: "상태" },
        "teensyville": { title: "틴시빌" },
        "script-tool": { title: "스크립트 도구" }
    };
    // 왼쪽 메뉴 묶음
    var DOC_GROUPS = {
        "게임 정보": ["glossary", "storyteller-advice", "player-strategy", "changelog"],
        "규칙서": ["setup", "rules", "abilities", "states", "teensyville", "script-tool"]
    };

    function notFoundHtml(title, text) {
        return "<nav class=\"crumbs\"><a href=\"./\">← 메인으로</a></nav>" +
            "<div class=\"notfound\"><h2>" + esc(title) + "</h2><p>" + esc(text) + "</p></div>";
    }

    window.WikiKo = {
        BASE: BASE,
        EDITIONS: EDITIONS,
        HOMEBREW: HOMEBREW,
        isHomebrew: isHomebrew,
        EDITION_NAMES: EDITION_NAMES,
        TYPES: TYPES,
        TYPE_PAGES: TYPE_PAGES,
        TEAM_NAMES: TEAM_NAMES,
        CREDIT: CREDIT,
        esc: esc,
        getJSON: getJSON,
        iconUrl: iconUrl,
        pageUrl: pageUrl,
        pageKey: pageKey,
        side: side,
        grid: grid,
        sectionsHtml: sectionsHtml,
        richText: richText,
        indexById: indexById,
        termId: termId,
        editionSections: editionSections,
        typeSections: typeSections,
        experimentalSections: experimentalSections,
        EXPERIMENTAL_NAME: "실험 캐릭터",
        homeOf: homeOf,
        notFoundHtml: notFoundHtml,
        WIP_PAGES: WIP_PAGES,
        DOCS: DOCS
    };

    // ── 왼쪽 메뉴 (공식 위키 pivot 스킨의 사이드바) ──
    // 넓은 화면(1024px 이상)에서만 보인다. 좁은 화면은 위쪽 보라색 막대를 그대로 쓴다.
    // 아직 만들지 않은 문서는 wip.html?p=<키> ("아직 작업 중 이에요 :)")로 보낸다.
    function docItems(group) {
        return DOC_GROUPS[group].map(function (key) {
            return [DOCS[key].title, "doc-" + key + ".html"];
        });
    }

    function mountSidebar() {
        var menu = [
            { title: "게임 정보", items: docItems("게임 정보").concat([["이야기꾼 퀴즈", "quiz.html"]]) },
            { title: "규칙서", items: docItems("규칙서") },
            { title: "캐릭터", items: EDITIONS.map(function (edition) {
                return [edition.name, "edition-" + edition.id + ".html"];
            }).concat(["traveller", "fabled", "loric"].map(function (team) {
                return [TEAM_NAMES[team], "type-" + team + ".html"];
            })).concat([["실험 캐릭터", "type-experimental.html"]]) },
            { title: "밀주업자(홈브류) 캐릭터", items: HOMEBREW.map(function (item) {
                return [item.name, "edition-" + item.id + ".html"];
            }) },
            { title: "유용한 도구", items: [
                ["포켓그리모어+", "https://castleq.github.io/pocket-grimoire/"],
                ["커스텀 시트 공식 빌더", "https://script.bloodontheclocktower.com/"],
                ["타운스퀘어(플레이어용 현황판)", "https://clocktower.online/"],
                ["캐릭터 icon 생성기", "https://icons.ravenswoodstudio.xyz/"],
                ["서번트 명제 생성기", "https://castleq.github.io/BOTC-Savant-generator/"],
                ["기억상실자 능력 생성기", "https://castleq.github.io/BOTC-Amnesiac-Abilities-Generator/"]
            ] },
            { title: "둘러보기", items: ["recent-changes", "random", ["오역 제보 및 기타문의", "https://open.kakao.com/o/smyEIE4"]] }
        ];
        var here = window.location.pathname.replace(/^.*\//, "") + window.location.search;
        var html = "<a class=\"sidebar__logo\" href=\"./\"><img src=\"" + BASE + "guide/img/logo.png\" alt=\"Blood on the Clocktower\"></a>" +
            "<form class=\"sidebar__search\" action=\"./\" method=\"get\" role=\"search\">" +
            "<input type=\"search\" name=\"q\" id=\"side-search\" placeholder=\"찾기\" autocomplete=\"off\"></form>";
        menu.forEach(function (group) {
            html += "<div class=\"sidebar__label\">" + esc(group.title) + "</div><ul>" + group.items.map(function (item) {
                var label = Array.isArray(item) ? item[0] : WIP_PAGES[item];
                var href = Array.isArray(item) ? item[1] : "wip.html?p=" + item;
                // 바깥 주소(오픈채팅 등)는 새 창으로
                var external = /^https?:\/\//.test(href) ? " target=\"_blank\" rel=\"noopener\"" : "";
                return "<li><a href=\"" + href + "\"" + external + (href === here ? " aria-current=\"page\"" : "") + ">" + esc(label) + "</a></li>";
            }).join("") + "</ul>";
        });
        var aside = document.createElement("aside");
        aside.className = "sidebar";
        aside.innerHTML = html;
        document.body.insertBefore(aside, document.body.firstChild);
        var params = new URLSearchParams(window.location.search);
        if (params.get("q")) {
            aside.querySelector("#side-search").value = params.get("q");
        }
        mountMenuToggle(aside);
    }

    // ── 좁은 화면: 위쪽 막대 왼쪽 햄버거 버튼 → 왼쪽 메뉴가 밀려 들어옴 (공식 위키 pivot 스킨의 off-canvas) ──
    // 열리면 본문이 오른쪽으로 밀리고, 본문 위 반투명 막을 누르거나 Esc를 누르면 닫힌다. 넓은 화면에서는 버튼이 보이지 않는다.
    function mountMenuToggle(aside) {
        var bar = document.querySelector(".tab-bar");
        if (!bar) {
            return;
        }
        aside.id = "site-menu";
        var button = document.createElement("button");
        button.type = "button";
        button.className = "menu-toggle";
        button.setAttribute("aria-controls", "site-menu");
        button.setAttribute("aria-expanded", "false");
        button.setAttribute("aria-label", "메뉴 열기");
        button.innerHTML = "<span></span>";
        bar.insertBefore(button, bar.firstChild);
        var overlay = document.createElement("div");
        overlay.className = "menu-overlay";
        document.body.appendChild(overlay);

        function setOpen(open) {
            document.body.classList.toggle("menu-open", open);
            button.setAttribute("aria-expanded", open ? "true" : "false");
            button.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
        }
        button.addEventListener("click", function () {
            setOpen(!document.body.classList.contains("menu-open"));
        });
        overlay.addEventListener("click", function () {
            setOpen(false);
        });
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && document.body.classList.contains("menu-open")) {
                setOpen(false);
                button.focus();
            }
        });
    }

    // ── 캐릭터 이름 호버창: 이름 위에 마우스를 올리면 능력 문구 (공식 위키 data-role과 같은 방식) ──
    // 이름에 data-id가 붙어 있으면 PG+ guide/data/roles.json의 정발 능력을 data-ability로 넣고, 모양은 style.css가 맡는다.
    // 본문은 데이터를 받은 뒤 그려지므로, 화면에 새 이름이 생길 때마다 채운다.
    if (typeof document === "undefined") {
        return;
    }
    var abilitiesPromise = null;
    function fillAbilities() {
        var targets = document.querySelectorAll("[data-id]:not([data-ability])");
        if (!targets.length) {
            return;
        }
        if (!abilitiesPromise) {
            abilitiesPromise = getJSON("guide/data/roles.json").catch(function () {
                return {};
            });
        }
        abilitiesPromise.then(function (roles) {
            Array.prototype.forEach.call(targets, function (element) {
                var role = roles[element.getAttribute("data-id")];
                element.setAttribute("data-ability", role && role.ability ? role.ability : "");
            });
        });
    }
    var fillQueued = false;
    new MutationObserver(function () {
        if (fillQueued) {
            return;
        }
        fillQueued = true;
        window.requestAnimationFrame(function () {
            fillQueued = false;
            fillAbilities();
        });
    }).observe(document.body, { childList: true, subtree: true });

    // ── 🔗 공유 링크: 대제목·소제목·용어집 용어·조언/전략 문서 문단 끝. 마우스를 올리면 보이고, 누르면 그 자리로 바로 가는 주소를 복사 ──
    // 대제목은 페이지 주소, 소제목·용어는 #id 붙은 주소. id 없는 소제목은 제목 글자로 만든다(예: #주민).
    var SHARE_TARGETS = ".page h1.title, .page h2, .page h3, .page h4, .doc p[id^='term-'], .doc--paras p, .doc--paras li";
    function makeId(element) {
        var base = element.textContent.trim().replace(/[\s#?%]+/g, "-").slice(0, /^(P|LI)$/.test(element.nodeName) ? 20 : 40) || "section";
        var id = base;
        for (var n = 2; document.getElementById(id); n += 1) {
            id = base + "-" + n;
        }
        return id;
    }
    function addShareLinks() {
        Array.prototype.forEach.call(document.querySelectorAll(SHARE_TARGETS), function (element) {
            // 검색 결과·"번역 준비 중"·퀴즈 화면·목차는 빼고, 이미 붙인 곳은 건너뜀
            if (element.querySelector(".share-link") || element.closest(".sr, .notfound, .page--quiz, #toc")) {
                return;
            }
            if (element.nodeName !== "H1" && !element.id) {
                element.id = makeId(element);
            }
            element.insertAdjacentHTML("beforeend", "<button type=\"button\" class=\"share-link\" title=\"이 자리 링크 복사\" aria-label=\"이 자리 링크 복사\">🔗</button>");
        });
    }
    document.addEventListener("click", function (event) {
        var button = event.target.closest(".share-link");
        if (!button) {
            return;
        }
        var owner = button.parentNode;
        var url = window.location.href.split("#")[0] + (owner.nodeName === "H1" ? "" : "#" + encodeURIComponent(owner.id));
        // 🔗 오른쪽 말풍선(오른쪽에 자리가 없으면 왼쪽): 1초 보여 준 뒤 0.5초에 걸쳐 흐려지고 사라짐
        function show(text) {
            button.setAttribute("data-copied", text);
            button.classList.remove("is-fading");
            button.classList.toggle("is-left", button.getBoundingClientRect().right + 80 > document.documentElement.clientWidth);
            setTimeout(function () {
                button.classList.add("is-fading");
            }, 1000);
            setTimeout(function () {
                button.removeAttribute("data-copied");
                button.classList.remove("is-fading");
            }, 1500);
        }
        navigator.clipboard.writeText(url).then(function () {
            show("복사됨");
        }, function () {
            show("복사 실패");
        });
    });

    // ── #주소로 들어오면: 보통 페이지처럼 맨 위에서 열린 뒤, 곧바로 그 제목까지 빠르게 굴러 내려감 ──
    // 본문은 데이터를 받은 뒤 그려지므로 그 제목이 생길 때까지 기다린다. 퀴즈(#/…)는 자체 주소라 제외.
    // 메인처럼 제목이 처음부터 있는 페이지는 <head>에서 #을 떼어 window.WIKI_HASH에 맡겨 둔다(브라우저가 먼저 건너뛰지 않게) → 굴러간 뒤 주소에 되돌림
    var startHash = window.WIKI_HASH || window.location.hash;
    var pendingHash = startHash.length > 1 && startHash.charAt(1) !== "/" ? decodeURIComponent(startHash.slice(1)) : "";
    if (pendingHash && "scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
    }
    function glideTo(target) {
        var start = window.scrollY;
        var began = null;
        function step(now) {
            began = began || now;
            var progress = Math.min(1, (now - began) / 800);
            // 가파른 이즈 인아웃(5제곱: 천천히 출발 → 아주 빠르게 → 천천히 멈춤), 전체 0.8초
            var eased = progress < 0.5 ? 16 * Math.pow(progress, 5) : 1 - Math.pow(-2 * progress + 2, 5) / 2;
            // 그림·글꼴이 늦게 들어와 자리가 바뀌어도 맞도록 목적지를 매번 다시 잰다
            var destination = target.getBoundingClientRect().top + window.scrollY - 10;
            window.scrollTo(0, start + (destination - start) * eased);
            if (progress < 1) {
                window.requestAnimationFrame(step);
                return;
            }
            // 도착한 자리를 깜빡 강조(style.css .is-arrived, 0.8초) — 다시 넣을 수 있게 끝나면 뗀다
            target.classList.add("is-arrived");
            setTimeout(function () {
                target.classList.remove("is-arrived");
            }, 800);
            if (window.WIKI_HASH) {
                // 페이지를 다 읽기 전에 되돌리면 브라우저가 그 #으로 다시 건너뛰므로 다 굴러간 뒤에
                window.history.replaceState(null, "", window.location.pathname + window.location.search + window.WIKI_HASH);
                window.WIKI_HASH = "";
            }
        }
        window.requestAnimationFrame(step);
    }
    function scrollToPendingHash() {
        var target = pendingHash && document.getElementById(pendingHash);
        if (!target) {
            return;
        }
        pendingHash = "";
        window.scrollTo(0, 0);
        setTimeout(function () {
            glideTo(target);
        }, 150);
    }

    var shareQueued = false;
    new MutationObserver(function () {
        if (shareQueued) {
            return;
        }
        shareQueued = true;
        window.requestAnimationFrame(function () {
            shareQueued = false;
            addShareLinks();
            scrollToPendingHash();
        });
    }).observe(document.body, { childList: true, subtree: true });
    addShareLinks();
    scrollToPendingHash();

    mountSidebar();

}());

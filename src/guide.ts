import {
  byId,
  tr,
  t,
  lang,
  regions,
  colors,
  actions,
  rewards,
  incoming,
  perks,
  icon,
  target,
  type World,
} from './model'
import extra from './notes.json'
type Texts = Record<string, string[]>
const notes: Texts = extra
function section(title: string, html: string, style = '') {
  return html
    ? `<section class="${style}"><h3>${title}</h3>${html}</section>`
    : ''
}
const paragraph = (s: string) => (s ? '<p>' + s + '</p>' : '')
function access(w: World) {
  const access: Record<string, string> = {
    astral_reaches: t(
      'У духов есть прямой доступ. Другие способы входа включают астральную проекцию и орфический ритуал.',
      'Spirits have innate access. Others need a projection ability or another qualifying power.',
    ),
    spirit_wilds: t(
      'Прямой доступ есть у духов, гару и бастет. Бастет нужна вера свара или 20 опыта бастет.',
      'Spirits, Garou and Bastet have innate access. Bastet also need the Swara faith or 20 Bastet experience.',
    ),
    dreaming: t(
      'Вход доступен феям и Звездочётам. Другие пути — особый артефакт в снаряжении, тропа фей в державе или эффект посещения Аркадии.',
      'Fae and Stargazers have access. Other routes include an equipped Dreaming artifact, a trod in your realm or the Visited Arcadia modifier.',
    ),
    deep_umbra: t(
      'Доступ есть у магов, гару и духов, а также у последователей веры с догматом «Влияние гипнотического Змея».',
      'Mages, werewolves, spirits and followers of a faith with the Hypnotic Serpent tenet have access.',
    ),
    underworld: t(
      'Вход доступен призракам. Доступ также могут дать особая доктрина веры, постройка или способность.',
      'Wraiths have innate access. A qualifying doctrine, building or power can also grant entry.',
    ),
    zone: t(
      'Особая зона. Стандартной проверки Барьера при входе нет.',
      'A special zone. Entry skips the standard Gauntlet check.',
    ),
    penumbra:
      w.id === 'earth'
        ? t(
            'Земля добавляется при первом открытии вкладки «Умбра». Сразу становятся известны соседи, условия которых выполнены.',
            'Opening the Umbra tab adds Earth and reveals its neighbors if you meet their discovery conditions.',
          )
        : t(
            'Для Пенумбры нет общей проверки силы Барьера.',
            'Penumbra travel skips the general Gauntlet strength check.',
          ),
  }
  const gate: Record<string, string> = {
    calumn: t(
      'Нужен уровень стресса 2 или выше.',
      'Requires stress level 2 or higher.',
    ),
    digital_web: t('Войти может только маг.', 'Only mages can enter.'),
    hollow_worlds: t(
      'Нужна провинция с особой шахтой, включая шахту Чоу-Галли.',
      'Stand in a province with a special mine, including Chaw Gully.',
    ),
    summer_country: t(
      'Обязательное свойство — ками.',
      'The Kami trait is required.',
    ),
    umi: t(
      'На суше нужно находиться на побережье.',
      'If on land, you must be on the coast.',
    ),
    abyss: t(
      'Для демонов Бездна должна быть разрушена.',
      'Demons require the Abyss to be broken.',
    ),
    the_homeland_of_the_silent_striders: t(
      'Сначала нужно завершить уникальную цель Безмолвных странников.',
      'The Silent Strider objective must be completed first.',
    ),
  }
  const powers = perks[w.region]
  const under = w.region === 'underworld'
  return (
    paragraph(gate[w.id] || '') +
    paragraph(access[w.region]) +
    (powers
      ? paragraph(
          under
            ? t(
                'На суше проверяется сила Завесы.',
                'On land, Shroud strength matters.',
              )
            : t(
                'На суше проверяется сила Барьера.',
                'On land, Gauntlet strength matters.',
              ),
        ) +
        '<details><summary>' +
        t('Способности и цена входа', 'Powers and entry cost') +
        '</summary>' +
        paragraph(
          t(
            'Подойдёт одна из способностей или эффект «Орфический поход».',
            'Any one of these powers or the Orphic Sojourn modifier can grant access.',
          ),
        ) +
        paragraph([...new Set(powers.map(tr))].join(' · ')) +
        paragraph(
          t(
            'Базовая цена выхода с Земли — 5 золота за уровень преграды. Для фера берётся половина уровня с округлением вверх в гнозисе. Модификаторы меняют цену. Феи и обладатели некоторых способностей освобождены от платы. Внутри Умбры повторной платы за переход нет. Обычно экспедиция возвращает вас в исходный мир.',
            'Base cost from Earth is 5 gold per barrier level. Fera pay half the level in Gnosis, rounded up. Modifiers can change this cost. Fae and certain powers waive the fee. Travel within the Umbra is not charged again. Expeditions normally return you to the starting realm.',
          ),
        ) +
        paragraph(
          t(
            'До разрушения Бездны демонам нужен «Шаг за завесу» или «Шагая сквозь». Для энтомос вход закрыт при силе преграды 0, для остальных — при 10.',
            'Until the Abyss breaks, demons need Step Between or Step Beyond the Veil. Entry is blocked at strength 0 for Entomos and 10 for others.',
          ),
        ) +
        '</details>'
      : '')
  )
}
function links(w: World, from: boolean) {
  const list = from
    ? incoming(w.id)
    : Object.keys(w.opens).map((id) => byId.get(id)!)
  const row = list
    .map((v) => {
      const cond = from ? v.opens[w.id] : w.opens[v.id]
      return `<button class="link" data-world="${v.id}" style="--ink:${colors[v.region]}">${tr(v.name)}${cond ? '<small> (' + tr(cond) + ')</small>' : ''}</button>`
    })
    .join('<span class="sep"> · </span>')
  return row ? '<div class="links">' + row + '</div>' : ''
}
function reason(w: World) {
  let titles: Record<string, string> = {
    earth: t(
      'Материальный мир и отправная точка исследования Умбры.',
      'The material world and the starting point for exploring the Umbra.',
    ),
    first_city: t(
      'Открывается через сюжетную цель Тал’махе’Ра.',
      'Revealed by the Tal’Mahe’Ra objective storyline.',
    ),
    yomi_wan: t(
      'На Земле выберите «Пройти Разбитое зеркало». Нужен инферналист Срединного царства в провинции со скверной Вирма, подходящей верой или религией демонов. Действие даёт тайну или свойство ведьмы.',
      'Use the Broken Mirror action on Earth as a Middle Kingdom infernalist in a province with Wyrm taint, a faith accepting demonology or a demonic religion. This grants a witch secret or trait.',
    ),
    mirror_zone: t(
      'При открытии соседних миров есть отдельный шанс 1% узнать об этой зоне.',
      'Each reveal of neighboring realms has a separate 1% chance to uncover this zone.',
    ),
    null_zone: t(
      'Помимо обычного открытия есть независимый шанс 1% при раскрытии соседних миров.',
      'In addition to normal discovery, each reveal of neighboring realms has a separate 1% chance to uncover this zone.',
    ),
    tenebrous_realm: t(
      'Шанс открытия 1% при раскрытии соседей в Грёзах.',
      'A 1% chance when revealing neighbors in the Dreaming.',
    ),
    hive_realm: t(
      'С 1999 года маги имеют шанс 1% обнаружить этот мир при открытии соседей.',
      'From 1999, mages have a 1% chance to discover this realm when revealing neighbors.',
    ),
    court_of_sokhta: t(
      'Помимо обычной разведки, мир можно открыть через ветку даров бастет.',
      'A Bastet gift can also reveal this realm.',
    ),
    pod_realm_labyrinth: t(
      'Другой способ открытия — воспользоваться Венозной лестницей.',
      'The Veinous Stair can also reveal the Labyrinth.',
    ),
  }
  if (titles[w.id]) return titles[w.id]
  if (notes[w.id]) return tr(notes[w.id])

  if (w.id.includes('homeland'))
    return t(
      'Родовые земли в Духовных дебрях. Условия племени для открытия и требования для посещения проверяются отдельно.',
      'An ancestral domain in the Spirit Wilds. Tribal discovery conditions and travel requirements are checked separately.',
    )
  if (w.tags.includes('in_yomi'))
    return t(
      'Один из миров ветви Йоми. Начните исследование с Разбитого зеркала на Земле.',
      'Part of the Yomi branch. Begin at the Broken Mirror on Earth.',
    )
  const only = Object.keys(w.opens)
  return only.length === 1
    ? t(
        'Здесь можно открыть один соседний мир.',
        'Exploring here can reveal one neighboring realm.',
      )
    : only.length
      ? t(
          'Здесь можно продолжить разведку сразу в нескольких направлениях.',
          'Expeditions here can reveal several other realms.',
        )
      : t(
          'Отсюда нельзя открыть новые соседние миры.',
          'This realm reveals no further neighbors.',
        )
}
function finds(w: World) {
  const local =
    [...new Set(w.finds.map((k) => tr(rewards[k])))].join(' · ') +
    (w.tags.includes('in_yomi') ? t(' — для акума', ' — Akuma only') : '')
  const danger = w.tags.includes('in_dangerous_umbra_location')
  let lines = local ? [local] : []
  if (w.id === 'earth')
    return paragraph(
      t(
        'Находки зависят от исследователя и уже известных миров. Открытие соседей важнее случайных наград.',
        'Discoveries depend on your explorer and known realms. Revealing neighbors takes priority over random rewards.',
      ),
    )
  if (w.tags.includes('has_umbra_ruler') && !w.id.startsWith('court_of_'))
    lines.push(
      t(
        'Экспедиция за милостью даёт 1 000 милости.',
        'A favor expedition grants 1,000 Grace.',
      ),
    )
  if (w.id.startsWith('court_of_'))
    lines.push(
      t(
        'Успешная экспедиция за милостью даёт 1 000 милости. Для планетарных дворов нужны фера веры Геи. Дары требуют доступа к планетарным дарам.',
        'A favor expedition grants 1,000 Grace. Planetary courts require a Fera of a Gaian religion for Grace. Gifts require access to planetary gifts.',
      ),
    )
  if (w.region === 'astral_reaches')
    lines.push(
      t(
        'С «Эпохой людей» можно найти осколки артефактов.',
        'Age of Man allows you to find artifact shards.',
      ),
    )
  if (!danger && !w.id.startsWith('court_of_')) {
    if (w.region === 'underworld')
      lines.push(
        t(
          'При доступе к арканоям можно начать изучение неизвестного арканоя. В периоды великих бурь часть находок недоступна.',
          'Travelers with access to Arcanoi can start studying an unknown Arcanos. Great storms restrict some discoveries.',
        ),
      )
    else if (w.region !== 'astral_reaches')
      lines.push(
        t(
          'Возможны встречи с драконом, единорогом или пегасом, если их истории ещё не начались.',
          'A dragon, unicorn or Pegasus story may begin if you have not encountered it before.',
        ),
      )
    if (w.region === 'dreaming')
      lines.push(
        t(
          'Возможен поиск знаний об искусствах фей, если персонаж может их освоить.',
          'Eligible characters can pursue knowledge of fae Arts.',
        ),
      )
  }
  if (!lines.length)
    lines.push(
      t(
        'После открытия соседей среди возможных наград есть легитимность.',
        'After neighbors are known, a treasure discovery can grant legitimacy.',
      ),
    )
  return lines.map(paragraph).join('')
}
export function card(w: World, back: boolean) {
  const tags = w.tags,
    danger = tags.includes('in_dangerous_umbra_location')
  const trap =
    tags.some(
      (k) =>
        (k.includes('trap_') && w.id !== 'calumn') ||
        k === 'in_yomi' ||
        k === 'in_malfeas',
    ) || w.id === 'abyss'
  const risk =
    (trap
      ? paragraph(
          t(
            'Исследователь может оказаться в ловушке. Для освобождения может понадобиться спасательная экспедиция.',
            'An explorer can become trapped and may need a rescue expedition.',
          ),
        )
      : '') +
    (danger
      ? paragraph(
          t(
            'В этой области ограничены взаимодействия и часть случайных находок.',
            'This area restricts interactions and some random discoveries.',
          ),
        )
      : '') +
    (w.id === 'oblivion'
      ? paragraph(
          t(
            'Действие «Покончить с жизнью в Забвении» смертельно.',
            'The action to end your life in Oblivion is fatal.',
          ),
        )
      : '')
  const title = tr(w.name)
  const activities = w.actions.map((k) => tr(actions[k])).join(' · ')
  const note = ['tempest', 'sea_of_shadow', 'stormwall'].includes(w.id)
    ? t(
        'С «Возвращением» игра проверяет, известно ли королевство вашей столицы. Здесь оно не открывается автоматически. Проведите разведку в Загробных мирах.',
        'With Return, the game checks for the kingdom linked to your capital but does not reveal it here. Explore the Shadowlands to uncover it.',
      )
    : w.id === 'earth' || w.id === 'hollow_worlds'
      ? t(
          'Проверка соседей Земли учитывает Полые миры даже без шахты, хотя для открытия с Земли шахта нужна. Поведение в игре не проверено.',
          'Earth’s neighbor check counts Hollow Worlds even without a mine, while revealing it from Earth requires one. The in-game effect is unverified.',
        )
      : ''
  return `<div class="bar"><button id="back" ${back ? '' : 'disabled'}>${icon('M20 12H4M10 6l-6 6 6 6')}${t('Назад', 'Back')}</button>
 <button id="locate" title="${t('Показать на карте', 'Locate on map')}">${target}</button>
 <button id="close" title="${t('Закрыть', 'Close')}">${icon('M6 6l12 12M6 18 18 6')}</button></div>
 <article style="--tone:${colors[w.region]}"><div class="eyebrow">${tr(regions[w.region])}</div><h2>${title}</h2>
 ${!lang ? '<div class="original">' + w.name[1] + '</div>' : ''}${paragraph(reason(w))}
 ${notes[w.id] && reason(w) !== tr(notes[w.id]) ? paragraph(tr(notes[w.id])) : ''}
 ${w.id === 'earth' ? section(t('С чего начать', 'Getting started'), paragraph(t('Назначьте исследователя в известный мир. Набрав 1 500 очков разведки, он предложит экспедицию. Если остались неизвестные соседи, их открытие получает приоритет. На экспедицию даётся 10 лет, перерыв между походами — месяц.', 'Station an explorer in a known realm. At 1,500 progress they offer an expedition. Unrevealed neighbors take priority. Discoveries last 10 years. Expeditions have a one-month cooldown.'))) : section(t('Где открыть', 'Discover from'), links(w, true))}
 ${section(t('Как войти', 'Entry'), access(w))}
 ${section(t('Действия', 'Activities'), paragraph(activities))}
 ${section(t('Возможные находки', 'Possible discoveries'), finds(w))}
 ${section(t('Опасности', 'Risks'), risk, 'danger')}
 ${section(t('Что открывает', 'Reveals'), links(w, false))}
 ${section(t('Особенность версии', 'Version note'), paragraph(note), 'notice')}</article>`
}

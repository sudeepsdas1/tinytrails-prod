import random, importlib, json, sys
from fits import FITS2, FITS3, EXTRA2, EXTRA3, fits

def month_of(day): return min(12, (day - 1) * 12 // 365 + 1)

def build(mod_name, seed):
    D = importlib.import_module(mod_name)
    FITS, EXTRA = (FITS2, EXTRA2) if mod_name == 'data_age2' else (FITS3, EXTRA3)
    rng = random.Random(seed)
    occ_month, occ_all, occ_topic, rows, days = {}, {}, {}, [], {}
    for day in range(1, 366):
        m = month_of(day); theme, theme_items = D.THEMES[m - 1]; dow = (day - 1) % 7 + 1; week = (day - 1) // 7 + 1
        slots = []
        if dow == 7:
            week_rows = [r for r in rows if r['week'] == week]
            words = []
            for r in week_rows:
                if r['dom'] in ('LANG', 'WORLD', 'SCI') and r['examples']: words += r['examples'].split(', ')[:2]
            words = list(dict.fromkeys(words))[:6]
            core = [r['topic'] for r in week_rows if r['dom'] in ('NUM', 'COL', 'SHAPE')]
            core = list(dict.fromkeys(core))[:4]
            story = D.STORIES[(week - 1) % len(D.STORIES)]
            slots.append(dict(dom='STORY', area='Story and values', topic=f'Story: {story}', examples='', develops='Listening, understanding stories and values', recall='Ask the child what happened in the story and how someone felt',
                act='Story time', mode='With parent', how=f'Listen to the picture story "{story}" together. At the end, ask the child one question about what happened and how a character felt.'))
            slots.append(dict(dom='REVIEW', area='Weekly review', topic='This week\'s words', examples=', '.join(words), develops='Remembering new words', recall='Show 2 of that week\'s pictures and ask the child to name them',
                act='Quick quiz', mode='Solo', how=f'A picture quiz on this week\'s words ({", ".join(words[:4])}). Every answer gets a cheer; missed words come back next week.'))
            slots.append(dict(dom='REVIEW', area='Weekly review', topic='This week\'s ' + ('numbers, colours and shapes' if mod_name == 'data_age2' else 'numbers, shapes and patterns'), examples='; '.join(core), develops='Remembering maths ideas', recall='Ask one quick question from that review',
                act='Mix and match', mode='Solo', how='Three mini rounds from this week: ' + '; '.join(core) + '.'))
            if D.TOPICS_PER_DAY == 5:
                lt = [r['topic'] for r in week_rows if r['dom'] in ('LETTERS', 'PHON')]
                lt = list(dict.fromkeys(lt))[:3]
                slots.append(dict(dom='REVIEW', area='Weekly review', topic='This week\'s letters and sounds', examples='; '.join(lt), develops='Letters and sounds', recall='Ask the child to show one letter or sound from that week',
                    act='Sound and letter show', mode='With parent', how='The child shows the grown-up what they learned this week: ' + '; '.join(lt) + '. The grown-up plays the "student".'))
            slots.append(dict(dom='TOGETHER', area='Together time', topic=f'Weekend challenge: {theme}', examples=', '.join(theme_items[:4]), develops='Connecting learning to real life',
                act='Off-screen adventure', mode='With parent', how=f'Off screen: a short walk, outing or home hunt (real things, toys and picture books) about "{theme}". Find and talk about {", ".join(theme_items[:3])}. Take a photo of your favourite find for the app gallery.'))
        else:
            used_acts = set()
            for dom in D.DAY_PLAN[dow]:
                spec = D.DOMAINS[dom]
                skills = spec['months'][m - 1]
                k = occ_month.get((dom, m), 0); occ_month[(dom, m)] = k + 1
                topic, items = skills[k % len(skills)]
                src = {'LANG': 'theme', 'WORLD': 'theme', 'SCI': 'theme', 'NUM': 'count'}.get(dom, 'objects' if dom in ('SHAPE', 'THINK', 'COL', 'SOUND', 'PHON', 'LETTERS') else 'none')
                if items: pool = items
                elif src == 'theme': pool = theme_items
                elif src == 'count': pool = D.COUNTS[m - 1]
                elif src == 'objects': pool = D.OBJECTS[m - 1]
                else: pool = D.OBJECTS[m - 1]
                g = occ_all.get(dom, 0); occ_all[dom] = g + 1
                start = g % len(pool); sel = (pool[start:] + pool[:start])[:4]
                allacts = spec['acts'] + EXTRA.get(dom, [])
                acts = [a for a in allacts if fits(FITS.get((dom, a[0]), (None, None)), topic)] or spec['acts']
                # rotate activities; avoid repeating the same activity name in one day
                need_parent = (len(slots) == len(D.DAY_PLAN[dow]) - 1 and sum(1 for x in slots if x['mode'] == 'With parent') < 2) or (len(slots) == len(D.DAY_PLAN[dow]) - 2 and sum(1 for x in slots if x['mode'] == 'With parent') == 0)
                a = None
                tk = occ_topic.get((dom, topic), 0); occ_topic[(dom, topic)] = tk + 1
                for t in range(len(acts)):
                    c = acts[(tk + t) % len(acts)]
                    if c[0] in used_acts: continue
                    if need_parent and c[1] != 'With parent': continue
                    a = c; break
                if a is None:
                    a = next((c for c in [acts[(tk + t) % len(acts)] for t in range(len(acts))] if c[0] not in used_acts), acts[tk % len(acts)])
                used_acts.add(a[0])
                how = a[2].format(topic=topic, topic_l=topic[0].lower() + topic[1:], items=', '.join(sel), item=sel[0])
                slots.append(dict(dom=dom, area=spec['name'], topic=topic, examples=', '.join(sel) if (items or src != 'none') else '',
                    develops=spec['develops'], act=a[0], mode=a[1], how=how, recall=spec['recall']))
        back = [d for d in (day - 2, day - 3) if d >= 1]
        rev_pool = [(d, r) for d in back for r in days[d]] if back else []
        rng.shuffle(rev_pool)
        for i, s in enumerate(slots, 1):
            # revision: a random topic from 2 or 3 days back
            back = [d for d in (day - 2, day - 3) if d >= 1]
            if not back:
                rev = 'Warm-up: hello song and the child\'s name game (revision starts on day 3)'
                revday = ''
                revsrc = {}
            else:
                rd, r = rev_pool[(i - 1) % len(rev_pool)]
                rec = r.get('recall') or 'Ask one quick question about it'
                rev = f'Day {rd}: {r["topic"]} - {rec[0].lower() + rec[1:]}'
                revday = rd
                revsrc = dict(rev_slot=r['slot'], rev_topic=r['topic'], rev_dom=r['dom'], rev_area=r['area'], rev_examples=r['examples'], rev_act=r['act'], rev_recall=rec)
            row = dict(day=day, week=week, dow=dow, theme=theme, month=m, slot=i, revision=rev, revday=revday, minutes=1 + D.TOPIC_MIN, **revsrc, **s)
            rows.append(row)
        days[day] = [r for r in rows if r['day'] == day and r['dom'] not in ('TOGETHER',)]
    return rows

if __name__ == '__main__':
    for name, seed in (('data_age2', 2), ('data_age3', 3)):
        rows = build(name, seed)
        json.dump(rows, open(f'{name}.json', 'w'), indent=0)
        from collections import Counter
        print(name, len(rows), 'rows;', Counter(r['mode'] for r in rows), 'min/day', sum(r['minutes'] for r in rows if r['day'] == 10))
        for r in rows[:4] + [x for x in rows if x['day'] == 100]: print(' ', r['day'], r['slot'], '|', r['revision'][:70], '|', r['area'], '|', r['topic'], '|', r['act'], '|', r['mode'])

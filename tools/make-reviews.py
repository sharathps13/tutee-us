"""Writes the reviews row (one drifting row of seven reviews) into tools/usa.tpl.html. Avatars are the illustrated
characters the user supplied (cut from their 32-avatar grid into assets/img/reviews/av-*.webp). Google reviews are copied word for word; the other three were supplied by
Tutee Connect. Run: python3 tools/make-reviews.py"""
import pathlib, re, html
root = pathlib.Path(__file__).resolve().parent.parent
tpl = root / 'tools/usa.tpl.html'

R = {
 'gautham': dict(n='Gautham A Nair', r='University of Washington, USA', g=True, q="Had a great experience with Tutee Connect while applying to the University of Washington, USA. The whole process was smooth and well-managed. Gayathri helped set the right direction, Kanishka handled the processing efficiently, and Rojashree’s visa guidance was super helpful. Mr. Sasi Kumar ensured everything was done properly, and Mr. Manikandan was always responsive and supportive. Overall, a very reliable team. Definitely recommend."),
 'asha': dict(n='Asha Subramaniyan', r='Working professional, study abroad', g=True, q="My overall abroad study experience with Tutee Connect was truly excellent. As a working professional, I couldn’t devote much time to the process, but Tutee Connect took care of everything—right from LORs, SOPs, and college selection to applications and more. My process coordinator, Karthikeyan, handled every step smoothly and guided me through all the details. The visa stage was particularly challenging due to the ongoing pause, but my visa counselor, Roja Shree, shouldered all the responsibility. She helped me secure the slot, guided me through mock sessions, and ensured last-minute document preparation was flawless. Overall, the service from Tutee Connect was absolutely worth it and exceeded my expectations."),
 'sudha': dict(n='Sudha Jayaprakasam', r='Parent', g=True, q="Sincere thanks to Mr. Manikandan, Mr. Sasikumar &amp; Ms. Roja Shree of TC for their continued support and guidance throughout the process for my daughter, especially the guidance through application process was crucial. Their politeness &amp; patience are really appreciable. Thank you, TC."),
 'dinesh': dict(n='Dinesh Varshan', r='Student, USA', g=True, q="I’m incredibly grateful to Tutee Connect for their exceptional guidance throughout my journey to study in the U.S. From selecting the right university to preparing my visa documents and interviews, their support was thorough, professional, and genuinely caring. Thanks to their help, I’ve successfully secured admission and my visa. Highly recommend them to any student aiming to study abroad!"),
 'akash': dict(n='Akash', r='MS in Artificial Intelligence, USA', g=False, q="One thing I really liked about Tutee Connect was that their guidance went beyond just choosing a university. They explained the application process, career opportunities, visa preparation and accommodation options. Their personalised approach made planning my higher education in the USA feel much more manageable."),
 'sneha': dict(n='Sneha', r='MS in Data Science, USA', g=False, q="I had a lot of questions about STEM programmes and career opportunities in the USA. Tutee Connect helped me understand the different options based on my interests and future plans. The team was very approachable, and I really appreciated the personal attention they gave me during the counselling process."),
 'murali': dict(n='Murali Krishnan', r='US Student Visa – Parent Testimonial', g=False, q="I’m extremely happy that my son received his US student visa for higher studies at a reputed American institution. Despite his complicated profile, the Tutee Connect team put in a lot of effort to make this possible. I sincerely appreciate their dedication and professional support. My heartfelt thanks to the entire team."),
}
ROW1 = ['gautham', 'akash', 'asha', 'sneha', 'dinesh', 'murali', 'sudha']
ROW2 = ['dinesh', 'sudha', 'akash', 'murali', 'gautham', 'sneha', 'asha']
TONES = ['', 'rv--navy', '', 'rv--crimson', '', 'rv--navy', '']

# illustrated avatars (original flat busts, 64×64): bg, skin, hair colour, hair style, shirt, extras
AV = {
 'gautham': ('#dde8f4', '#b9794c', '#1d1612', 'short', '#13304d', ''),
 'akash':   ('#fde7d4', '#c98c5c', '#2a1d15', 'quiff', '#b82436', ''),
 'dinesh':  ('#e2f0e6', '#a96f45', '#191310', 'short', '#2c7650', 'beard'),
 'sneha':   ('#f6dfe4', '#c88b5f', '#22160f', 'long', '#e58a4e', ''),
 'asha':    ('#e4e6f6', '#b87c52', '#1b120c', 'bob', '#13304d', 'glasses'),
 'sudha':   ('#fbe9d6', '#b4764b', '#3b2f2a', 'bun', '#8a2432', 'bindi'),
 'murali':  ('#e6ece8', '#a86e46', '#d2d2d2', 'side', '#2f4f6f', 'glasses moustache'),
}
def avatar(k):
    bg, skin, hair, style, shirt, extra = AV[k]
    p = []
    p.append(f'<circle cx="32" cy="32" r="32" fill="{bg}"/>')
    if style == 'long': p.append(f'<path d="M17 30c0-13 6-20 15-20s15 7 15 20v20c-4 3-26 3-30 0z" fill="{hair}"/>')
    if style == 'bob': p.append(f'<path d="M18 30c0-12 6-19 14-19s14 7 14 19v10c-3 3-25 3-28 0z" fill="{hair}"/>')
    if style == 'bun': p.append(f'<circle cx="32" cy="10.5" r="6" fill="{hair}"/>')
    p.append(f'<path d="M9 64c2-12 11-18 23-18s21 6 23 18z" fill="{shirt}"/>')
    p.append(f'<path d="M26 47l6 7 6-7" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.6" stroke-linejoin="round"/>')
    p.append(f'<rect x="27.5" y="36" width="9" height="11" rx="3" fill="{skin}" style="filter:brightness(.88)"/>')
    p.append(f'<circle cx="20.6" cy="29.5" r="2.6" fill="{skin}"/><circle cx="43.4" cy="29.5" r="2.6" fill="{skin}"/>')
    p.append(f'<ellipse cx="32" cy="28" rx="11.2" ry="13" fill="{skin}"/>')
    hairs = {
     'short': f'<path d="M20.6 27c-1-10 4.6-15.6 11.6-15.6 7.4 0 12.6 5 11.4 15.6-1.6-5-5.2-7.6-11.6-7.6-6.4 0-9.8 2.6-11.4 7.6z" fill="{hair}"/>',
     'quiff': f'<path d="M20.6 27c-1.4-11 4-17 12-17.4 4.6-.2 7.4 1.6 9 4 2.6 2.4 3 7 2 13.4-1.4-5.2-4.6-7.4-10.6-7.4-6.6 0-10.6 2.4-12.4 7.4z" fill="{hair}"/>',
     'side':  f'<path d="M20.8 27.4c-.8-9.4 4.2-14.6 11.4-14.6 7.4 0 12.2 4.8 11 14.6-1.2-4.4-3.4-6.6-7-7.6-4.6 1.6-10.8 2.2-15.4 7.6z" fill="{hair}"/>',
     'long':  f'<path d="M20.6 26c.4-9.6 5.4-14.4 11.6-14.4 7 0 11.6 5 11.6 14.4-4.4-3.4-9.4-5.6-14-9.4-2 4-5 7.2-9.2 9.4z" fill="{hair}"/>',
     'bob':   f'<path d="M20.6 26.4c.4-9.8 5.4-14.6 11.6-14.6 6.8 0 11.4 4.8 11.6 14.6-5.4-1.4-10.6-4.6-13-8.4-2.4 3.8-5.8 7-10.2 8.4z" fill="{hair}"/>',
     'bun':   f'<path d="M20.8 27c.2-9.8 5.2-15 11.2-15s11 5.2 11.2 15c-2.2-4.6-6.4-7.6-11.2-7.6s-9 3-11.2 7.6z" fill="{hair}"/><path d="M32 12.4v7" stroke="rgba(0,0,0,.18)" stroke-width="1"/>',
    }
    p.append(hairs[style])
    p.append('<circle cx="27.6" cy="29.2" r="1.35" fill="#24170f"/><circle cx="36.4" cy="29.2" r="1.35" fill="#24170f"/>')
    p.append('<path d="M26 26.2q1.6-1.1 3.2 0M34.8 26.2q1.6-1.1 3.2 0" fill="none" stroke="rgba(36,23,15,.6)" stroke-width="1" stroke-linecap="round"/>')
    p.append('<path d="M28.6 34.4q3.4 2.6 6.8 0" fill="none" stroke="#6e3524" stroke-width="1.4" stroke-linecap="round"/>')
    p.append('<circle cx="24.6" cy="32.6" r="1.8" fill="#e8806a" opacity=".22"/><circle cx="39.4" cy="32.6" r="1.8" fill="#e8806a" opacity=".22"/>')
    if 'beard' in extra: p.append(f'<path d="M21.4 31c.6 7 5 10.6 10.6 10.6S42 38 42.6 31c-1.6 3-4 4.4-5.6 4.6-1.4-1.4-3.2-1.6-5-1.6s-3.6.2-5 1.6c-1.6-.2-4-1.6-5.6-4.6z" fill="{hair}" opacity=".9"/>')
    if 'moustache' in extra: p.append('<path d="M28 33.2c1.4-1 2.8-1 4 .2 1.2-1.2 2.6-1.2 4-.2-1.2 1-2.8 1.2-4 .4-1.2.8-2.8.6-4-.4z" fill="#bdbdbd"/>')
    if 'glasses' in extra: p.append('<g fill="none" stroke="#2b2b2b" stroke-width="1.2"><circle cx="27.6" cy="29.2" r="3.6"/><circle cx="36.4" cy="29.2" r="3.6"/><path d="M31.2 29h1.6M24 28.6l-3 -1M40 28.6l3-1"/></g>')
    if 'bindi' in extra: p.append('<circle cx="32" cy="23.6" r="1" fill="#b82436"/>')
    return f'<symbol id="av-{k}" viewBox="0 0 64 64"><clipPath id="avc-{k}"><circle cx="32" cy="32" r="32"/></clipPath><g clip-path="url(#avc-{k})">{"".join(p)}</g></symbol>'

AVS = {k: __import__('PIL.Image', fromlist=['Image']).open(root / f'assets/img/reviews/av-{k}.webp').size for k in R}
STARS = '<p class="rv__src"><span class="rv__stars" aria-label="Rated 5 out of 5">★★★★★</span>Google review</p>'
STARS_ONLY = '<p class="rv__src"><span class="rv__stars" aria-label="Rated 5 out of 5">★★★★★</span></p>'
def card(k, tone, hidden):
    d = R[k]
    tone = (tone + (' rv--wide' if len(d['q']) > 400 else '')).strip()
    return (f'<li class="rv {tone}"{" aria-hidden=\"true\"" if hidden else ""}><span class="rv__mark" aria-hidden="true">“</span>'
            + (STARS if d['g'] else STARS_ONLY) +
            f'<blockquote>“{d["q"]}”</blockquote><div class="rv__who"><span class="rv__av rv__av--img" aria-hidden="true"><img src="assets/img/reviews/av-{k}.webp" alt="" width="{AVS[k][0]}" height="{AVS[k][1]}" loading="lazy" decoding="async"></span>'
            f'<p><strong>{d["n"]}</strong><span>{d["r"]}</span></p></div></li>')
def row(order, cls):
    items = [card(k, TONES[i % len(TONES)], False) for i, k in enumerate(order)] + [card(k, TONES[i % len(TONES)], True) for i, k in enumerate(order)]
    return f'    <div class="{cls}" data-mq><ul class="mq__track">{"".join(items)}</ul></div>\n'

sprite = '<svg class="rv__sprite" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">' + ''.join(avatar(k) for k in AV) + '</svg>'
block = '  <div class="reviews__rows">\n' + row(ROW1, 'mq') + '  </div>\n'

s = tpl.read_text()
a = s.index('  <div class="reviews__rows">'); b = s.index('</section>', a)
s = s[:a] + block + s[b:]
s = s.replace('<!-- ============ REVIEWS — real reviews published on www.tuteeconnect.com (word for word) ============ -->',
              '<!-- ============ REVIEWS — Google reviews (word for word) + testimonials supplied by Tutee Connect; avatars are illustrations (tools/make-reviews.py) ============ -->')
s = s.replace('Real words from students and parents we have guided, as published on tuteeconnect.com.', 'Real words from students and parents we have guided, including our Google reviews.')
tpl.write_text(s)
print('ok', len(block))

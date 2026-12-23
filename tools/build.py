import os, sys
ROOT = sys.argv[1]
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">'
import re
def add_jump_links(body):
    heads = re.findall(r'<section class="level">\n    <h2>(.*?)</h2>', body)
    links = []
    for i, h in enumerate(heads):
        sid = 'sec-%d' % (i + 1)
        body = body.replace('<section class="level">\n    <h2>' + h + '</h2>', '<section class="level" id="' + sid + '">\n    <h2>' + h + '</h2>', 1)
        links.append('<a href="#' + sid + '">' + re.sub(r'^\d+\.\s*', '', h) + '</a>')
    nav = '  <nav class="jump no-print" aria-label="Jump to section">' + ''.join(links) + '</nav>\n'
    return body.replace('  <section class="level"', nav + '  <section class="level"', 1)

def page(path, title, desc, body, current=None, extra_head='', og_image='/assets/og-card.png', og_type='website'):
    nav = [('/board/','Board prep'),('/nco/','NCO'),('/cyber/','Cyber'),('/journal/','Journal'),('/#play','Puzzles'),('/about/','Contact')]
    navhtml = ''.join(f'<a href="{h}"' + (' aria-current="page"' if h==current else '') + f'>{t}</a>' for h,t in nav)
    url = 'https://ssgseale.com/' + (path[:-len('index.html')] if path.endswith('index.html') else path)
    if path in ('cyber/index.html', 'nco/index.html'):
        body = add_jump_links(body)
    body = body.replace('<img class="qr"', '<img loading="lazy" decoding="async" class="qr"')
    html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="SSG Seale">
<meta property="og:url" content="{url}">
<meta property="og:image" content="https://ssgseale.com{og_image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="SSG Seale badge: a seal in a beret, with the words Board prep, NCO and cyber resources, plus daily puzzles">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1F2430">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" type="image/png" href="/assets/favicon.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
{FONTS}
<link rel="stylesheet" href="/assets/style.css">
{extra_head}
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="/"><img src="/assets/ssg-seale-plain.svg" alt="" width="40" height="40">SSG Seale</a>
    <nav class="site-nav" aria-label="Main">{navhtml}</nav>
  </div>
</header>
{body.replace('<main', '<main id="main"', 1)}
<footer class="site-footer">
  <div class="wrap"><span>Run by Shelby. A personal site, not affiliated with or endorsed by the U.S. Army.<br><small class="privacy">This site counts visits with <a href="https://www.goatcounter.com/help/privacy" rel="noopener">GoatCounter</a>: no cookies, no tracking across sites, and no personal information collected.</small></span><a href="/about/#suggest">Suggest a link</a></div>
</footer>
<script src="/assets/contact.js"></script>
<script data-goatcounter="https://bhelbee.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body>
</html>
'''
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, 'w').write(html)

# ---------- Home ----------
page('index.html', 'SSG Seale | Board prep, cyber training and daily puzzles',
 'Board prep and cyber training resource lists, plus a quick daily puzzle. Run by Shelby.', '''
<section class="wrap hero">
  <figure>
    <img src="/assets/ssg-seale-badge-600.png" alt="SSG Seale, the site mascot: a proud seal in profile wearing a beret with staff sergeant rank" width="300" height="300">
    <figcaption>SSG Seale, site mascot</figcaption>
  </figure>
  <div class="hero-copy">
    <p class="eyebrow">SSG Seale reporting</p>
    <h1>Board prep, cyber training and a daily puzzle, all in one place.</h1>
    <p class="lede">This is Shelby's site. If you asked for help studying or getting into cyber, the list you need is below. Save the link, share it, and come back each morning for a quick puzzle.</p>
    <ol class="steps">
      <li><b class="n">1</b><span><strong>Resource lists</strong> for board prep, NCOs and cyber, each with a short link</span></li>
      <li><b class="n">2</b><span><strong>Daily puzzles</strong> that reset every morning</span></li>
      <li><b class="n">3</b><span><strong>Hot Seat</strong> to practice board questions against the clock</span></li>
    </ol>
    <div class="btn-row">
      <a class="btn btn-primary" href="#links">Get the resources</a>
      <a class="btn btn-outline" href="/play/bridge/">Play today's puzzle</a>
    </div>
  </div>
</section>
<main class="wrap">
  <section id="links">
    <div class="section-head"><div><h2>Resources I share</h2><p class="muted">Each list has a short link and a QR code, so it's easy to text, print or hand out.</p></div><a class="btn btn-outline" href="/card/">Print business cards</a></div>
    <div class="grid">
      <div class="card share-card">
        <div class="body">
          <h3>Board prep</h3>
          <p class="muted">Flashcards, quick quizzes, the creeds and a library of the regs boards ask about.</p>
          <span class="shortlink" data-shortlink="/board">/board</span>
          <a href="/board/">Open the list</a>
        </div>
        <img class="qr" src="/assets/qr-board.svg" alt="QR code for the board prep list" onerror="this.remove()">
      </div>
      <div class="card share-card">
        <div class="body">
          <h3>NCO resources</h3>
          <p class="muted">Regs, NCOERs, career tools, leader reading and where to get Soldiers help.</p>
          <span class="shortlink" data-shortlink="/nco">/nco</span>
          <a href="/nco/">Open the list</a>
        </div>
        <img class="qr" src="/assets/qr-nco.svg" alt="QR code for the NCO resources list" onerror="this.remove()">
      </div>
      <div class="card share-card">
        <div class="body">
          <h3>Getting into cyber</h3>
          <p class="muted">Where to start, by level: free courses, offense and defense labs, tools, podcasts and certifications.</p>
          <span class="shortlink" data-shortlink="/cyber">/cyber</span>
          <a href="/cyber/">Open the list</a>
        </div>
        <img class="qr" src="/assets/qr-cyber.svg" alt="QR code for the cyber list" onerror="this.remove()">
      </div>
    </div>
  </section>
  <section id="play">
    <div class="section-head"><h2>Daily puzzles</h2><span class="muted">New every morning</span></div>
    <div class="today-strip"><p id="today-label" class="today-label">Today</p><div id="today" class="today-pills"></div></div>
    <div class="grid">
      <div class="card dark">
        <div class="tile-row" aria-hidden="true"><span>SUN</span><span class="gap">?</span><span>HOUSE</span></div>
        <h3>Bridge</h3>
        <p class="muted">Find the one word that links both sides. Five bridges a day.</p>
        <a class="btn btn-primary push" style="background: var(--coral); color: var(--navy); align-self: flex-start" href="/play/bridge/">Play Bridge</a>
      </div>
      <div class="card">
        <h3>Decoded</h3>
        <p class="muted">A famous quote, scrambled with a secret letter swap. Crack the code.</p>
        <a class="btn btn-outline push" style="align-self: flex-start" href="/play/decoded/">Crack today's code</a>
      </div>
      <div class="card">
        <h3>Hot Seat</h3>
        <p class="muted">Board study: five questions, 30 seconds each, with the source for every answer.</p>
        <a class="btn btn-outline push" style="align-self: flex-start" href="/play/hotseat/">Take the Hot Seat</a>
      </div>
      <div class="card">
        <h3>Crossword</h3>
        <p class="muted">Small, medium or large. Pick the one that fits your break.</p>
        <a class="btn btn-outline push" style="align-self: flex-start" href="/play/crossword/">Fill in the grid</a>
      </div>
      <div class="card">
        <h3>Tailspin</h3>
        <p class="muted">Chain trivia: each answer starts with the last letter of the one before.</p>
        <a class="btn btn-outline push" style="align-self: flex-start" href="/play/tailspin/">Start the chain</a>
      </div>
      <div class="card">
        <h3>Ice Slide</h3>
        <p class="muted">Slide SSG Seale across the ice and grab every fish in the fewest slides.</p>
        <a class="btn btn-outline push" style="align-self: flex-start" href="/play/iceslide/">Hit the ice</a>
      </div>
      <div class="card">
        <h3>Tenfold</h3>
        <p class="muted">Split the whole board into groups that each add up to 10.</p>
        <a class="btn btn-outline push" style="align-self: flex-start" href="/play/tenfold/">Make some tens</a>
      </div>
    </div>
  </section>
  <section class="callout">
    <div><h2 style="font-size: 24px">Know a resource I should add?</h2><p class="muted">Send it my way.</p></div>
    <a class="btn btn-dark" href="/about/#suggest">Suggest a link</a>
  </section>
</main>
<script>
  // Show the real domain in short links, whatever domain the site is served from.
  document.querySelectorAll('[data-shortlink]').forEach(function (el) {
    el.textContent = location.host + el.getAttribute('data-shortlink');
  });
</script>
<script src="/assets/today.js"></script>
''')

# ---------- Board ----------
def board_band(title, active, stats=True):
    tabs = [('cards','/board/#cards','Flashcards'),('quiz','/board/#quiz','Quick quiz'),('creeds','/board/creeds/','Creeds and Army Song'),('library','/board/#library','Reg library')]
    t = ''.join(f'<a href="{h}" data-tab="{k}"' + (' aria-current="page"' if k==active else '') + f'>{n}</a>' for k,h,n in tabs)
    st = '''<div class="stat-tiles" aria-label="Your progress on this device">
        <div class="stat"><b id="st-mastered">0</b><span>cards mastered</span></div>
        <div class="stat"><b id="st-deck">0</b><span>cards in deck</span></div>
        <div class="stat"><b id="st-streak">0</b><span>day streak</span></div>
      </div>''' if stats else '''<div class="qr-block no-print"><img src="/assets/qr-board.svg" alt="QR code for the board prep page" onerror="this.parentNode.remove()"><span>Scan to share</span></div>'''
    return f"""<section class="board-band">
  <div class="wrap">
    <div class="band-top">
      <div class="band-title">
        <img src="/assets/ssg-seale-badge-600.png" alt="" width="88" height="88">
        <div><p class="eyebrow">Board prep</p><h1>{title}</h1></div>
      </div>
      {st}
    </div>
    <nav class="mode-tabs no-print" aria-label="Board study modes">{t}</nav>
  </div>
</section>"""

PUBS = [
 ('ADP 6-22','Army leadership and the profession','Leadership attributes and competencies, the Army Profession, and the Army Values.'),
 ('ATP 6-22.1','Counseling, coaching and mentoring','Types of counseling, the counseling process, and DA Form 4856.'),
 ('FM 7-0','Training','How the Army trains and manages training (with ADP 7-0).'),
 ('FM 7-22','Holistic Health and Fitness (H2F)','The five readiness domains and physical training.'),
 ('TC 3-21.5','Drill and ceremonies','Commands, positions, and formations.'),
 ('AR 670-1','Wear and appearance','Uniform standards and grooming (with DA PAM 670-1).'),
 ('AR 600-20','Army command policy','Chain of command, NCO support channel, and the open door policy.'),
 ('AR 600-8-19','Enlisted promotions','How enlisted promotions and boards work.'),
 ('ADP 1','The Army',"The Army's mission, history and purpose."),
 ('TC 7-22.7','The NCO Guide','The NCO handbook, updated in 2025.'),
 ('TC 7-21.13',"The Soldier's Guide",'Revised in September 2025. Basics every Soldier should know.'),
 ('AR 623-3','Evaluation Reporting System','NCOERs and rating chains (procedures in DA PAM 623-3).'),
 ('AR 600-8-22','Military awards','Awards, decorations and how to recommend them.'),
 ('AR 600-25','Salutes, honors and courtesy','Military customs and courtesies.'),
 ('AR 600-9','Army Body Composition Program','Body composition standards, as updated by Army directives.'),
 ('FM 5-0','Planning and orders production','Troop leading procedures and the five-paragraph OPORD.'),
 ('TC 4-02.1','First aid','Tactical Combat Casualty Care basics.'),
 ('TC 3-25.26','Map reading and land navigation','Terrain features, grids, azimuths and declination.'),
]
def pub_tile(num, name, desc):
    q = 'https://www.google.com/search?q=' + ('site%3Aarmypubs.army.mil+%22' + num.replace(' ','+') + '%22')
    return f'<li class="pub-tile"><span class="pub-num">{num}</span><strong>{name}</strong><p>{desc}</p><a href="{q}" target="_blank" rel="noopener">Find it on Army Pubs</a></li>'

page('board/index.html', 'Board study | SSG Seale',
 'Board study flashcards and quick quizzes by topic, each answer tied to its regulation on Army Pubs, plus the creeds and a board-day checklist.', board_band('Board study', 'cards') + '''
<main class="wrap board-main">
  <div data-panel="cards" class="study-layout">
    <aside class="topic-list">
      <p class="label">Topics</p>
      <div id="study-topics" role="group" aria-label="Pick a topic"></div>
      <p class="note">Progress is saved on this device only.</p>
    </aside>
    <section class="study-stage" aria-label="Flashcards">
      <div class="stage-meta"><span id="fc-progress" aria-live="polite"></span><span class="kbd-hint">Press Space to flip, 1 or 2 to grade</span></div>
      <div class="track"><span id="fc-bar"></span></div>
      <div id="fc-stage" class="fc-stage">
        <button type="button" id="fc" class="fc">
          <span class="fc-top"><span id="fc-side" class="fc-side">Question</span><span id="fc-pub" class="fc-pub"></span></span>
          <span id="fc-text" class="fc-text"></span>
          <span class="fc-bottom"><span id="fc-topic"></span> · <span id="fc-hint"></span></span>
        </button>
        <p id="fc-src-row" class="fc-src" hidden><a id="fc-src" href="https://armypubs.army.mil/" target="_blank" rel="noopener"></a></p>
        <button type="button" id="fc-show" class="grade-btn show">Show answer</button>
        <div id="fc-grade" class="grade-row" hidden>
          <button type="button" id="fc-again" class="grade-btn again">Study again <kbd>1</kbd></button>
          <button type="button" id="fc-got" class="grade-btn got">Got it <kbd>2</kbd></button>
        </div>
        <p class="note">Cards you miss come back a few cards later. Questions from past Hot Seats are added automatically.</p>
      </div>
      <div id="fc-done" class="fc-done" hidden>
        <h2>Deck complete</h2>
        <p id="fc-score"></p>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="fc-unmastered">Study the ones not mastered</button>
          <button type="button" class="btn btn-outline" id="fc-restart">Start over</button>
        </div>
      </div>
    </section>
  </div>

  <section data-panel="quiz" class="quiz" hidden aria-label="Quick quiz">
    <div id="quiz-intro" class="quiz-card">
      <h2>Quick quiz</h2>
      <p class="muted">Ten multiple-choice questions from 120+ cards. Right answers count toward cards mastered.</p>
      <label class="quiz-pick">Topic <select id="quiz-topic"><option value="all">All topics</option></select></label>
      <div><button type="button" class="btn btn-primary" id="quiz-start">Start quiz</button></div>
    </div>
    <div id="quiz-play" class="quiz-card" hidden>
      <p id="quiz-num" class="muted"></p>
      <div class="track"><span id="quiz-bar"></span></div>
      <h2 id="quiz-q" class="quiz-q"></h2>
      <div id="quiz-choices" class="choices"></div>
      <div id="quiz-feedback" class="quiz-feedback" hidden>
        <p><strong id="quiz-verdict"></strong> <a id="quiz-src" href="https://armypubs.army.mil/" target="_blank" rel="noopener"></a></p>
        <button type="button" class="btn btn-dark" id="quiz-next">Next question</button>
      </div>
    </div>
    <div id="quiz-end" class="quiz-card" hidden>
      <p class="eyebrow">Your score</p>
      <p id="quiz-score" class="quiz-score"></p>
      <p id="quiz-msg" class="muted"></p>
      <div class="btn-row"><button type="button" class="btn btn-primary" id="quiz-again">Another quiz</button><a class="btn btn-outline" href="#cards">Back to flashcards</a></div>
    </div>
  </section>

  <section data-panel="library" class="library" hidden aria-labelledby="lib-title">
    <div class="section-head"><h2 id="lib-title">Reg library</h2><p class="muted">The publications most board questions come from. Regs change, so the current version on <a href="https://armypubs.army.mil/">Army Pubs</a> always wins.</p></div>
    <ul class="pub-grid">''' + ''.join(pub_tile(*p) for p in PUBS) + '''</ul>
    <div class="lib-lower">
      <div class="card">
        <h3>Board-day checklist</h3>
        <ul class="checklist">
          <li>Uniform inspected the night before, measurements checked against DA PAM 670-1</li>
          <li>Fresh haircut or grooming within standard</li>
          <li>Practice reporting in and out of the board out loud</li>
          <li>Know your chain of command and NCO support channel by name</li>
          <li>Review your Soldier Talent Profile (STP) in IPPS-A so you can answer questions about your record</li>
          <li>Arrive early, hydrated, and with a copy of any required documents</li>
        </ul>
      </div>
      <div class="card share-card no-print">
        <img class="qr" src="/assets/qr-board.svg" alt="QR code for this page" onerror="this.remove()">
        <div class="body"><h3>Share this page</h3><p class="muted">Scan the code or send <span class="shortlink" data-shortlink="/board">/board</span>. Your unit's board may focus on different topics, so ask your first-line leader for the current board packet.</p><div><button class="btn btn-outline" onclick="window.print()">Print the library</button></div></div>
      </div>
    </div>
  </section>
</main>
<script src="/board/cards.js"></script>
<script src="/play/hotseat/questions.js"></script>
<script src="/play/hotseat/schedule.js"></script>
<script src="/board/study.js"></script>
''', current='/board/')

page('board/creeds/index.html', "Soldier's Creed, NCO Creed and Army Song | SSG Seale",
 "The Soldier's Creed, the NCO Creed and the Army Song, with a memorize mode that hides words until you tap them.", board_band('Creeds and Army Song', 'creeds', stats=False) + '''
<main class="wrap board-main">
  <section class="creeds">
    <div class="creed-tabs" role="tablist" aria-label="Pick a text">
      <button type="button" role="tab" data-text="soldier">Soldier's Creed</button>
      <button type="button" role="tab" data-text="nco">NCO Creed</button>
      <button type="button" role="tab" data-text="song">Army Song</button>
    </div>
    <div class="creed-card">
      <div class="creed-head">
        <div><h2 id="cr-title"></h2><p id="cr-sub" class="creed-sub" hidden></p></div>
        <div class="seg no-print" role="group" aria-label="Memorize mode">
          <button type="button" data-mode="read">Read</button>
          <button type="button" data-mode="blanks">Some blanks</button>
          <button type="button" data-mode="first">First words</button>
        </div>
      </div>
      <div id="cr-tools" class="creed-tools no-print" hidden>
        <span class="muted" id="cr-tip"></span>
        <span class="btn-row"><button type="button" class="btn btn-outline small" id="cr-newblanks">New blanks</button><button type="button" class="btn btn-outline small" id="cr-reveal">Reveal all</button><button type="button" class="btn btn-outline small" id="cr-hide">Hide again</button></span>
      </div>
      <p id="cr-note" class="note" hidden></p>
      <div id="cr-body" class="creed-text"></div>
      <p class="note creed-source">Source: <a id="cr-src" href="https://www.army.mil/values/" target="_blank" rel="noopener"></a></p>
    </div>
  </section>
</main>
<script src="/board/creeds/texts.js"></script>
<script src="/board/creeds/creeds.js"></script>
''', current='/board/')

# ---------- Cyber ----------
page('cyber/index.html', 'Getting into cyber | SSG Seale',
 'Where to start in cyber, sorted by level: free courses, offensive and defensive labs, tools, podcasts, certifications and funding.', """
<main class="wrap" style="gap: 40px">
  <div class="page-head">
    <div style="max-width: 620px">
      <p class="eyebrow">Resource list</p>
      <h1>Getting into cyber</h1>
      <p class="muted">Start at the top and work down. Everything in the first section is free.</p>
    </div>
    <div class="qr-block no-print"><img src="/assets/qr-cyber.svg" alt="QR code for this page" onerror="this.parentNode.remove()"><div>Scan to share</div></div>
  </div>
  <section class="level">
    <h2>1. Start here (free)</h2>
    <ul class="res-list">
      <li><a href="https://tryhackme.com/">TryHackMe</a> <span class="tag">Beginner</span><p>Guided labs in your browser. Start with the free beginner learning paths.</p></li>
      <li><a href="https://overthewire.org/wargames/bandit/">OverTheWire: Bandit</a> <span class="tag">Beginner</span><p>Learn the Linux command line by solving levels over SSH.</p></li>
      <li><a href="https://picoctf.org/">picoCTF</a> <span class="tag">Beginner</span><p>Capture-the-flag puzzles from Carnegie Mellon, with a practice gym open year-round.</p></li>
      <li><a href="https://www.professormesser.com/">Professor Messer</a> <span class="tag">Beginner</span><p>Free video courses for CompTIA A+, Network+ and Security+.</p></li>
      <li><a href="https://skillsforall.com/">Cisco Skills for All</a> <span class="tag">Beginner</span><p>Free self-paced courses in networking and cybersecurity basics.</p></li>
      <li><a href="https://niccs.cisa.gov/education-training/cisa-learning">CISA Learning</a> <span class="tag">Free</span><p>Free federal cyber training, open to service members and veterans.</p></li>
    </ul>
  </section>
  <section class="level">
    <h2>2. Hands-on labs: offense</h2>
    <ul class="res-list">
      <li><a href="https://academy.hackthebox.com/">Hack The Box Academy</a> <span class="tag">Intermediate</span><p>Structured modules from fundamentals to advanced offensive and defensive topics.</p></li>
      <li><a href="https://www.hackthebox.com/">Hack The Box labs</a> <span class="tag">Intermediate</span><p>Realistic machines to break into once you have the basics.</p></li>
      <li><a href="https://portswigger.net/web-security">PortSwigger Web Security Academy</a> <span class="tag">Intermediate</span><p>Free, in-depth web hacking labs.</p></li>
      <li><a href="https://pwn.college/">pwn.college</a> <span class="tag">Intermediate</span><p>Free course from Arizona State on Linux, binaries and exploitation, with hands-on challenges.</p></li>
      <li><a href="https://academy.tcm-sec.com/">TCM Security Academy</a> <span class="tag">Intermediate</span><p>Affordable practical courses on pentesting, Active Directory and more. Some are free.</p></li>
      <li><a href="https://www.vulnhub.com/">VulnHub</a> <span class="tag">Practice</span><p>Free vulnerable virtual machines to download and attack at home.</p></li>
    </ul>
  </section>
  <section class="level">
    <h2>3. Hands-on labs: defense</h2>
    <ul class="res-list">
      <li><a href="https://cyberdefenders.org/">CyberDefenders</a> <span class="tag">Blue team</span><p>Forensics, log analysis and threat hunting labs.</p></li>
      <li><a href="https://letsdefend.io/">LetsDefend</a> <span class="tag">Blue team</span><p>Work alerts like a SOC analyst in a simulated security operations center.</p></li>
      <li><a href="https://blueteamlabs.online/">Blue Team Labs Online</a> <span class="tag">Blue team</span><p>Defensive investigations and challenges, many free.</p></li>
      <li><a href="https://www.malware-traffic-analysis.net/">Malware Traffic Analysis</a> <span class="tag">Practice</span><p>Real packet captures with exercises and answers. Great for Wireshark practice.</p></li>
      <li><a href="https://www.antisyphontraining.com/">Antisyphon Training</a> <span class="tag">Courses</span><p>Live classes with pay-what-you-can options and free webcasts.</p></li>
    </ul>
  </section>
  <section class="level">
    <h2>4. Everyday tools and references</h2>
    <ul class="res-list">
      <li><a href="https://gchq.github.io/CyberChef/">CyberChef</a> <span class="tag">Tool</span><p>Decode, convert and analyze data right in the browser.</p></li>
      <li><a href="https://attack.mitre.org/">MITRE ATT&amp;CK</a> <span class="tag">Reference</span><p>The common language for how attackers operate.</p></li>
      <li><a href="https://gtfobins.github.io/">GTFOBins</a> <span class="tag">Reference</span><p>How normal Linux programs can be abused for privilege escalation.</p></li>
      <li><a href="https://explainshell.com/">explainshell</a> <span class="tag">Tool</span><p>Paste a command and see what every part does.</p></li>
    </ul>
  </section>
  <section class="level">
    <h2>5. Listen and read</h2>
    <ul class="res-list">
      <li><a href="https://darknetdiaries.com/">Darknet Diaries</a> <span class="tag">Podcast</span><p>True stories from the dark side of the internet. A great way to get hooked.</p></li>
      <li><a href="https://isc.sans.edu/">SANS Internet Storm Center</a> <span class="tag">News</span><p>Daily handler diaries and a five-minute daily podcast on current threats.</p></li>
      <li><a href="https://krebsonsecurity.com/">Krebs on Security</a> <span class="tag">News</span><p>In-depth reporting on cybercrime.</p></li>
    </ul>
  </section>
  <section class="level">
    <h2>6. Certifications and careers</h2>
    <ul class="res-list">
      <li><a href="https://pauljerimy.com/security-certification-roadmap/">Security certification roadmap</a> <span class="tag">Planning</span><p>A visual map of cyber certifications by area and level.</p></li>
      <li><a href="https://public.cyber.mil/wid/dod8140/qualifications-matrices">DoD 8140 qualification matrices</a> <span class="tag">DoD</span><p>Which certifications qualify for which DoD cyber work roles.</p></li>
      <li><a href="https://www.cyberseek.org/pathway.html">CyberSeek career pathway</a> <span class="tag">Careers</span><p>Cyber job roles, the skills they need, and how people move between them.</p></li>
      <li><a href="https://www.armyignited.army.mil/">ArmyIgnitED</a> <span class="tag">Funding</span><p>Where Soldiers apply for Credentialing Assistance to help pay for certifications.</p></li>
      <li><a href="https://www.cool.osd.mil/army/">Army COOL</a> <span class="tag">Funding</span><p>See which certifications Credentialing Assistance covers for your MOS.</p></li>
      <li><a href="https://ivmf.syracuse.edu/programs/o2o">Onward to Opportunity</a> <span class="tag">Transition</span><p>Free IT and cyber certification training for transitioning service members.</p></li>
      <li><a href="https://skillbridge.osd.mil/">DoD SkillBridge</a> <span class="tag">Transition</span><p>Train with a civilian employer during your last months of service.</p></li>
    </ul>
  </section>
  <p class="note">Not sure where to start? <a href="/about/">Ask me</a>. I'm happy to point you in the right direction.</p>
  <p class="note no-print"><button class="btn btn-outline" onclick="window.print()">Print this list</button></p>
</main>
""", current='/cyber/')

# ---------- NCO resources ----------
page('nco/index.html', 'NCO resources | SSG Seale',
 'Go-to sites for NCOs: regs and doctrine, careers and NCOERs, leader development, and taking care of Soldiers.', """
<main class="wrap" style="gap: 40px">
  <div class="page-head">
    <div style="max-width: 620px">
      <p class="eyebrow">Resource list</p>
      <h1>NCO resources</h1>
      <p class="muted">Go-to sites for NCOs, from regs and NCOERs to taking care of Soldiers.</p>
    </div>
    <div class="qr-block no-print"><img src="/assets/qr-nco.svg" alt="QR code for this page" onerror="this.parentNode.remove()"><div>Scan to share</div></div>
  </div>
  <section class="level">
    <h2>1. Standards and doctrine</h2>
    <ul class="res-list">
      <li><a href="https://armypubs.army.mil/">Army Publishing Directorate</a> <span class="tag">Regs and forms</span><p>The official home of every regulation, pamphlet, field manual and DA form. Always check the current version here.</p></li>
      <li><a href="https://www.google.com/search?q=site%3Aarmypubs.army.mil+%22TC+7-22.7%22">TC 7-22.7, The NCO Guide</a> <span class="tag">Read this</span><p>The NCO handbook, updated in 2025. Duties, the NCO support channel, and leading Soldiers day to day.</p></li>
      <li><a href="https://atn.army.mil/">Army Training Network (ATN)</a> <span class="tag">Training</span><p>Training management help for FM 7-0, plus guides for ATIS Training, which replaced DTMS.</p></li>
      <li><a href="https://www.army.mil/call">Center for Army Lessons Learned</a> <span class="tag">Training</span><p>Handbooks and lessons from units in the field on almost every topic.</p></li>
      <li><a href="https://www.army.mil/aft/">Army Fitness Test (AFT)</a> <span class="tag">Fitness</span><p>Events, standards and scoring for the Army Fitness Test.</p></li>
    </ul>
  </section>
  <section class="level">
    <h2>2. Your Soldiers' careers</h2>
    <ul class="res-list">
      <li><a href="https://ipps-a.army.mil/">IPPS-A</a> <span class="tag">Personnel</span><p>Personnel and pay system. Soldiers review their Soldier Talent Profile (STP) here.</p></li>
      <li><a href="https://evaluations.hrc.army.mil/">Evaluation Entry System</a> <span class="tag">NCOERs</span><p>Where NCOERs are written and routed.</p></li>
      <li><a href="https://www.hrc.army.mil/">Human Resources Command</a> <span class="tag">HR</span><p>Enlisted promotions, assignments, records and the cutoff scores.</p></li>
      <li><a href="https://www.armyignited.army.mil/">ArmyIgnitED</a> <span class="tag">Education</span><p>Tuition Assistance and Credentialing Assistance requests.</p></li>
      <li><a href="https://www.cool.osd.mil/army/">Army COOL</a> <span class="tag">Credentials</span><p>Find civilian certifications that match an MOS and see what Credentialing Assistance covers.</p></li>
      <li><a href="https://myarmybenefits.us.army.mil/">My Army Benefits</a> <span class="tag">Benefits</span><p>Plain-language fact sheets on pay, education, retirement and family benefits.</p></li>
    </ul>
  </section>
  <section class="level">
    <h2>3. Leader development</h2>
    <ul class="res-list">
      <li><a href="https://www.armyupress.army.mil/Journals/NCO-Journal/">NCO Journal</a> <span class="tag">Reading</span><p>Articles written by NCOs, for NCOs, from Army University Press.</p></li>
      <li><a href="https://www.armyupress.army.mil/">Army University Press</a> <span class="tag">Reading</span><p>Military Review, professional reading and free books.</p></li>
      <li><a href="https://fromthegreennotebook.com/">From the Green Notebook</a> <span class="tag">Reading</span><p>Short, practical essays on leadership from service members.</p></li>
    </ul>
  </section>
  <section class="level">
    <h2>4. Taking care of Soldiers</h2>
    <ul class="res-list">
      <li><a href="https://www.veteranscrisisline.net/">Military and Veterans Crisis Line</a> <span class="tag">24/7</span><p>Dial 988 and press 1, or text 838255. Free and confidential.</p></li>
      <li><a href="https://www.militaryonesource.mil/">Military OneSource</a> <span class="tag">Support</span><p>Free counseling, financial coaching and family help. Call 800-342-9647.</p></li>
      <li><a href="https://www.armyemergencyrelief.org/">Army Emergency Relief</a> <span class="tag">Financial</span><p>Zero-interest loans and grants for Soldiers in a financial emergency.</p></li>
      <li><a href="https://www.armyresilience.army.mil/">Army Resilience Directorate</a> <span class="tag">Programs</span><p>SHARP, suicide prevention, substance abuse and resilience resources in one place.</p></li>
    </ul>
  </section>
  <p class="note">Links change. If one breaks or you know a good site that belongs here, <a href="/about/#suggest">let me know</a>.</p>
  <p class="note no-print"><button class="btn btn-outline" onclick="window.print()">Print this list</button></p>
</main>
""", current='/nco/')

# ---------- About ----------
page('about/index.html', 'Contact | SSG Seale', 'Get in touch with Shelby, or suggest a resource for the site.', '''
<main class="wrap contact">
  <img src="/assets/ssg-seale-badge-600.png" alt="SSG Seale badge" width="140" height="140">
  <h1>Get in touch</h1>
    <div class="contact-card" id="suggest">
    <p class="contact-email" data-contact-text>Turn on JavaScript to see my email address.</p>
    <p class="muted">Questions, or know a resource that belongs on the Board prep, NCO or Cyber list? Send it my way. For a link, include why it's useful.</p>
    <div class="btn-row"><a class="btn btn-primary" href="/about/" data-contact="Hello from ssgseale.com">Email me</a><button type="button" class="btn btn-outline" data-copy-email>Copy address</button></div>
  </div>
</main>
''', current='/about/')

# ---------- Bridge ----------
page('play/bridge/index.html', 'Bridge | Daily word puzzle | SSG Seale',
 'Find the one word that links two others. Five new bridges every day.', '''
<main class="bridge-wrap">
  <div class="bridge-top">
    <h1>Bridge</h1>
    <p id="bridge-date" class="bridge-date"></p>
  </div>
  <div id="dots" class="dots" aria-hidden="true"></div>
  <p id="progress" class="sr-only" aria-live="polite"></p>
  <section id="playing">
    <p class="bridge-help">Bridge <span id="num">1</span> of 5. Find the word that fits both.</p>
    <div class="bridge-board">
      <span class="word" id="left"></span>
      <span class="slot" id="slot" aria-label="Hidden word"></span>
      <span class="word" id="right"></span>
    </div>
    <p id="msg" class="bridge-msg" aria-live="polite"></p>
    <form id="guess-form" class="bridge-form" autocomplete="off">
      <label for="guess">Your answer (<span id="len"></span> letters)</label>
      <input id="guess" name="guess" type="text" inputmode="text" autocapitalize="characters" spellcheck="false" maxlength="12">
      <div class="bridge-buttons">
        <button type="button" id="hint" class="btn btn-outline-light">Hint</button>
        <button type="submit" class="btn btn-coral">Check</button>
      </div>
    </form>
  </section>
  <section id="finished" hidden>
    <h2>All five bridges built</h2>
    <p id="summary"></p>
    <button id="share" class="btn btn-coral">Share result</button>
  </section>
  <section class="solved">
    <p class="bridge-label">Solved today</p>
    <ol id="solved-list"></ol>
  </section>
  <details class="how">
    <summary>How to play</summary>
    <p>Each bridge has a word on each side. Find the one word that makes a new word or phrase with both: SUN + LIGHT and LIGHT + HOUSE make sunlight and lighthouse. A hint reveals one letter. Everyone gets the same five bridges each day.</p>
  </details>
</main>
<script src="/play/bridge/bridges.js"></script>
<script src="/play/bridge/schedule.js"></script>
<script src="/play/bridge/bridge.js"></script>
''', current='/#play', extra_head='<link rel="stylesheet" href="/play/bridge/bridge.css">')
page('play/hotseat/index.html', 'Hot Seat | Daily board questions | SSG Seale',
 'Five board questions a day, 30 seconds each, with the regulation behind every answer.', '''
<main class="bridge-wrap">
  <div class="bridge-top"><h1>Hot Seat</h1><p id="hs-date" class="bridge-date"></p></div>
  <div id="hs-dots" class="dots hs-dots" aria-hidden="true"></div>
  <section id="hs-start" class="hs-panel">
    <p class="bridge-help">Five board questions. 30 seconds each. Answer like the board is watching.</p>
    <button type="button" id="hs-begin" class="btn btn-coral">Take the seat</button>
  </section>
  <section id="hs-play" class="hs-panel" hidden>
    <div class="hs-meta"><span>Question <span id="hs-num">1</span> of 5</span><span id="hs-time">0:30</span></div>
    <div class="hs-track" aria-hidden="true"><span id="hs-timebar"></span></div>
    <p id="hs-q" class="hs-q"></p>
    <div id="hs-choices" class="hs-choices"></div>
    <div id="hs-feedback" class="hs-feedback" hidden aria-live="polite">
      <p id="hs-verdict" class="hs-verdict"></p>
      <p id="hs-answer"></p>
      <p class="hs-src">Source: <a id="hs-src" href="https://armypubs.army.mil/" target="_blank" rel="noopener"></a></p>
      <button type="button" id="hs-next" class="btn btn-coral">Next question</button>
    </div>
  </section>
  <section id="hs-end" class="hs-panel" hidden>
    <p class="bridge-label">Today's score</p>
    <p id="hs-score" class="hs-score"></p>
    <p id="hs-summary" class="bridge-help"></p>
    <div class="bridge-buttons"><button type="button" id="hs-share" class="btn btn-coral">Share result</button><a class="btn btn-outline-light" href="/board/">Study flashcards</a></div>
  </section>
  <details class="how"><summary>How it works</summary><p>Everyone gets the same five questions each day. Each answer cites the publication it comes from. Regs change, so the current version on Army Pubs always wins. Past questions join the Board prep flashcards.</p></details>
</main>
<script src="/play/hotseat/questions.js"></script>
<script src="/play/hotseat/schedule.js"></script>
<script src="/play/hotseat/hotseat.js"></script>
''', current='/#play', extra_head='<link rel="stylesheet" href="/play/bridge/bridge.css">')
page('play/decoded/index.html', 'Decoded | Daily cryptogram | SSG Seale',
 'A famous quote, scrambled with a secret letter swap. Crack the code. New every morning.', """
<main class="bridge-wrap dc-wrap">
  <div class="bridge-top"><h1>Decoded</h1><p id="dc-date" class="bridge-date"></p></div>
  <section id="dc-play" class="hs-panel" style="gap: 18px">
    <p class="bridge-help">Every letter in today's quote has been swapped for another one. Tap a box, then type the real letter. Small letters under each box are the code.</p>
    <div id="dc-board" class="dc-board" aria-label="Puzzle"></div>
    <p id="dc-count" class="dc-count"></p>
    <p id="dc-msg" class="bridge-msg" aria-live="polite"></p>
    <div class="dc-tools">
      <button type="button" id="dc-check" class="btn btn-outline-light">Check</button>
      <button type="button" id="dc-hint" class="btn btn-outline-light">Hint</button>
    </div>
    <div id="dc-keys" class="dc-keys" aria-label="Keyboard"></div>
  </section>
  <section id="dc-end" class="hs-panel" hidden>
    <p class="bridge-label">Today's quote</p>
    <p id="dc-quote" class="dc-quote"></p>
    <p id="dc-author" class="dc-author"></p>
    <p id="dc-stats" class="bridge-help"></p>
    <div class="bridge-buttons"><button type="button" id="dc-share" class="btn btn-coral">Share result</button><a class="btn btn-outline-light" href="/play/bridge/">Play Bridge</a></div>
  </section>
  <details class="how"><summary>How it works</summary><p>Everyone gets the same quote each day, and each code letter always stands for the same real letter. Short words like A, I and THE are good places to start. Check marks wrong letters in red. You get three hints a day, and each one fills in a letter for you.</p></details>
</main>
<script src="/play/decoded/quotes.js"></script>
<script src="/play/decoded/schedule.js"></script>
<script src="/play/decoded/decoded.js"></script>
""", current='/#play', extra_head='<link rel="stylesheet" href="/play/bridge/bridge.css"><link rel="stylesheet" href="/play/decoded/decoded.css">')

# ---------- Tailspin, Ice Slide, Tenfold, Crossword ----------
GAME_CSS = '<link rel="stylesheet" href="/play/bridge/bridge.css"><link rel="stylesheet" href="/play/shared/games.css">'
def game(slug, title, tagline, desc, body, scripts, css=GAME_CSS):
    tags = ''.join(f'<script src="{s}"></script>\n' for s in ['/play/shared/daily.js'] + scripts)
    page(f'play/{slug}/index.html', f'{title} | {tagline} | SSG Seale', desc, body + tags, current='/#play', extra_head=css)

game('tailspin', 'Tailspin', 'Daily chain trivia', 'Five trivia questions. Each answer starts with the last letter of the one before it.', """
<main class="bridge-wrap">
  <div class="bridge-top"><h1>Tailspin</h1><p id="ts-date" class="bridge-date"></p></div>
  <div id="ts-dots" class="dots" aria-hidden="true"></div>
  <section id="ts-play" class="dp-panel">
    <p class="bridge-help" style="text-align: center">Question <span id="ts-num">1</span> of 5</p>
    <h2 id="ts-q" class="ts-q"></h2>
    <div id="ts-slots" class="ts-slots" role="img"></div>
    <p id="ts-msg" class="bridge-msg" style="text-align: center" aria-live="polite"></p>
    <form id="ts-form" class="bridge-form" autocomplete="off">
      <label for="ts-guess">Your answer (<span id="ts-len"></span> letters, starts with <span id="ts-first"></span>)</label>
      <input id="ts-guess" type="text" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="20">
      <div class="bridge-buttons">
        <button type="button" id="ts-hint" class="btn btn-outline-light">Hint</button>
        <button type="submit" class="btn btn-coral">Check</button>
      </div>
    </form>
  </section>
  <section id="ts-end" class="dp-panel dp-end" hidden>
    <h2>Chain complete</h2>
    <p id="ts-summary"></p>
    <button type="button" id="ts-share" class="btn btn-coral">Share result</button>
  </section>
  <section class="solved"><p class="bridge-label">Today's chain</p><ol id="ts-chain" class="ts-chain"></ol></section>
  <details class="how"><summary>How to play</summary><p>Answer five trivia questions in a row. The last letter of each answer is the first letter of the next one, so EGYPT leads to an answer that starts with T. A hint reveals one more letter. Everyone gets the same chain each day.</p></details>
</main>
""", ['/play/tailspin/schedule.js', '/play/tailspin/tailspin.js'])

game('iceslide', 'Ice Slide', 'Daily sliding puzzle', 'Slide SSG Seale across the ice and grab every fish in as few slides as you can.', """
<main class="bridge-wrap">
  <div class="bridge-top"><h1>Ice Slide</h1><p id="is-date" class="bridge-date"></p></div>
  <section class="dp-panel">
    <p class="bridge-help">Grab all four fish. SSG Seale keeps sliding until a rock or the edge gets in the way.</p>
    <div class="is-stats"><span id="is-moves"></span><span id="is-fish"></span><span id="is-target"></span></div>
    <div id="is-grid" class="is-grid" role="img"></div>
    <p id="is-msg" class="sr-only" aria-live="polite"></p>
  </section>
  <section id="is-end" class="dp-panel dp-end" hidden>
    <h2 id="is-title"></h2>
    <p id="is-summary"></p>
    <div class="dp-row"><button type="button" id="is-share" class="btn btn-coral">Share result</button><button type="button" id="is-again" class="btn btn-outline-light">Try for fewer</button></div>
  </section>
  <div id="is-pad" class="is-pad" role="group" aria-label="Slide the seal">
    <button type="button" data-dir="up" aria-label="Slide up">&#8593;</button>
    <button type="button" data-dir="left" aria-label="Slide left">&#8592;</button>
    <button type="button" data-dir="down" aria-label="Slide down">&#8595;</button>
    <button type="button" data-dir="right" aria-label="Slide right">&#8594;</button>
  </div>
  <div class="dp-row"><button type="button" id="is-undo" class="btn btn-outline-light">Undo</button><button type="button" id="is-reset" class="btn btn-outline-light">Start over</button></div>
  <details class="how"><summary>How to play</summary><p>Swipe the ice, tap the arrows or use your arrow keys. The seal slides until a rock or the edge stops the slide, and picks up any fish along the way. Every board can be solved, and the best possible number of slides is shown up top. Weekend boards take longer.</p></details>
</main>
""", ['/play/iceslide/iceslide.js'])

game('tenfold', 'Tenfold', 'Daily number puzzle', 'Split the whole board into groups that each add up to 10. A new board every day.', """
<main class="bridge-wrap">
  <div class="bridge-top"><h1>Tenfold</h1><p id="tf-date" class="bridge-date"></p></div>
  <section class="dp-panel">
    <p class="bridge-help">Drag across touching numbers that add up to 10. Use every square.</p>
    <p id="tf-sum" class="tf-sum"></p>
    <div id="tf-grid" class="tf-grid" role="group" aria-label="Number board"></div>
    <p id="tf-msg" class="bridge-msg tf-msg" aria-live="polite"></p>
    <div id="tf-tools" class="dp-row"><button type="button" id="tf-reset" class="btn btn-outline-light">Start over</button><button type="button" id="tf-hint" class="btn btn-outline-light">Hint</button></div>
  </section>
  <section id="tf-end" class="dp-panel dp-end" hidden>
    <h2>Tens across the board</h2>
    <p id="tf-summary"></p>
    <button type="button" id="tf-share" class="btn btn-coral">Share result</button>
  </section>
  <details class="how"><summary>How to play</summary><p>Drag or tap squares that touch side to side or up and down. When they reach exactly 10, the group locks in. Making tens is easy, but leaving no strays is the trick. Tap a finished group to break it up. You get three hints a day, and any split that uses every square wins.</p></details>
</main>
""", ['/play/tenfold/tenfold.js'])

game('crossword', 'Crossword', 'Small, medium and large, daily', 'Three new crosswords every day: a small one for a coffee break, plus a medium and a large.', """
<main class="bridge-wrap cw-wrap">
  <div class="bridge-top"><h1>Crossword</h1><p id="cw-date" class="bridge-date"></p></div>
  <div id="cw-sizes" class="cw-sizes" role="group" aria-label="Crossword size"><button type="button" data-size="s">Small</button><button type="button" data-size="m">Medium</button><button type="button" data-size="l">Large</button></div>
  <div class="cw-layout">
    <div class="cw-main">
      <div id="cw-grid" class="cw-grid" role="group" aria-label="Crossword grid"></div>
      <section id="cw-play" class="cw-main">
        <div class="cw-bar"><button type="button" id="cw-prev" aria-label="Previous clue">&#8249;</button><p id="cw-clue" aria-live="polite"></p><button type="button" id="cw-next" aria-label="Next clue">&#8250;</button></div>
        <div id="cw-keys" class="dc-keys" role="group" aria-label="Keyboard"></div>
        <p id="cw-msg" class="bridge-msg tf-msg" aria-live="polite"></p>
        <div class="dp-row"><button type="button" id="cw-check" class="btn btn-outline-light">Check</button><button type="button" id="cw-hint" class="btn btn-outline-light">Reveal letter</button></div>
      </section>
      <section id="cw-end" class="dp-panel dp-end" hidden>
        <h2 id="cw-title"></h2>
        <p id="cw-summary"></p>
        <button type="button" id="cw-share" class="btn btn-coral">Share result</button>
      </section>
    </div>
    <div class="cw-clues"><section><h2>Across</h2><ol id="cw-across"></ol></section><section><h2>Down</h2><ol id="cw-down"></ol></section></div>
  </div>
  <details class="how"><summary>How to play</summary><p>Tap a square to start, and tap it again to switch between across and down. The number in brackets is the word's length. Check marks wrong letters, and Reveal letter fills one in. Each size saves on its own, and finishing any one of them keeps your streak.</p></details>
</main>
""", ['/play/crossword/schedule.js', '/play/crossword/crossword.js'],
 css='<link rel="stylesheet" href="/play/bridge/bridge.css"><link rel="stylesheet" href="/play/decoded/decoded.css"><link rel="stylesheet" href="/play/shared/games.css">')

# ---------- Handout card ----------
CARD_ITEMS = [('board','Board prep','Flashcards, quizzes, creeds'),('nco','NCO resources','Regs, careers, Soldier care'),('cyber','Getting into cyber','Free labs, tools, certs')]
def biz_card():
    qrs = ''.join(f'<div class="bc-item"><img src="/assets/qr-{k}.svg" alt="QR code for ssgseale.com/{k}"><b>/{k}</b><span>{t}</span></div>' for k,t,_ in CARD_ITEMS)
    return f'<div class="biz-card"><div class="bc-top"><img src="/assets/ssg-seale-badge-600.png" alt="" width="44" height="44"><div><strong>SSG Seale</strong><span>ssgseale.com</span></div></div><div class="bc-qrs">{qrs}</div></div>'
page('card/index.html', 'Printable handout | SSG Seale',
 'Print-ready business cards and a one-page handout with QR codes for the board prep, NCO and cyber lists.', '''
<main class="wrap card-page">
  <div class="page-head no-print">
    <div style="max-width: 620px">
      <p class="eyebrow">Hand these out</p>
      <h1>Printable handout</h1>
      <p class="muted">Print a sheet of business cards with all three QR codes. It's sized for standard 2 by 3.5 inch cards, ten to a letter page. Cut along the light lines, or print it on perforated card stock.</p>
    </div>
    <div class="btn-row"><button class="btn btn-primary" onclick="window.print()">Print 10 cards</button></div>
  </div>
  <p class="eyebrow no-print">Preview</p>
  <div class="bc-sheet">''' + ''.join(biz_card() for _ in range(10)) + '''</div>
  <p class="note no-print">Tip: in the print dialog, set margins to "Default" and scale to 100%. Each QR code opens the matching list.</p>
</main>
''', current=None)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'journal.py')).read())
print('built')

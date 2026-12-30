// All copy is taken from cherryleedesign.com (light typo fixes only).
export const site = {
  name: 'Cherry Lee',
  role: 'Art Director',
  place: 'Vancouver, Canada',
  email: 'l.cherry97@gmail.com',
  linkedin: 'https://www.linkedin.com/in/cherry-l-75b2a1119/',
  intro: 'A Graphic Designer and Art Director based in Vancouver, Canada.', // for search engines and link previews
  // The same line on the homepage photo, on two lines
  heroLine: ['A <em>Graphic Designer</em> and <em>Art Director</em>', 'based in Vancouver, Canada.'],
  // The homepage photos. Each needs its subject cut out as public/img/<name>-cut.webp, the same size as the photo
  // (versions/cutout.swift makes them), to stand in front of the name.
  // `pos` is the part of the photo to keep in view, `posPhone` the same for phones, `dim` darkens pale photos (1 is as shot)
  heroPhotos: [
    { name: 'adrien-brody-aluminum-00', pos: '50% 100%', posPhone: '59% 50%' },
    { name: 'simon-miller-00', pos: '50% 35%', posPhone: '68% 50%' },
    { name: 'field-02', pos: '50% 100%', posPhone: '71% 50%' },
    { name: 'sunglasses-hero', pos: '50% 48%', posPhone: '56% 50%', dim: 0.7 }, // photo 06 with more background above her, so the name stays readable
    { name: 'monos-00' },
    { name: 'monos-07' },
  ],
};

export const about = {
  portrait: 'about-01', // about-00 is the earlier portrait with the coffee cup
  // The first line is set larger and doubles as the page's search description
  paragraphs: [
    'Art director and designer based in Vancouver, currently at <a href="https://ca.monos.com/pages/our-story" target="_blank" rel="noopener">Monos</a>.',
    'I help brands bring the most important parts of their vision to life, whether we’re starting from the ground up or building on what’s already there. My work spans branding, print, publications, websites and marketing, and I love working closely with people to make something beautiful and impactful.',
    'Bachelor of Design in Communication Design, <a href="https://www.ecuad.ca/" target="_blank" rel="noopener">Emily Carr University of Art + Design</a>.',
    `Always open to new art direction opportunities. <a href="mailto:${site.email}">Email me to say hi!</a>`,
  ],
};

// `archived: true` takes a project off the public site; it moves, images included, to /archive,
// which nothing links to and search engines are told to skip. Anyone with the address can open it. Run `npm run images` and `npm run build` after changing it.
// `cover` is the homepage image. `hero` positions the full-screen opening photo (image 0).
// `layout` is the page below the text, top to bottom, following cherryleedesign.com. Every screen size
// keeps the same arrangement, scaled down. Numbers are image
// indexes (`${src}-NN`); `ar` is the crop; `pos` moves the crop. Block kinds:
//   row       images side by side (one image = full width; `bleed: true` runs to the screen edges, `width: 46` centres it at 46%)
//   split     different shapes side by side at one height; `ars` gives each image's width ÷ height
//   collage   uncropped images stacked in `columns`, whose widths are worked out so they all end level
//   mosaic    tall image, large image, then two stacked
//   carousel  sideways, `per` images at a time
//   video     a file in public/video with a matching -poster.jpg
const stack = (ar, images, pos = {}) => images.map((n) => ({ kind: 'row', ar, wide: true, images: [n], pos }));

// homeRole is the main responsibility shown under the project on the homepage; homeTitle replaces the title there.
export const projects = [
  {
    slug: 'monos',
    src: 'monos',
    title: 'Monos',
    subtitle: 'Sage Green',
    year: '2023',
    homeTitle: 'Sage Green',
    homeRole: 'Graphic Design',
    cover: 'home-00',
    standfirst: 'A new limited edition colour for Monos’ core luggage line.',
    body: [
      'The campaign concept explores the inspiration behind sage green, using storytelling to evoke emotion and imagination, giving sage green its own spotlight to feel more special than the core colourways.',
      'Inspired by the serene vistas of America’s vast desertscape, the latest limited edition colourway evokes the stellar hues and rich textures of the sun-drenched land.',
    ],
    disciplines: ['Creative Direction', 'Typography', 'Visual Identity', 'Campaign Creative'],
    heading: 'Sage Green',
    count: 14,
    layout: [
      { kind: 'carousel', per: 4, ar: '3/4', images: [1, 2, 3, 4, 5] },
      { kind: 'mosaic', images: [9, 6, 7, 8] },
      { kind: 'video', file: 'monos-film', ar: '16/9', loop: true, label: 'Monos Sage Green campaign film' },
      { kind: 'row', ar: '294/507', images: [10, 11, 12, 13] },
    ],
  },
  {
    slug: 'vitruvi',
    src: 'vitruvi',
    title: 'Vitruvi',
    subtitle: 'Digital Design',
    year: '2020 — 2023',
    homeRole: 'Digital Design',
    cover: 'home-01',
    standfirst: 'Vitruvi is a leading air care company that offers a range of high-quality and natural essential oils for use in personal care and home fragrance.',
    body: [
      'As a Digital Designer at Vitruvi, I was responsible for bringing the brand’s visual identity, values, and aesthetic to life. Through my design work, I aimed to engage and captivate the company’s design-first approach across various mediums, including email marketing, web, print materials, ads, and social media platforms.',
      'My goal was to effectively communicate the essence of Vitruvi’s brand and resonate with its target audience.',
    ],
    disciplines: ['Creative Direction', 'Typography', 'Visual Identity', 'Campaign Creative', 'Template Design'],
    count: 15,
    layout: [
      { kind: 'row', ar: '595/618', images: [1, 2] },
      { kind: 'carousel', per: 4, ar: '3/4', images: [3, 4, 5, 6, 7] },
      { kind: 'video', file: 'vitruvi-film', ar: '16/9', loop: true, label: 'Vitruvi brand film' },
      { kind: 'row', ar: '3/2', images: [8, 9] },
      { kind: 'video', file: 'vitruvi-emails', ar: '1904/1080', label: 'Vitruvi email designs scrolling' },
      { kind: 'row', ar: '1210/655', images: [10] },
      { kind: 'row', ar: '292/396', images: [12, 13, 14, 11] },
    ],
  },
  {
    slug: 'natural-habitat',
    src: 'natural-habitat',
    title: 'Natural Habitat',
    subtitle: 'Editorial Rebrand',
    year: '2021',
    homeRole: 'Brand Identity',
    cover: 'home-02',
    standfirst: 'Natural Habitat is the editorial arm of home scenting company Vitruvi.',
    body: [
      'Natural Habitat is a rebrand project from Vitruvi’s online blog “Basenotes.” It’s an editorial platform that explores what it means to be at home — in our bodies, in our spaces, and in our world.',
      'It was important for the branding to work for both web and print, as it was in the plans to launch an editorial issue down the line. Therefore the brand typography was carefully chosen to work well in print. The colours are inspired by nature and our homes; we wanted distinct colours for each category — Bodies, Spaces and World.',
      'The arch shape is at the centre of the branding, utilized in the logo, social templates and editorial issue. Arches are a symbol of deep resonance, grounded in the roots of architecture. It serves as an entrance to our home and stories; it represents the door between time and space through which one passes to enter another world.',
      'Take a look at the Instagram page: <a href="https://www.instagram.com/ournaturalhabitat/" target="_blank" rel="noopener">@ournaturalhabitat</a>',
    ],
    disciplines: ['Brand Identity', 'Editorial Design', 'Creative Direction'],
    hero: '50% 66%',
    count: 20,
    layout: [
      { kind: 'row', ar: '1210/499', images: [1] },
      { kind: 'row', ar: '597/628', images: [2, 4], pos: { 2: '49% 67%' } },
      { kind: 'row', ar: '1210/628', images: [5] },
      { kind: 'row', ar: '597/800', images: [3, 6] },
      { kind: 'carousel', per: 1, ar: '3/2', images: [7, 8, 9, 10, 11, 12] },
      { kind: 'carousel', per: 3, ar: '1/1', images: [13, 14, 15, 16, 17, 18] },
      { kind: 'row', ar: '1210/729', images: [19] },
    ],
  },
  {
    slug: 'modern-classics',
    src: 'modern-classics',
    title: 'Modern Classics',
    subtitle: 'Theatre Posters',
    year: '2018',
    homeRole: 'Graphic Design',
    cover: 'home-03',
    standfirst: 'Designing a series of posters for Arts Club Theatre in Vancouver.',
    body: [
      'The challenge in this project is to create a series of three theatre posters that are aesthetically pleasing, coherent and match the style of the venue. <em>Angels in America</em>, <em>Doubt</em> and <em>Topdog/Underdog</em> are all considered modern classic plays.',
      'Each poster contains similar elements that reflect the plot of each play and, using the same treatment throughout, it creates a cohesive series of theatre posters that suit the Arts Club Vancouver’s aesthetics.',
    ],
    disciplines: ['Graphic Design', 'Creative Direction', 'Art Direction', 'Print Design'],
    count: 5,
    layout: stack('16/9', [1, 2, 3, 4]),
  },
  {
    slug: 'music-poster-series',
    src: 'music-poster-series',
    title: 'Music Poster Series',
    subtitle: 'The Way You Look Tonight',
    year: '2018',
    homeRole: 'Graphic Design',
    cover: 'home-04',
    standfirst: 'A visual response to the song ‘The Way You Look Tonight’.',
    body: [
      'The project specifications were to analyze, dissect and pull apart the song and gather data that would be interesting to work with.',
      'Created two visual responses based on the two most popular versions of the song — Fred Astaire’s &amp; Frank Sinatra’s. Using old black and white photos associated with each version of the song as a base, I created a collage capturing information about each version of the song. The final outcome was a visual road map of all the data within the song.',
    ],
    disciplines: ['Graphic Design', 'Information Design', 'Typography', 'Art Direction'],
    count: 3,
    layout: stack('16/9', [1, 2], { 1: '46% 50%', 2: '45% 50%' }),
  },
  {
    slug: 'tck-convenient',
    src: 'tck-convenient-grad-project',
    title: 'T.C.K Convenient',
    subtitle: 'Thesis Project',
    year: '2020',
    homeRole: 'Branding',
    cover: 'home-05',
    standfirst: 'A fictional convenience store that examines the lives of Third Culture Kids (T.C.K).',
    body: [
      'The project aims to create a common space for those who are culturally ambiguous, through sharing stories and experiences with others alike in an attempt to embrace challenges together and create a greater understanding of others around us. Celebrating and embracing those whose identities are connected to a fusion of cultures — not one or multiple but a blend of many.',
      'Through sharing T.C.K experiences as a fictional convenience store with products that hold a deeper meaning, we can add a celebratory note to the notion of third culture and identity.',
      'The products in T.C.K Convenient become a medium to unfold personal stories of third culture experience, ingredients and flavours from one’s childhood, culture, travels and influences from other flavours and tastes as people travel and move around the world — reflecting the third culture lifestyle.',
    ],
    disciplines: ['Branding', 'Packaging', 'Typography', 'Art Direction', 'Exhibition Design'],
    hero: '48% 75%',
    count: 5,
    layout: stack('16/9', [1, 2, 3, 4]),
  },
  {
    slug: 'alcoholic-type',
    archived: true,
    src: 'alcoholic-type',
    title: 'Alcoholic Type',
    subtitle: 'Pop-Up Type Museum',
    year: '2019',
    cover: 'home-06',
    standfirst: 'Typographic educational tool that examines the typography in alcohol packaging.',
    body: [
      'The Pop-Up Type Museum aims to educate the viewers on different aspects of type. Alcoholic Type examines the typography choices in alcohol packaging.',
      'This project was exhibited during Emily Carr University of Art + Design’s 8th Annual <a href="http://instagram.com/popuptypemuseum" target="_blank" rel="noopener">Pop Up Type Museum</a>, presented in partnership with <a href="https://typebrigade.com/" target="_blank" rel="noopener">Type Brigade</a>.',
    ],
    disciplines: ['Typography', 'Exhibition Design', 'Print', 'Creative Direction'],
    count: 6,
    layout: stack('16/9', [1, 2, 3, 4, 5]),
  },
  {
    slug: 'lyric-posters',
    archived: true,
    src: 'lyric-posters',
    title: 'Lyric &amp; Rhythm Posters',
    subtitle: 'Satellite of Love',
    year: '2018',
    cover: 'home-07',
    standfirst: 'Visual response to the lyrics and rhythm of the song ‘Satellite of Love’ by Lou Reed.',
    body: [
      'Using colour and text I created a pair of posters that reflects the rhythm of the song ‘Satellite of Love’ by Lou Reed.',
    ],
    disciplines: ['Graphic Design', 'Layout Design', 'Poster Design'],
    count: 5,
    layout: [...stack('4/3', [1, 2]), { kind: 'row', ar: '1/1', wide: true, images: [3, 4] }],
  },
];

// Projects Cherry art directed, one page each at /work/<slug>. Not linked from the site yet, and kept out of the
// deploy by .gitignore while empty. todo('…') marks anything still to be supplied and shows as a dashed placeholder.
// To fill a page in, add `src` (image name prefix) and `count`, then replace each todo: text with text, images with
// image numbers. `sections` run top to bottom. Section kinds:
//   images   blocks as in `layout` above; `title` is optional
//   pairs    a deck page or sketch beside the finished shot
//   notes    label and text rows
//   result   one large line of text
export const todo = (text) => ({ todo: text });
const todos = (text, n) => Array.from({ length: n }, () => todo(text));
const pair = () => ({ page: todo('Art direction deck page'), shot: todo('Finished shot'), shotAr: 0.8 });

const blank = {
  title: todo('Campaign title'),
  year: todo('Year'),
  hero: todo('Opening photo'),
  summary: todo('One sentence on what the campaign was for.'),
};

// Projects that are mainly art direction, kept short: the result, the role and team, how it got there, then the
// images in use. Leave out the last section when there is no design work to show.
const emptyArtDirection = {
  ...blank,
  home: false, // true shows it at the top of the homepage grid: turn on once the project is filled in
  homeRole: 'Art Direction',
  cover: todo('Cover photo'), // an image name, like `cover` on the projects above
  title: todo('Project title'),
  client: todo('Client'),
  summary: todo('One sentence on what the shoot was for.'),
  role: todo('art direction, layout, typography, on set'),
  team: todo('photographer, stylist, hair and makeup'),
  idea: todo('The idea in two or three sentences: the feeling you wanted, and the choices in location, light, casting or styling that got you there.'),
  sections: [
    { kind: 'images', blocks: [
      { kind: 'row', ar: '16/9', images: [todo('Strongest final image')] },
      { kind: 'row', ar: '4/5', images: todos('Final image', 2) },
    ] },
    { kind: 'pairs', id: 'deck', title: 'From concept to final image', pairs: [pair()] },
    { kind: 'images', id: 'design', title: 'Campaign design', blocks: [
      { kind: 'row', ar: '16/9', images: [todo('Website, sign or store')] },
      { kind: 'row', ar: '4/5', images: [todo('Ad'), todo('Email'), todo('Social or packaging')] },
    ] },
  ],
};

// Photo-led art direction projects: short text, then nearly all photography. Two different rhythms to pick from.
// Both carry the same seven points: title, year and sentence; role; idea; deck to final image; design work; credits; result.
const photoLed = {
  ...emptyArtDirection,
  summary: todo('One sentence on what the campaign was for.'),
  idea: todo('The idea, in two or three sentences.'),
  team: todo('photographer, stylist, team'),
};
const deckToFinal = { kind: 'pairs', id: 'deck', title: 'From the deck to the final image', pairs: [pair()] };
// Optional: delete it from a project's sections when there is no result to share.
const result = { kind: 'result', title: 'Result', text: todo('One result you’re allowed to share: sales, reach, press or a sell-out.') };

// 1 (saved, not in use: Cherry chose 2 for both projects): a story shot on location, paced like a magazine feature, wide scenes against quiet single portraits.
const emptyLocationStory = {
  ...photoLed,
  sections: [
    { kind: 'images', blocks: [
      { kind: 'row', ar: '21/9', bleed: true, images: [todo('Wide scene that sets the place and mood')] },
      { kind: 'split', ars: [0.8, 1.5], images: [todo('Portrait'), todo('Same person, further back')] },
      { kind: 'row', ar: '4/5', width: 46, images: [todo('One quiet portrait, on its own')] },
      { kind: 'row', ar: '1/1', images: [todo('Detail: hands or styling'), todo('Detail: product'), todo('Detail: location')] },
      { kind: 'split', ars: [1.5, 0.8], images: [todo('Movement or candid moment'), todo('Full-length portrait')] },
      { kind: 'row', ar: '16/9', bleed: true, images: [todo('Closing image')] },
    ] },
    deckToFinal,
    { kind: 'images', id: 'design', title: 'Design work', blocks: [
      { kind: 'row', ar: '4/5', images: [todo('Ad'), todo('Email'), todo('Packaging')] },
      { kind: 'split', ars: [1.5, 0.8], images: [todo('Web page'), todo('Sign')] },
    ] },
    result,
  ],
};

// 2: a studio or product campaign, built from sets: looks, product, film, then behind the scenes.
const emptyStudioCampaign = {
  ...photoLed,
  sections: [
    { kind: 'images', blocks: [
      { kind: 'row', ar: '4/5', images: [todo('Lead image: person'), todo('Lead image: product')] },
      { kind: 'carousel', per: 3, ar: '3/4', images: [1, 2, 3, 4, 5, 6].map((n) => todo(`Look ${n}`)) },
      { kind: 'row', ar: '16/9', images: [todo('Group shot or full set')] },
      { kind: 'mosaic', images: [todo('Product, tall crop'), todo('Product still life'), todo('Close-up'), todo('Close-up')] },
      { kind: 'row', ar: '16/9', images: [todo('Campaign film, or a second wide image')] },
    ] },
    deckToFinal,
    { kind: 'images', id: 'process', title: 'Behind the scenes', blocks: [
      { kind: 'row', ar: '1/1', images: [todo('Moodboard'), todo('Sketch or shot list'), todo('On set')] },
    ] },
    { kind: 'images', id: 'design', title: 'Design work', blocks: [
      { kind: 'split', ars: [1.5, 0.8], images: [todo('Web page'), todo('Ad')] },
      { kind: 'row', ar: '4/5', images: [todo('Email'), todo('Sign'), todo('Packaging')] },
    ] },
    result,
  ],
};

// Published short: text, photos and film. Still to come from Cherry: exact role, `idea`, `team` (credits), and the deck,
// behind the scenes, design work and result (add ...emptyStudioCampaign.sections.slice(1) back to `sections` for their layout).
const sunglasses = {
  ...emptyStudioCampaign,
  slug: 'sunglasses',
  src: 'sunglasses',
  count: 12,
  home: true,
  cover: 'sunglasses-cover', // closer crop of photo 00, for the homepage thumbnail
  hero: '41% 40%',
  title: 'Sunglasses',
  client: 'Monos',
  year: '2026',
  summary: 'A launch campaign for Monos sunglasses, pairing studio portraits with backlit still life.',
  role: 'Art Direction',
  idea: null,
  team: null,
  sections: [
    { kind: 'images', blocks: [
      { kind: 'row', ar: '4/5', images: [1, 2] },
      { kind: 'collage', columns: [[8, 3], [5, 4], [6, 7]] },
      { kind: 'video', file: 'sunglasses-film', ar: '16/9', loop: true, label: 'Monos sunglasses campaign film' },
      { kind: 'split', ars: [0.667, 1.5], images: [10, 11] },
      { kind: 'row', ar: '3/2', images: [9] },
    ] },
  ],
};

// Published short: opening photo, title, client and role only. Still to come from Cherry: photos, year, sentence, exact role, idea and credits.
// To see the full layout with its placeholders, remove the `...short` line.
const short = { year: null, summary: null, idea: null, team: null, role: 'Art Direction', sections: [] };
const adrienBrody = {
  ...emptyStudioCampaign,
  ...short,
  slug: 'adrien-brody-aluminum',
  src: 'adrien-brody-aluminum',
  count: 1,
  home: true,
  cover: 'adrien-brody-aluminum-cover',
  hero: '59% 40%',
  title: 'Aluminum ft. Adrien Brody',
  client: 'Monos',
};

// Published short, same as adrienBrody.
const simonMiller = {
  ...emptyArtDirection,
  ...short,
  slug: 'simon-miller',
  src: 'simon-miller',
  count: 1,
  home: true,
  cover: 'simon-miller-cover',
  hero: '68% 33%',
  title: 'Simon Miller x Monos',
  client: 'Monos',
};

// Published short, same as adrienBrody.
const field = {
  ...emptyArtDirection,
  ...short,
  slug: 'field',
  src: 'field',
  count: 3,
  home: true,
  cover: 'field-cover',
  hero: '11% 86%',
  title: 'Field',
  client: 'Monos',
};

export const campaigns = [
  sunglasses,
  adrienBrody,
  field,
  simonMiller,
];

const archivedNames = projects.filter((p) => p.archived).flatMap((p) => [p.src, p.cover]);
// Folder inside public/ for an image: archived projects keep theirs under /archive.
export const imgDir = (name) => (archivedNames.some((a) => new RegExp(`^${a}(-\\d+)?(-sm)?$`).test(name)) ? 'archive/img' : 'img');
